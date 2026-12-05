using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Constants;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.EntityFrameworkCore;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Đọc cấu hình hệ thống (bảng SystemSettings) qua Redis + MemoryCache để middleware dùng mỗi request.
    /// </summary>
    public class SystemSettingsProvider
    {
        private const string CacheKey = "settings:all";
        private readonly ICacheService _cache;

        public SystemSettingsProvider(ICacheService cache)
        {
            _cache = cache;
        }

        public async Task<Dictionary<string, string>> GetAllAsync(AppDbContext db)
        {
            var cached = await _cache.GetAsync<Dictionary<string, string>>(CacheKey);
            if (cached != null)
                return cached;

            var result = new Dictionary<string, string>(SystemSettingKeys.Defaults);
            var rows = await db.SystemSettings.AsNoTracking().ToListAsync();
            foreach (var r in rows)
            {
                if (r.Key != null) result[r.Key] = r.Value ?? string.Empty;
            }

            await _cache.SetAsync(CacheKey, result, TimeSpan.FromMinutes(10));
            return result;
        }

        public void Invalidate() => _ = _cache.RemoveByPrefixAsync("settings:");

        public static double GetNumber(Dictionary<string, string> s, string key, double fallback) =>
            SystemSettingKeys.GetNumber(s, key, fallback);

        public static int GetInt(Dictionary<string, string> s, string key, int fallback = 0) =>
            SystemSettingKeys.GetInt(s, key, fallback);

        public static bool GetBool(Dictionary<string, string> s, string key, bool fallback) =>
            SystemSettingKeys.GetBool(s, key, fallback);
    }
}
