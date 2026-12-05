using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Linq;
using System.Security.Cryptography;
using System.Text.Json;
using System.Threading;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.EntityFrameworkCore;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    public class DeveloperApiKeyRecord
    {
        public string Id { get; set; } = Guid.NewGuid().ToString("N");
        public string Name { get; set; } = string.Empty;
        public string ApiKey { get; set; } = string.Empty;
        public int RateLimitPerMinute { get; set; } = 120;
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public long SavedRequests { get; set; }
    }

    public static class DeveloperApiKeyManager
    {
        public const string SettingKey = "DEVELOPER_API_KEYS_JSON";

        private sealed class KeyRuntimeState
        {
            public double Tokens;
            public DateTime LastRefillUtc = DateTime.UtcNow;
            public long SessionRequests;
            public DateTime? LastUsedAt;
            public string? LastEndpoint;
            public readonly object Lock = new();
        }

        private static readonly ConcurrentDictionary<string, KeyRuntimeState> RuntimeById = new();
        private static long _totalPublicCalls;
        private static long _totalApiKeyCalls;
        private static long _rejectedCalls;

        public static void RecordAnonymousPublicCall()
        {
            Interlocked.Increment(ref _totalPublicCalls);
        }

        public static void RecordRejectedCall()
        {
            Interlocked.Increment(ref _rejectedCalls);
        }

        public static List<DeveloperApiKeyRecord> ParseKeys(Dictionary<string, string> settings)
        {
            if (!settings.TryGetValue(SettingKey, out var raw) || string.IsNullOrWhiteSpace(raw))
                return new List<DeveloperApiKeyRecord>();

            try
            {
                return JsonSerializer.Deserialize<List<DeveloperApiKeyRecord>>(raw) ?? new List<DeveloperApiKeyRecord>();
            }
            catch
            {
                return new List<DeveloperApiKeyRecord>();
            }
        }

        public static (bool Valid, bool RateLimited, double RetryAfterSec, DeveloperApiKeyRecord? Record) ValidateAndConsume(
            string rawApiKey,
            string endpoint,
            Dictionary<string, string> settings)
        {
            var keys = ParseKeys(settings);
            var match = keys.FirstOrDefault(k => string.Equals(k.ApiKey, rawApiKey.Trim(), StringComparison.Ordinal));
            if (match == null || !match.IsActive)
            {
                Interlocked.Increment(ref _rejectedCalls);
                return (false, false, 0, null);
            }

            var cap = Math.Max(5, match.RateLimitPerMinute);
            var refillPerSec = cap / 60.0;
            var state = RuntimeById.GetOrAdd(match.Id, _ => new KeyRuntimeState
            {
                Tokens = cap,
                LastRefillUtc = DateTime.UtcNow
            });

            lock (state.Lock)
            {
                var now = DateTime.UtcNow;
                var elapsed = (now - state.LastRefillUtc).TotalSeconds;
                state.LastRefillUtc = now;
                state.Tokens = Math.Min(cap, state.Tokens + elapsed * refillPerSec);

                if (state.Tokens < 1)
                {
                    var retry = (1 - state.Tokens) / refillPerSec;
                    Interlocked.Increment(ref _rejectedCalls);
                    return (true, true, retry, match);
                }

                state.Tokens -= 1;
                state.SessionRequests += 1;
                state.LastUsedAt = now;
                state.LastEndpoint = endpoint;
            }

            Interlocked.Increment(ref _totalApiKeyCalls);
            Interlocked.Increment(ref _totalPublicCalls);
            return (true, false, 0, match);
        }

        public static async Task<List<DeveloperApiKeyRecord>> LoadFromDbAsync(AppDbContext db)
        {
            var row = await db.SystemSettings.AsNoTracking().FirstOrDefaultAsync(s => s.Key == SettingKey);
            if (row == null || string.IsNullOrWhiteSpace(row.Value)) return new List<DeveloperApiKeyRecord>();
            try
            {
                return JsonSerializer.Deserialize<List<DeveloperApiKeyRecord>>(row.Value) ?? new List<DeveloperApiKeyRecord>();
            }
            catch
            {
                return new List<DeveloperApiKeyRecord>();
            }
        }

        public static async Task SaveToDbAsync(AppDbContext db, SystemSettingsProvider provider, List<DeveloperApiKeyRecord> keys)
        {
            foreach (var k in keys)
            {
                if (RuntimeById.TryGetValue(k.Id, out var st))
                {
                    k.SavedRequests += Interlocked.Exchange(ref st.SessionRequests, 0);
                }
            }

            var json = JsonSerializer.Serialize(keys);
            var row = await db.SystemSettings.FirstOrDefaultAsync(s => s.Key == SettingKey);
            if (row == null)
            {
                db.SystemSettings.Add(new SystemSetting { Key = SettingKey, Value = json });
            }
            else
            {
                row.Value = json;
            }

            await db.SaveChangesAsync();
            provider.Invalidate();
        }

        public static string GenerateNewApiKey()
        {
            var bytes = RandomNumberGenerator.GetBytes(16);
            return "gdk_live_" + Convert.ToHexString(bytes).ToLowerInvariant();
        }

        public static object BuildDashboardPayload(List<DeveloperApiKeyRecord> keys)
        {
            var items = keys
                .OrderByDescending(k => k.CreatedAt)
                .Select(k =>
                {
                    RuntimeById.TryGetValue(k.Id, out var st);
                    var totalReq = k.SavedRequests + (st?.SessionRequests ?? 0);
                    return new
                    {
                        id = k.Id,
                        name = k.Name,
                        apiKey = k.ApiKey,
                        rateLimitPerMinute = k.RateLimitPerMinute,
                        isActive = k.IsActive,
                        createdAt = k.CreatedAt,
                        totalRequests = totalReq,
                        lastUsedAt = st?.LastUsedAt,
                        lastEndpoint = st?.LastEndpoint
                    };
                })
                .ToList();

            return new
            {
                summary = new
                {
                    totalKeys = keys.Count,
                    activeKeys = keys.Count(k => k.IsActive),
                    totalPublicApiCalls = Interlocked.Read(ref _totalPublicCalls),
                    totalApiKeyCalls = Interlocked.Read(ref _totalApiKeyCalls),
                    rejectedCalls = Interlocked.Read(ref _rejectedCalls)
                },
                items
            };
        }
    }
}
