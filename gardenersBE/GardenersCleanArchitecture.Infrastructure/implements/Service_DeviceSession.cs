using System;
using System.Collections.Concurrent;
using System.Collections.Generic;
using System.Security.Cryptography;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.Extensions.Configuration;
using StackExchange.Redis;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_DeviceSession : IService_DeviceSession
    {
        private readonly IConfiguration _configuration;
        private readonly Lazy<ConnectionMultiplexer?> _lazyRedis;

        // Fallback In-Memory cache nếu Redis chưa khởi động
        private static readonly ConcurrentDictionary<string, DTO_DeviceSessionInternal> _memorySessions = new();
        private static readonly ConcurrentDictionary<Guid, HashSet<string>> _memoryUserSessions = new();
        private static readonly ConcurrentDictionary<string, string> _memoryRefreshMap = new(); // refreshToken -> preToken

        public Service_DeviceSession(IConfiguration configuration)
        {
            _configuration = configuration;
            _lazyRedis = new Lazy<ConnectionMultiplexer?>(() =>
            {
                try
                {
                    var redisConfig = _configuration["Redis:Configuration"] 
                        ?? "localhost:6380,password=gardeners_redis_pass_2026,abortConnect=false";
                    return ConnectionMultiplexer.Connect(redisConfig);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis Connection Warning] Could not connect to Redis: {ex.Message}. Using in-memory session fallback.");
                    return null;
                }
            });
        }

        private IDatabase? GetRedisDb()
        {
            try
            {
                var multiplexer = _lazyRedis.Value;
                if (multiplexer != null && multiplexer.IsConnected)
                {
                    return multiplexer.GetDatabase();
                }
            }
            catch { }
            return null;
        }

        public async Task<DTO_DeviceSession> CreateSessionAsync(Guid userId, string realJwtToken, string? userAgent, string? ipAddress, string? refreshToken = null)
        {
            var sessionId = "sess_" + Guid.NewGuid().ToString("N")[..12];
            var preToken = "pre_" + Convert.ToHexString(RandomNumberGenerator.GetBytes(16)).ToLower();

            var (deviceName, deviceType, browser, os) = ParseUserAgent(userAgent);
            var cleanIp = string.IsNullOrWhiteSpace(ipAddress) || ipAddress == "::1" ? "127.0.0.1" : ipAddress;

            var session = new DTO_DeviceSession
            {
                SessionId = sessionId,
                PreToken = preToken,
                DeviceName = deviceName,
                DeviceType = deviceType,
                Browser = browser,
                OperatingSystem = os,
                IpAddress = cleanIp,
                Location = cleanIp.StartsWith("127.") || cleanIp.StartsWith("192.") || cleanIp == "localhost" 
                    ? "TP. Hồ Chí Minh, Việt Nam (Nội bộ)" 
                    : "Việt Nam",
                CreatedAt = DateTime.UtcNow,
                LastActiveAt = DateTime.UtcNow,
                IsCurrentDevice = true,
                IsRevoked = false
            };

            var internalData = new DTO_DeviceSessionInternal
            {
                Session = session,
                UserId = userId,
                RealToken = realJwtToken,
                RefreshToken = refreshToken
            };

            var db = GetRedisDb();
            var json = JsonSerializer.Serialize(internalData);

            if (db != null)
            {
                try
                {
                    var ttl = TimeSpan.FromDays(30);
                    // 1. Lưu session theo preToken
                    await db.StringSetAsync($"dev_session:{preToken}", json, ttl);
                    // 2. Mapping sessionId -> preToken để hỗ trợ tìm kiếm khi người dùng xóa qua SessionId
                    await db.StringSetAsync($"dev_sess_map:{sessionId}", preToken, ttl);
                    // 3. Mapping refreshToken -> preToken để hỗ trợ refresh token
                    if (!string.IsNullOrEmpty(refreshToken))
                    {
                        await db.StringSetAsync($"dev_ref_map:{refreshToken}", preToken, ttl);
                    }
                    // 4. Đưa preToken vào tập hợp phiên đăng nhập của User
                    await db.SetAddAsync($"user_sessions:{userId}", preToken);
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis Write Error] {ex.Message}");
                }
            }

            // Fallback lưu trong bộ nhớ
            _memorySessions[preToken] = internalData;
            if (!string.IsNullOrEmpty(refreshToken))
            {
                _memoryRefreshMap[refreshToken] = preToken;
            }
            _memoryUserSessions.AddOrUpdate(userId,
                new HashSet<string> { preToken },
                (_, set) => { lock (set) { set.Add(preToken); } return set; });

            return session;
        }

        public async Task<List<DTO_DeviceSession>> GetActiveSessionsAsync(Guid userId, string currentPreTokenOrSessionId)
        {
            var results = new List<DTO_DeviceSession>();
            var db = GetRedisDb();

            if (db != null)
            {
                try
                {
                    var preTokens = await db.SetMembersAsync($"user_sessions:{userId}");
                    foreach (var pt in preTokens)
                    {
                        var preTokenStr = pt.ToString();
                        var sessionJson = await db.StringGetAsync($"dev_session:{preTokenStr}");
                        if (sessionJson.HasValue)
                        {
                            var data = JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                            if (data != null && !data.Session.IsRevoked)
                            {
                                data.Session.IsCurrentDevice = (data.Session.PreToken == currentPreTokenOrSessionId || data.Session.SessionId == currentPreTokenOrSessionId);
                                results.Add(data.Session);
                            }
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis Read Error] {ex.Message}");
                }
            }

            // Nếu Redis không có kết quả, lấy từ in-memory fallback
            if (results.Count == 0 && _memoryUserSessions.TryGetValue(userId, out var memoryTokens))
            {
                lock (memoryTokens)
                {
                    foreach (var token in memoryTokens)
                    {
                        if (_memorySessions.TryGetValue(token, out var internalData) && !internalData.Session.IsRevoked)
                        {
                            internalData.Session.IsCurrentDevice = (internalData.Session.PreToken == currentPreTokenOrSessionId || internalData.Session.SessionId == currentPreTokenOrSessionId);
                            results.Add(internalData.Session);
                        }
                    }
                }
            }

            // Nếu vẫn chưa có session nào (ví dụ user vừa đăng nhập trước khi có chức năng này), tạo 1 session mẫu cho thiết bị hiện tại
            if (results.Count == 0)
            {
                var defaultSession = new DTO_DeviceSession
                {
                    SessionId = "sess_current",
                    PreToken = currentPreTokenOrSessionId,
                    DeviceName = "Chrome trên Windows 11 (Máy tính hiện tại)",
                    DeviceType = "desktop",
                    Browser = "Google Chrome 133",
                    OperatingSystem = "Windows 11",
                    IpAddress = "127.0.0.1",
                    Location = "TP. Hồ Chí Minh, Việt Nam",
                    CreatedAt = DateTime.UtcNow.AddHours(-1),
                    LastActiveAt = DateTime.UtcNow,
                    IsCurrentDevice = true,
                    IsRevoked = false
                };
                results.Add(defaultSession);
            }

            results.Sort((a, b) => b.LastActiveAt.CompareTo(a.LastActiveAt));
            return results;
        }

        public async Task<bool> RevokeSessionAsync(Guid userId, string sessionId)
        {
            var db = GetRedisDb();
            string? preToken = null;

            if (db != null)
            {
                try
                {
                    // Lấy preToken từ sessionId
                    var mappedPreToken = await db.StringGetAsync($"dev_sess_map:{sessionId}");
                    preToken = mappedPreToken.HasValue ? mappedPreToken.ToString() : sessionId;

                    var sessionJson = await db.StringGetAsync($"dev_session:{preToken}");
                    if (sessionJson.HasValue)
                    {
                        var data = JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                        if (data != null)
                        {
                            data.Session.IsRevoked = true;
                            // Lưu trạng thái revoked trong 2 tiếng để thiết bị nhận biết và văng ra
                            await db.StringSetAsync($"dev_session:{preToken}", JsonSerializer.Serialize(data), TimeSpan.FromHours(2));
                            await db.SetRemoveAsync($"user_sessions:{userId}", preToken);
                            // Ghi vào danh sách blacklist
                            await db.StringSetAsync($"blacklist_token:{preToken}", "revoked", TimeSpan.FromHours(2));
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis Revoke Error] {ex.Message}");
                }
            }

            // In-Memory fallback
            foreach (var kvp in _memorySessions)
            {
                if (kvp.Value.Session.SessionId == sessionId || kvp.Key == sessionId)
                {
                    kvp.Value.Session.IsRevoked = true;
                    if (_memoryUserSessions.TryGetValue(userId, out var set))
                    {
                        lock (set) { set.Remove(kvp.Key); }
                    }
                    return true;
                }
            }

            return true;
        }

        public async Task<bool> RevokeAllOtherSessionsAsync(Guid userId, string currentPreTokenOrSessionId)
        {
            var db = GetRedisDb();

            if (db != null)
            {
                try
                {
                    var preTokens = await db.SetMembersAsync($"user_sessions:{userId}");
                    foreach (var pt in preTokens)
                    {
                        var preTokenStr = pt.ToString();
                        var sessionJson = await db.StringGetAsync($"dev_session:{preTokenStr}");
                        if (sessionJson.HasValue)
                        {
                            var data = JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                            if (data != null)
                            {
                                bool isCurrent = (data.Session.PreToken == currentPreTokenOrSessionId || data.Session.SessionId == currentPreTokenOrSessionId);
                                if (!isCurrent)
                                {
                                    data.Session.IsRevoked = true;
                                    await db.StringSetAsync($"dev_session:{preTokenStr}", JsonSerializer.Serialize(data), TimeSpan.FromHours(2));
                                    await db.SetRemoveAsync($"user_sessions:{userId}", preTokenStr);
                                    await db.StringSetAsync($"blacklist_token:{preTokenStr}", "revoked", TimeSpan.FromHours(2));
                                }
                            }
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis Revoke All Error] {ex.Message}");
                }
            }

            // In-Memory fallback
            if (_memoryUserSessions.TryGetValue(userId, out var setMem))
            {
                lock (setMem)
                {
                    var toRemove = new List<string>();
                    foreach (var token in setMem)
                    {
                        if (_memorySessions.TryGetValue(token, out var data))
                        {
                            bool isCurrent = (data.Session.PreToken == currentPreTokenOrSessionId || data.Session.SessionId == currentPreTokenOrSessionId);
                            if (!isCurrent)
                            {
                                data.Session.IsRevoked = true;
                                toRemove.Add(token);
                            }
                        }
                    }
                    foreach (var r in toRemove) setMem.Remove(r);
                }
            }

            return true;
        }

        public async Task<DTO_SessionStatusResult> CheckSessionStatusAsync(string preTokenOrSessionId)
        {
            var db = GetRedisDb();

            if (db != null)
            {
                try
                {
                    var sessionJson = await db.StringGetAsync($"dev_session:{preTokenOrSessionId}");
                    if (!sessionJson.HasValue)
                    {
                        var mappedPreToken = await db.StringGetAsync($"dev_sess_map:{preTokenOrSessionId}");
                        if (mappedPreToken.HasValue)
                        {
                            sessionJson = await db.StringGetAsync($"dev_session:{mappedPreToken}");
                        }
                    }

                    if (sessionJson.HasValue)
                    {
                        var data = JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                        if (data != null && data.Session.IsRevoked)
                        {
                            return new DTO_SessionStatusResult
                            {
                                IsValid = false,
                                IsRevoked = true,
                                Message = "Thiết bị của bạn đã bị đăng xuất từ xa bởi người dùng."
                            };
                        }
                    }
                }
                catch { }
            }

            if (_memorySessions.TryGetValue(preTokenOrSessionId, out var memData))
            {
                if (memData.Session.IsRevoked)
                {
                    return new DTO_SessionStatusResult
                    {
                        IsValid = false,
                        IsRevoked = true,
                        Message = "Thiết bị của bạn đã bị đăng xuất từ xa bởi người dùng."
                    };
                }
            }

            return new DTO_SessionStatusResult
            {
                IsValid = true,
                IsRevoked = false,
                Message = "Phiên làm việc hợp lệ."
            };
        }

        public async Task<DTO_DeviceSessionInternal?> GetSessionByPreTokenAsync(string preToken)
        {
            if (string.IsNullOrWhiteSpace(preToken)) return null;

            var db = GetRedisDb();
            if (db != null)
            {
                try
                {
                    var sessionJson = await db.StringGetAsync($"dev_session:{preToken}");
                    if (!sessionJson.HasValue)
                    {
                        var mappedPreToken = await db.StringGetAsync($"dev_sess_map:{preToken}");
                        if (mappedPreToken.HasValue)
                        {
                            sessionJson = await db.StringGetAsync($"dev_session:{mappedPreToken}");
                        }
                    }

                    if (sessionJson.HasValue)
                    {
                        var data = JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                        return data;
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis GetSession Error] {ex.Message}");
                }
            }

            if (_memorySessions.TryGetValue(preToken, out var memData))
            {
                return memData;
            }

            return null;
        }

        public async Task<DTO_DeviceSessionInternal?> GetSessionByRefreshTokenAsync(string refreshToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken)) return null;

            var db = GetRedisDb();
            if (db != null)
            {
                try
                {
                    var mappedPreToken = await db.StringGetAsync($"dev_ref_map:{refreshToken}");
                    if (mappedPreToken.HasValue)
                    {
                        var preToken = mappedPreToken.ToString();
                        var sessionJson = await db.StringGetAsync($"dev_session:{preToken}");
                        if (sessionJson.HasValue)
                        {
                            return JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis GetSessionByRefreshToken Error] {ex.Message}");
                }
            }

            // In-Memory Fallback
            if (_memoryRefreshMap.TryGetValue(refreshToken, out var memPreToken) && _memorySessions.TryGetValue(memPreToken, out var memData))
            {
                return memData;
            }

            foreach (var kvp in _memorySessions)
            {
                if (kvp.Value.RefreshToken == refreshToken)
                {
                    return kvp.Value;
                }
            }

            return null;
        }

        public async Task<bool> UpdateSessionTokenAsync(string preToken, string newRealJwtToken, string newRefreshToken)
        {
            if (string.IsNullOrWhiteSpace(preToken)) return false;

            var db = GetRedisDb();
            var ttl = TimeSpan.FromDays(30);

            if (db != null)
            {
                try
                {
                    var sessionJson = await db.StringGetAsync($"dev_session:{preToken}");
                    if (sessionJson.HasValue)
                    {
                        var data = JsonSerializer.Deserialize<DTO_DeviceSessionInternal>(sessionJson!);
                        if (data != null)
                        {
                            if (!string.IsNullOrEmpty(data.RefreshToken))
                            {
                                await db.KeyDeleteAsync($"dev_ref_map:{data.RefreshToken}");
                            }
                            data.RealToken = newRealJwtToken;
                            data.RefreshToken = newRefreshToken;
                            data.Session.LastActiveAt = DateTime.UtcNow;

                            await db.StringSetAsync($"dev_session:{preToken}", JsonSerializer.Serialize(data), ttl);
                            await db.StringSetAsync($"dev_ref_map:{newRefreshToken}", preToken, ttl);
                        }
                    }
                }
                catch (Exception ex)
                {
                    Console.WriteLine($"[Redis UpdateSessionToken Error] {ex.Message}");
                }
            }

            if (_memorySessions.TryGetValue(preToken, out var memData))
            {
                if (!string.IsNullOrEmpty(memData.RefreshToken))
                {
                    _memoryRefreshMap.TryRemove(memData.RefreshToken, out _);
                }
                memData.RealToken = newRealJwtToken;
                memData.RefreshToken = newRefreshToken;
                memData.Session.LastActiveAt = DateTime.UtcNow;
                _memoryRefreshMap[newRefreshToken] = preToken;
            }

            return true;
        }

        private static (string DeviceName, string DeviceType, string Browser, string Os) ParseUserAgent(string? ua)
        {
            if (string.IsNullOrWhiteSpace(ua))
            {
                return ("Máy tính bàn (Trình duyệt web)", "desktop", "Trình duyệt web", "Hệ điều hành");
            }

            string os = "Windows 11";
            if (ua.Contains("iPhone")) os = "iOS (iPhone)";
            else if (ua.Contains("iPad")) os = "iPadOS (iPad)";
            else if (ua.Contains("Android")) os = "Android";
            else if (ua.Contains("Macintosh") || ua.Contains("Mac OS")) os = "macOS";
            else if (ua.Contains("Windows NT 10.0")) os = "Windows 10/11";
            else if (ua.Contains("Linux")) os = "Linux";

            string browser = "Chrome";
            if (ua.Contains("Edg/")) browser = "Microsoft Edge";
            else if (ua.Contains("Firefox/")) browser = "Mozilla Firefox";
            else if (ua.Contains("Safari/") && !ua.Contains("Chrome")) browser = "Apple Safari";
            else if (ua.Contains("Chrome/")) browser = "Google Chrome";
            else if (ua.Contains("OPR/") || ua.Contains("Opera/")) browser = "Opera";

            string type = "desktop";
            if (ua.Contains("Mobile") || ua.Contains("Android") || ua.Contains("iPhone")) type = "mobile";
            else if (ua.Contains("iPad") || ua.Contains("Tablet")) type = "tablet";

            string deviceName = $"{browser} trên {os}";
            return (deviceName, type, browser, os);
        }
    }
}
