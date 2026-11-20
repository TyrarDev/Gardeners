using GardenersCleanArchitecture.Domain.Constants;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Đọc cấu hình hệ thống (bảng SystemSettings) có cache ngắn hạn để middleware dùng mỗi request.
    /// </summary>
    public class SystemSettingsProvider
    {
        private const string CacheKey = "system-settings-all";
        private readonly IMemoryCache _cache;

        public SystemSettingsProvider(IMemoryCache cache)
        {
            _cache = cache;
        }

        public async Task<Dictionary<string, string>> GetAllAsync(AppDbContext db)
        {
            if (_cache.TryGetValue(CacheKey, out Dictionary<string, string>? cached) && cached != null)
                return cached;

            var result = new Dictionary<string, string>(SystemSettingKeys.Defaults);
            var rows = await db.SystemSettings.AsNoTracking().ToListAsync();
            foreach (var r in rows)
            {
                if (r.Key != null) result[r.Key] = r.Value ?? string.Empty;
            }

            _cache.Set(CacheKey, result, TimeSpan.FromSeconds(10));
            return result;
        }

        public void Invalidate() => _cache.Remove(CacheKey);

        public static double GetNumber(Dictionary<string, string> s, string key, double fallback) =>
            SystemSettingKeys.GetNumber(s, key, fallback);

        public static int GetInt(Dictionary<string, string> s, string key, int fallback = 0) =>
            SystemSettingKeys.GetInt(s, key, fallback);

        public static bool GetBool(Dictionary<string, string> s, string key, bool fallback) =>
            SystemSettingKeys.GetBool(s, key, fallback);
    }
}
