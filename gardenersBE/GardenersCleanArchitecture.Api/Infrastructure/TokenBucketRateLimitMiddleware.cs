using System.Collections.Concurrent;
using GardenersCleanArchitecture.Domain.Constants;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Chống spam bằng thuật toán Token Bucket với 2 xô: xô tổng (toàn hệ thống) và xô cá nhân (theo IP).
    /// Thông số lấy từ bảng SystemSettings nên admin đổi được ngay không cần khởi động lại.
    /// </summary>
    public class TokenBucketRateLimitMiddleware
    {
        private sealed class Bucket
        {
            public double Tokens;
            public DateTime LastRefillUtc;
            public readonly object Lock = new();

            public bool TryConsume(double capacity, double refillPerSec, out double retryAfterSec)
            {
                lock (Lock)
                {
                    var now = DateTime.UtcNow;
                    var elapsed = (now - LastRefillUtc).TotalSeconds;
                    LastRefillUtc = now;
                    Tokens = Math.Min(capacity, Tokens + elapsed * refillPerSec);

                    if (Tokens >= 1)
                    {
                        Tokens -= 1;
                        retryAfterSec = 0;
                        return true;
                    }

                    retryAfterSec = (1 - Tokens) / refillPerSec;
                    return false;
                }
            }

            public void Refund()
            {
                lock (Lock) { Tokens += 1; }
            }
        }

        private static readonly Bucket GlobalBucket = new() { Tokens = double.MaxValue, LastRefillUtc = DateTime.UtcNow };
        private static readonly ConcurrentDictionary<string, Bucket> ClientBuckets = new();
        private static DateTime _lastCleanup = DateTime.UtcNow;

        private readonly RequestDelegate _next;

        public TokenBucketRateLimitMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, AppDbContext db, SystemSettingsProvider provider)
        {
            var path = context.Request.Path.Value ?? string.Empty;
            if (HttpMethods.IsOptions(context.Request.Method)
                || path.StartsWith("/swagger", StringComparison.OrdinalIgnoreCase)
                || path.StartsWith("/hubs", StringComparison.OrdinalIgnoreCase))
            {
                await _next(context);
                return;
            }

            Dictionary<string, string> settings;
            try
            {
                settings = await provider.GetAllAsync(db);
            }
            catch
            {
                // DB chưa sẵn sàng: không chặn request
                await _next(context);
                return;
            }

            // Kiểm tra X-API-Key (nếu đối tác truyền kèm để dùng hạn mức riêng)
            var providedApiKey = context.Request.Headers["X-API-Key"].ToString();
            if (string.IsNullOrWhiteSpace(providedApiKey))
            {
                providedApiKey = context.Request.Query["api_key"].ToString();
            }

            if (!string.IsNullOrWhiteSpace(providedApiKey))
            {
                var (valid, rateLimited, retryKeySec, keyRec) =
                    DeveloperApiKeyManager.ValidateAndConsume(providedApiKey, path, settings);

                if (!valid)
                {
                    context.Response.StatusCode = StatusCodes.Status401Unauthorized;
                    context.Response.ContentType = "application/json; charset=utf-8";
                    await context.Response.WriteAsJsonAsync(new
                    {
                        success = false,
                        errorCode = "ERR_INVALID_API_KEY",
                        errorName = "X-API-Key không hợp lệ",
                        message = "Mã X-API-Key không tồn tại hoặc đã bị quản trị viên thu hồi."
                    });
                    return;
                }

                if (rateLimited)
                {
                    await Reject(
                        context,
                        "ERR_RATE_LIMIT_API_KEY",
                        "Vượt hạn mức X-API-Key",
                        $"API Key \"{keyRec?.Name}\" đã vượt quá giới hạn {keyRec?.RateLimitPerMinute} yêu cầu/phút.",
                        retryKeySec);
                    return;
                }

                await _next(context);
                return;
            }

            if (HttpMethods.IsGet(context.Request.Method) && path.StartsWith("/api/", StringComparison.OrdinalIgnoreCase) && !path.StartsWith("/api/admin", StringComparison.OrdinalIgnoreCase))
            {
                DeveloperApiKeyManager.RecordAnonymousPublicCall();
            }

            if (!SystemSettingsProvider.GetBool(settings, SystemSettingKeys.RateLimitEnabled, true))
            {
                await _next(context);
                return;
            }

            var globalCap = SystemSettingsProvider.GetNumber(settings, SystemSettingKeys.RateLimitGlobalCapacity, 500);
            var globalRefill = SystemSettingsProvider.GetNumber(settings, SystemSettingKeys.RateLimitGlobalRefill, 100);
            var clientCap = SystemSettingsProvider.GetNumber(settings, SystemSettingKeys.RateLimitClientCapacity, 60);
            var clientRefill = SystemSettingsProvider.GetNumber(settings, SystemSettingKeys.RateLimitClientRefill, 10);

            var ip = context.Connection.RemoteIpAddress?.ToString() ?? "unknown";
            var client = ClientBuckets.GetOrAdd(ip, _ => new Bucket { Tokens = clientCap, LastRefillUtc = DateTime.UtcNow });

            if (!client.TryConsume(clientCap, clientRefill, out var retryClient))
            {
                await Reject(context, "ERR_RATE_LIMIT_CLIENT", "Bạn gửi yêu cầu quá nhanh",
                    "Xô cá nhân (theo IP) đã hết token. Vui lòng thử lại sau ít giây.", retryClient);
                return;
            }

            if (GlobalBucket.Tokens == double.MaxValue)
            {
                lock (GlobalBucket.Lock)
                {
                    if (GlobalBucket.Tokens == double.MaxValue) GlobalBucket.Tokens = globalCap;
                }
            }

            if (!GlobalBucket.TryConsume(globalCap, globalRefill, out var retryGlobal))
            {
                client.Refund();
                await Reject(context, "ERR_RATE_LIMIT_GLOBAL", "Hệ thống đang quá tải",
                    "Xô tổng của hệ thống đã hết token do lượng truy cập lớn. Vui lòng thử lại sau.", retryGlobal);
                return;
            }

            CleanupIfNeeded();
            await _next(context);
        }

        private static void CleanupIfNeeded()
        {
            if ((DateTime.UtcNow - _lastCleanup).TotalMinutes < 10) return;
            _lastCleanup = DateTime.UtcNow;
            foreach (var kv in ClientBuckets)
            {
                if ((DateTime.UtcNow - kv.Value.LastRefillUtc).TotalMinutes > 10)
                    ClientBuckets.TryRemove(kv.Key, out _);
            }
        }

        private static async Task Reject(HttpContext ctx, string code, string name, string message, double retryAfter)
        {
            var seconds = Math.Max(1, (int)Math.Ceiling(retryAfter));
            ctx.Response.StatusCode = StatusCodes.Status429TooManyRequests;
            ctx.Response.Headers["Retry-After"] = seconds.ToString();
            await ctx.Response.WriteAsJsonAsync(new
            {
                success = false,
                statusCode = 429,
                errorCode = code,
                errorName = name,
                message,
                retryAfterSeconds = seconds
            });
        }
    }
}

