using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Text.Json;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.interfaces;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using StackExchange.Redis;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    /// <summary>
    /// Dịch vụ Cache phân tán dùng Redis (StackExchange.Redis) kèm fallback IMemoryCache tự động
    /// để hệ thống luôn hoạt động mượt ngay cả khi container Redis tạm dừng.
    /// </summary>
    public class RedisCacheService : ICacheService
    {
        private static readonly string[] KnownPrefixes =
        {
            "products:",
            "categories:",
            "vouchers:",
            "guides:",
            "settings:"
        };

        private static readonly JsonSerializerOptions JsonOpts = new()
        {
            PropertyNamingPolicy = null,
            WriteIndented = false
        };

        private readonly IMemoryCache _memoryCache;
        private readonly ILogger<RedisCacheService> _logger;
        private readonly string _instancePrefix;
        private readonly string _endpointSummary;
        private readonly Lazy<ConnectionMultiplexer?> _lazyRedis;
        private readonly ConcurrentDictionary<string, byte> _memoryKeys = new();

        public RedisCacheService(
            IMemoryCache memoryCache,
            IConfiguration configuration,
            ILogger<RedisCacheService> logger)
        {
            _memoryCache = memoryCache;
            _logger = logger;

            var redisConfig = configuration["Redis:Configuration"]
                ?? "localhost:6380,password=gardeners_redis_pass_2026,abortConnect=false,connectTimeout=1500,syncTimeout=1500";
            _instancePrefix = configuration["Redis:InstancePrefix"] ?? "gardeners:";
            _endpointSummary = redisConfig.Split(',')[0];

            _lazyRedis = new Lazy<ConnectionMultiplexer?>(() =>
            {
                try
                {
                    var options = ConfigurationOptions.Parse(redisConfig);
                    options.AbortOnConnectFail = false;
                    options.ConnectTimeout = Math.Min(options.ConnectTimeout, 2000);
                    options.SyncTimeout = Math.Min(options.SyncTimeout, 2000);
                    return ConnectionMultiplexer.Connect(options);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning("[RedisCacheService] Không thể kết nối Redis ({Endpoint}): {Msg}. Đang dùng In-Memory fallback.", _endpointSummary, ex.Message);
                    return null;
                }
            });
        }

        private IDatabase? GetDb()
        {
            try
            {
                var mux = _lazyRedis.Value;
                if (mux != null && mux.IsConnected)
                {
                    return mux.GetDatabase();
                }
            }
            catch { }
            return null;
        }

        private string FullKey(string key) => $"{_instancePrefix}cache:{key}";
        private string IndexKey(string prefix) => $"{_instancePrefix}idx:{prefix.TrimEnd(':')}";

        private static string ExtractPrefix(string key)
        {
            var idx = key.IndexOf(':');
            return idx > 0 ? key[..(idx + 1)] : "misc:";
        }

        public async Task<T?> GetAsync<T>(string key)
        {
            var fullKey = FullKey(key);
            var db = GetDb();

            if (db != null)
            {
                try
                {
                    var val = await db.StringGetAsync(fullKey);
                    if (val.HasValue)
                    {
                        return JsonSerializer.Deserialize<T>(val!, JsonOpts);
                    }
                    return default;
                }
                catch (Exception ex)
                {
                    _logger.LogDebug("[RedisCacheService] Lỗi đọc key {Key}: {Msg}", key, ex.Message);
                }
            }

            if (_memoryCache.TryGetValue(fullKey, out T? memVal))
            {
                return memVal;
            }

            return default;
        }

        public async Task SetAsync<T>(string key, T value, TimeSpan? expiry = null)
        {
            var ttl = expiry ?? TimeSpan.FromMinutes(10);
            var fullKey = FullKey(key);
            var prefix = ExtractPrefix(key);

            // Lưu L1 MemoryCache ngắn hạn / dự phòng
            _memoryCache.Set(fullKey, value, ttl);
            _memoryKeys[key] = 1;

            var db = GetDb();
            if (db != null)
            {
                try
                {
                    var json = JsonSerializer.Serialize(value, JsonOpts);
                    await db.StringSetAsync(fullKey, json, ttl);
                    await db.SetAddAsync(IndexKey(prefix), fullKey);
                    await db.KeyExpireAsync(IndexKey(prefix), TimeSpan.FromHours(6));
                }
                catch (Exception ex)
                {
                    _logger.LogDebug("[RedisCacheService] Lỗi ghi key {Key}: {Msg}", key, ex.Message);
                }
            }
        }

        public async Task<T> GetOrSetAsync<T>(string key, Func<Task<T>> factory, TimeSpan? expiry = null)
        {
            var cached = await GetAsync<T>(key);
            if (cached is not null)
            {
                return cached;
            }

            var fresh = await factory();
            if (fresh is not null)
            {
                await SetAsync(key, fresh, expiry);
            }
            return fresh;
        }

        public async Task RemoveAsync(string key)
        {
            var fullKey = FullKey(key);
            var prefix = ExtractPrefix(key);

            _memoryCache.Remove(fullKey);
            _memoryKeys.TryRemove(key, out _);

            var db = GetDb();
            if (db != null)
            {
                try
                {
                    await db.KeyDeleteAsync(fullKey);
                    await db.SetRemoveAsync(IndexKey(prefix), fullKey);
                }
                catch { }
            }
        }

        public async Task RemoveByPrefixAsync(string prefix)
        {
            var normalizedPrefix = prefix.EndsWith(':') ? prefix : $"{prefix}:";

            foreach (var k in _memoryKeys.Keys.Where(k => k.StartsWith(normalizedPrefix, StringComparison.OrdinalIgnoreCase)).ToList())
            {
                _memoryCache.Remove(FullKey(k));
                _memoryKeys.TryRemove(k, out _);
            }

            var db = GetDb();
            if (db != null)
            {
                try
                {
                    var idxKey = IndexKey(normalizedPrefix);
                    var members = await db.SetMembersAsync(idxKey);
                    if (members.Length > 0)
                    {
                        var redisKeys = members.Select(m => (RedisKey)m.ToString()).ToArray();
                        await db.KeyDeleteAsync(redisKeys);
                    }
                    await db.KeyDeleteAsync(idxKey);
                }
                catch (Exception ex)
                {
                    _logger.LogDebug("[RedisCacheService] Lỗi xóa prefix {Prefix}: {Msg}", normalizedPrefix, ex.Message);
                }
            }
        }

        public async Task<int> ClearCacheAsync(string? prefix = null)
        {
            var targets = string.IsNullOrWhiteSpace(prefix) || prefix.Equals("all", StringComparison.OrdinalIgnoreCase)
                ? KnownPrefixes
                : new[] { prefix.EndsWith(':') ? prefix : $"{prefix}:" };

            var removedCount = 0;
            var db = GetDb();

            foreach (var p in targets)
            {
                var localMatched = _memoryKeys.Keys
                    .Where(k => k.StartsWith(p, StringComparison.OrdinalIgnoreCase))
                    .ToList();

                foreach (var k in localMatched)
                {
                    _memoryCache.Remove(FullKey(k));
                    _memoryKeys.TryRemove(k, out _);
                }

                var redisDeleted = 0;
                if (db != null)
                {
                    try
                    {
                        var idxKey = IndexKey(p);
                        var members = await db.SetMembersAsync(idxKey);
                        if (members.Length > 0)
                        {
                            var redisKeys = members.Select(m => (RedisKey)m.ToString()).ToArray();
                            redisDeleted = (int)await db.KeyDeleteAsync(redisKeys);
                        }
                        await db.KeyDeleteAsync(idxKey);
                    }
                    catch { }
                }

                removedCount += Math.Max(localMatched.Count, redisDeleted);
            }

            return removedCount;
        }

        public async Task<object> GetCacheStatsAsync()
        {
            var mux = _lazyRedis.Value;
            var isConnected = mux != null && mux.IsConnected;
            var db = GetDb();

            var namespaces = new Dictionary<string, long>();
            long totalCacheKeys = 0;
            long sessionKeysCount = 0;
            string usedMemoryHuman = "N/A";
            string redisVersion = "N/A";

            if (isConnected && db != null && mux != null)
            {
                try
                {
                    foreach (var p in KnownPrefixes)
                    {
                        var label = p.TrimEnd(':');
                        var members = await db.SetMembersAsync(IndexKey(p));
                        long alive = 0;
                        foreach (var m in members)
                        {
                            if (await db.KeyExistsAsync(m.ToString())) alive++;
                        }
                        namespaces[label] = alive;
                        totalCacheKeys += alive;
                    }

                    var server = mux.GetServers().FirstOrDefault(s => s.IsConnected);
                    if (server != null)
                    {
                        var info = await server.InfoAsync("memory");
                        var memEntry = info.SelectMany(g => g).FirstOrDefault(kv => kv.Key == "used_memory_human");
                        if (!string.IsNullOrEmpty(memEntry.Value)) usedMemoryHuman = memEntry.Value;

                        var srvInfo = await server.InfoAsync("server");
                        var verEntry = srvInfo.SelectMany(g => g).FirstOrDefault(kv => kv.Key == "redis_version");
                        if (!string.IsNullOrEmpty(verEntry.Value)) redisVersion = verEntry.Value;

                        sessionKeysCount = server.Keys(pattern: "dev_session:*", pageSize: 200).Take(500).LongCount();
                    }
                }
                catch { }
            }
            else
            {
                foreach (var p in KnownPrefixes)
                {
                    var label = p.TrimEnd(':');
                    var cnt = _memoryKeys.Keys.LongCount(k => k.StartsWith(p, StringComparison.OrdinalIgnoreCase));
                    namespaces[label] = cnt;
                    totalCacheKeys += cnt;
                }
            }

            return new
            {
                connected = isConnected,
                provider = isConnected ? $"Redis {redisVersion} (Docker)" : "In-Memory Cache (Fallback)",
                endpoint = _endpointSummary,
                usedMemory = usedMemoryHuman,
                totalCacheKeys,
                deviceSessionKeys = sessionKeysCount,
                namespaces
            };
        }
    }
}
