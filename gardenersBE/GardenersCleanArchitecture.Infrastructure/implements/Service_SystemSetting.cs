using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Linq;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Constants;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_SystemSetting : IService_SystemSetting
    {
        private readonly AppDbContext _context;
        private readonly ICacheService _cache;
        private readonly IWebHostEnvironment _env;
        private const string SecretMask = "********";
        private const string SettingsCacheKey = "settings:all";
        private const string ANNOUNCEMENT_KEY = "TopBarAnnouncements";
        private const string AUTH_BANNER_KEY = "AuthBannerImage";
        private const string COMPANY_INFO_KEY = "CompanyInfo";
        private const string SHIPPING_CONFIG_KEY = "ShippingConfig";
        private const string DEFAULT_AUTH_BANNER = "/images/auth_bg.jpg";

        private static readonly List<string> DefaultAnnouncements = new()
        {
            "Cửa hàng nông nghiệp xanh – Phân bón, hạt giống & cây cảnh chất lượng cao",
            "Miễn phí vận chuyển toàn quốc cho đơn hàng từ 300.000đ",
            "100% Nguồn gốc chính hãng – Cam kết hạt giống F1 nảy mầm khỏe",
            "Hotline tư vấn kỹ thuật gieo trồng 24/7: 1900 8888"
        };

        private static readonly DTO_CompanyInfo DefaultCompanyInfo = new();
        private static readonly DTO_ShippingConfig DefaultShippingConfig = new();

        public Service_SystemSetting(AppDbContext context, ICacheService cache, IWebHostEnvironment env)
        {
            _context = context;
            _cache = cache;
            _env = env;
        }

        public async Task<List<string>> GetAnnouncementsAsync()
        {
            var cached = await _cache.GetAsync<List<string>>("settings:announcements");
            if (cached != null) return cached;

            try
            {
                var setting = await _context.SystemSettings
                    .AsNoTracking()
                    .FirstOrDefaultAsync(s => s.Key == ANNOUNCEMENT_KEY);

                if (setting != null && !string.IsNullOrWhiteSpace(setting.Value))
                {
                    var list = JsonSerializer.Deserialize<List<string>>(setting.Value);
                    if (list != null && list.Count > 0)
                    {
                        await _cache.SetAsync("settings:announcements", list, TimeSpan.FromMinutes(15));
                        return list;
                    }
                }
            }
            catch
            {
                // Fallback to defaults if parsing fails
            }

            await _cache.SetAsync("settings:announcements", DefaultAnnouncements, TimeSpan.FromMinutes(15));
            return DefaultAnnouncements;
        }

        public async Task<bool> UpdateAnnouncementsAsync(List<string> announcements)
        {
            if (announcements == null || announcements.Count == 0)
            {
                return false;
            }

            var json = JsonSerializer.Serialize(announcements);
            return await SetSettingValueAsync(ANNOUNCEMENT_KEY, json);
        }

        public async Task<string> GetAuthBannerAsync()
        {
            var val = await GetSettingValueAsync(AUTH_BANNER_KEY);
            return !string.IsNullOrWhiteSpace(val) ? val : DEFAULT_AUTH_BANNER;
        }

        public async Task<bool> UpdateAuthBannerAsync(string bannerUrl)
        {
            if (string.IsNullOrWhiteSpace(bannerUrl))
            {
                bannerUrl = DEFAULT_AUTH_BANNER;
            }
            return await SetSettingValueAsync(AUTH_BANNER_KEY, bannerUrl);
        }

        public async Task<DTO_CompanyInfo> GetCompanyInfoAsync()
        {
            try
            {
                var val = await GetSettingValueAsync(COMPANY_INFO_KEY);
                if (!string.IsNullOrWhiteSpace(val))
                {
                    var parsed = JsonSerializer.Deserialize<DTO_CompanyInfo>(val);
                    if (parsed != null)
                    {
                        return parsed;
                    }
                }
            }
            catch
            {
                // Fallback to default
            }

            return DefaultCompanyInfo;
        }

        public async Task<bool> UpdateCompanyInfoAsync(DTO_CompanyInfo info)
        {
            if (info == null) return false;
            var json = JsonSerializer.Serialize(info);
            return await SetSettingValueAsync(COMPANY_INFO_KEY, json);
        }

        public async Task<DTO_ShippingConfig> GetShippingConfigAsync()
        {
            try
            {
                var val = await GetSettingValueAsync(SHIPPING_CONFIG_KEY);
                if (!string.IsNullOrWhiteSpace(val))
                {
                    var parsed = JsonSerializer.Deserialize<DTO_ShippingConfig>(val);
                    if (parsed != null)
                    {
                        return parsed;
                    }
                }
            }
            catch
            {
                // Fallback to default
            }

            return DefaultShippingConfig;
        }

        public async Task<bool> UpdateShippingConfigAsync(DTO_ShippingConfig config)
        {
            if (config == null) return false;
            var json = JsonSerializer.Serialize(config);
            return await SetSettingValueAsync(SHIPPING_CONFIG_KEY, json);
        }

        public async Task<string?> GetSettingValueAsync(string key)
        {
            var setting = await _context.SystemSettings
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Key == key);

            return setting?.Value;
        }

        public async Task<bool> SetSettingValueAsync(string key, string value)
        {
            var setting = await _context.SystemSettings
                .FirstOrDefaultAsync(s => s.Key == key);

            if (setting == null)
            {
                setting = new SystemSetting
                {
                    Key = key,
                    Value = value
                };
                await _context.SystemSettings.AddAsync(setting);
            }
            else
            {
                setting.Value = value;
            }

            await _context.SaveChangesAsync();
            await _cache.RemoveByPrefixAsync("settings:");
            if (key == "AUTO_HIDE_OUT_OF_STOCK")
            {
                await _cache.RemoveByPrefixAsync("products:");
            }
            return true;
        }

        private async Task<Dictionary<string, string>> LoadAllSettingsAsync()
        {
            var cached = await _cache.GetAsync<Dictionary<string, string>>(SettingsCacheKey);
            if (cached != null)
                return cached;

            var result = new Dictionary<string, string>(SystemSettingKeys.Defaults);
            var rows = await _context.SystemSettings.AsNoTracking().ToListAsync();
            foreach (var r in rows)
            {
                if (r.Key != null) result[r.Key] = r.Value ?? string.Empty;
            }

            await _cache.SetAsync(SettingsCacheKey, result, TimeSpan.FromMinutes(10));
            return result;
        }

        public async Task<object> GetPublicSettingsAsync()
        {
            var s = await LoadAllSettingsAsync();
            return new
            {
                themeColor = s.GetValueOrDefault("THEME_COLOR", "emerald"),
                themeMode = s.GetValueOrDefault("THEME_MODE", "system"),
                adminBannerUrl = s.GetValueOrDefault("ADMIN_BANNER_URL", ""),
                authBannerUrl = s.GetValueOrDefault("AUTH_BANNER_URL", ""),
                maintenanceMode = SystemSettingKeys.GetBool(s, "MAINTENANCE_MODE", false),
                allowRegistration = SystemSettingKeys.GetBool(s, "ALLOW_REGISTRATION", true),
                chatbotEnabled = SystemSettingKeys.GetBool(s, "CHATBOT_ENABLED", true),
                developerModeEnabled = SystemSettingKeys.GetBool(s, "DEVELOPER_MODE_ENABLED", false),
                announcementsEnabled = SystemSettingKeys.GetBool(s, "ANNOUNCEMENTS_ENABLED", true),
                oauthGoogleEnabled = SystemSettingKeys.GetBool(s, "OAUTH_GOOGLE_ENABLED", true),
                oauthFacebookEnabled = SystemSettingKeys.GetBool(s, "OAUTH_FACEBOOK_ENABLED", true),
                oauthZaloEnabled = SystemSettingKeys.GetBool(s, "OAUTH_ZALO_ENABLED", true),
                allowCodPayment = SystemSettingKeys.GetBool(s, "ALLOW_COD_PAYMENT", true),
                allowGuestBrowsing = SystemSettingKeys.GetBool(s, "ALLOW_GUEST_BROWSING", true),
                allowPhotoReviews = SystemSettingKeys.GetBool(s, "ALLOW_PHOTO_REVIEWS", true),
                lowStockThreshold = SystemSettingKeys.GetInt(s, "LOW_STOCK_THRESHOLD", 10),
                minOrderValue = SystemSettingKeys.GetNumber(s, "MIN_ORDER_VALUE", 0),
                maxOrderQuantity = (int)SystemSettingKeys.GetNumber(s, "MAX_ORDER_QUANTITY", 50),
                freeshipThreshold = SystemSettingKeys.GetNumber(s, "FREESHIP_THRESHOLD", 300000),
                defaultShippingFee = SystemSettingKeys.GetNumber(s, "DEFAULT_SHIPPING_FEE", 30000),
                allowExpressShipping = SystemSettingKeys.GetBool(s, "ALLOW_EXPRESS_SHIPPING", true),
                expressShippingFee = SystemSettingKeys.GetNumber(s, "EXPRESS_SHIPPING_FEE", 50000),
                estimatedDeliveryDays = s.GetValueOrDefault("ESTIMATED_DELIVERY_DAYS", "2 - 4 ngày"),
                autoApplyBestVoucher = SystemSettingKeys.GetBool(s, "AUTO_APPLY_BEST_VOUCHER", true),
                allowCustomerCancelOrder = SystemSettingKeys.GetBool(s, "ALLOW_CUSTOMER_CANCEL_ORDER", true),
                customerCancelTimeoutMinutes = (int)SystemSettingKeys.GetNumber(s, "CUSTOMER_CANCEL_TIMEOUT_MINUTES", 30),
                showOrganicBadge = SystemSettingKeys.GetBool(s, "SHOW_ORGANIC_BADGE", true),
                flashSaleBannerEnabled = SystemSettingKeys.GetBool(s, "FLASH_SALE_BANNER_ENABLED", true),
                flashSaleTitle = s.GetValueOrDefault("FLASH_SALE_TITLE", "🌱 Mùa Gieo Trồng: Miễn phí vận chuyển cho đơn từ 300.000₫ & Tặng gói hạt giống F1"),
                minPasswordLength = SystemSettingKeys.GetInt(s, "MIN_PASSWORD_LENGTH", 8),
                requireStrongPassword = SystemSettingKeys.GetBool(s, "REQUIRE_STRONG_PASSWORD", true),
                enablePasskeyLogin = SystemSettingKeys.GetBool(s, "ENABLE_PASSKEY_LOGIN", true),
                enableBruteforceProtection = SystemSettingKeys.GetBool(s, "ENABLE_BRUTEFORCE_PROTECTION", true),
                maxLoginAttempts = SystemSettingKeys.GetInt(s, "MAX_LOGIN_ATTEMPTS", 5),
                lockoutDurationMinutes = SystemSettingKeys.GetInt(s, "LOCKOUT_DURATION_MINUTES", 15),
                revokeSessionsOnPasswordChange = SystemSettingKeys.GetBool(s, "REVOKE_SESSIONS_ON_PASSWORD_CHANGE", true),
                maskCustomerPii = SystemSettingKeys.GetBool(s, "MASK_CUSTOMER_PII", false),
                autoHideOutOfStock = SystemSettingKeys.GetBool(s, "AUTO_HIDE_OUT_OF_STOCK", false),
                cloudinaryCloudName = s.GetValueOrDefault("CLOUDINARY_CLOUD_NAME", ""),
                cloudinaryUploadPreset = s.GetValueOrDefault("CLOUDINARY_UPLOAD_PRESET", ""),
                cloudinaryDefaultFolder = s.GetValueOrDefault("CLOUDINARY_DEFAULT_FOLDER", "gardeners"),
                storeCountryCode = s.GetValueOrDefault("STORE_COUNTRY_CODE", "VN"),
                storeTimezone = s.GetValueOrDefault("STORE_TIMEZONE", "Asia/Ho_Chi_Minh"),
                defaultDisplayCurrency = s.GetValueOrDefault("DEFAULT_DISPLAY_CURRENCY", "vnd"),
                allowCurrencySwitcher = SystemSettingKeys.GetBool(s, "ALLOW_CURRENCY_SWITCHER", true),
                usdExchangeRate = SystemSettingKeys.GetNumber(s, "USD_EXCHANGE_RATE", 25500),
                defaultLanguage = s.GetValueOrDefault("DEFAULT_LANGUAGE", "vi"),
                allowLanguageSwitcher = SystemSettingKeys.GetBool(s, "ALLOW_LANGUAGE_SWITCHER", true),
                languagePacksJson = s.GetValueOrDefault("LANGUAGE_PACKS_JSON", "[]")
            };
        }

        public async Task<Dictionary<string, string>> GetAllSettingsAsync()
        {
            var s = await LoadAllSettingsAsync();
            return SystemSettingKeys.Defaults.Keys.ToDictionary(
                k => k,
                k => s.GetValueOrDefault(k) ?? string.Empty);
        }

        public async Task<AdminServiceResult> UpdateSettingsAsync(Dictionary<string, string>? values)
        {
            if (values == null || values.Count == 0)
            {
                return AdminResponseHelper.Bad(new
                {
                    success = false,
                    errorCode = "ERR_EMPTY_PAYLOAD",
                    errorName = "Dữ liệu rỗng",
                    message = "Không có cấu hình nào để lưu."
                });
            }

            var unknown = values.Keys.Where(k => !SystemSettingKeys.Defaults.ContainsKey(k)).ToList();
            if (unknown.Count > 0)
            {
                return AdminResponseHelper.Bad(new
                {
                    success = false,
                    errorCode = "ERR_UNKNOWN_SETTING",
                    errorName = "Khóa cấu hình không hợp lệ",
                    message = $"Không hỗ trợ khóa: {string.Join(", ", unknown)}"
                });
            }

            foreach (var k in new[]
            {
                "RATE_LIMIT_GLOBAL_CAPACITY",
                "RATE_LIMIT_GLOBAL_REFILL_PER_SEC",
                "RATE_LIMIT_CLIENT_CAPACITY",
                "RATE_LIMIT_CLIENT_REFILL_PER_SEC"
            })
            {
                if (values.TryGetValue(k, out var v) &&
                    (!double.TryParse(v, NumberStyles.Float, CultureInfo.InvariantCulture, out var d) || d <= 0))
                {
                    return AdminResponseHelper.Bad(new
                    {
                        success = false,
                        errorCode = "ERR_INVALID_VALUE",
                        errorName = "Giá trị không hợp lệ",
                        message = $"{k} phải là số lớn hơn 0."
                    });
                }
            }

            if (values.TryGetValue("USD_EXCHANGE_RATE", out var rawRate) &&
                (!double.TryParse(rawRate, NumberStyles.Float, CultureInfo.InvariantCulture, out var parsedRate) ||
                 parsedRate < 100 || parsedRate > 1000000))
            {
                return AdminResponseHelper.Bad(new
                {
                    success = false,
                    errorCode = "ERR_INVALID_EXCHANGE_RATE",
                    errorName = "Tỷ giá quy đổi không hợp lệ",
                    message = "Tỷ giá 1 USD sang VNĐ phải là số hợp lệ (từ 100 đến 1.000.000 VNĐ)."
                });
            }

            var existing = await _context.SystemSettings.Where(x => values.Keys.Contains(x.Key)).ToListAsync();
            var integrationValues = new Dictionary<string, string>();

            foreach (var (key, value) in values)
            {
                if (SystemSettingKeys.IsSecret(key) && value == SecretMask) continue;

                var row = existing.FirstOrDefault(x => x.Key == key);
                if (row == null) _context.SystemSettings.Add(new SystemSetting { Key = key, Value = value ?? string.Empty });
                else if (row.Value != value) row.Value = value ?? string.Empty;

                if (IsIntegrationKey(key)) integrationValues[key] = value ?? string.Empty;
            }

            await _context.SaveChangesAsync();
            await _cache.RemoveByPrefixAsync("settings:");
            if (values.ContainsKey("AUTO_HIDE_OUT_OF_STOCK"))
            {
                await _cache.RemoveByPrefixAsync("products:");
            }

            var persistedToFile = integrationValues.Count > 0 && TryPersistToAppSettings(integrationValues);
            return AdminResponseHelper.Ok(new { success = true, persistedToAppSettings = persistedToFile });
        }

        public async Task<object> GetCacheStatsAsync()
        {
            return await _cache.GetCacheStatsAsync();
        }

        public async Task<AdminServiceResult> ClearCacheAsync(string? prefix = null)
        {
            var removed = await _cache.ClearCacheAsync(prefix);
            return AdminResponseHelper.Ok(new
            {
                success = true,
                removedKeys = removed,
                message = string.IsNullOrWhiteSpace(prefix) || prefix == "all"
                    ? $"Đã làm mới toàn bộ Redis Cache ({removed} khóa)."
                    : $"Đã xóa cache phân hệ '{prefix}' ({removed} khóa)."
            });
        }

        public async Task<object> GetAuditLogsAsync(
            string? action,
            string? table,
            string? search,
            string? status,
            DateTime? from,
            DateTime? to,
            int page = 1,
            int pageSize = 20)
        {
            page = Math.Max(1, page);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var q = _context.AuditLogs.AsNoTracking().Include(a => a.User).AsQueryable();
            if (!string.IsNullOrWhiteSpace(action)) q = q.Where(a => a.Action == action.ToUpper());
            if (!string.IsNullOrWhiteSpace(table)) q = q.Where(a => a.TableName == table);
            if (!string.IsNullOrWhiteSpace(status))
            {
                if (status.Equals("SUCCESS", StringComparison.OrdinalIgnoreCase))
                    q = q.Where(a => a.Reason == null || (!a.Reason.ToLower().Contains("lỗi") && !a.Reason.ToLower().Contains("error") && !a.Reason.ToLower().Contains("failed")));
                else if (status.Equals("FAILED", StringComparison.OrdinalIgnoreCase))
                    q = q.Where(a => a.Reason != null && (a.Reason.ToLower().Contains("lỗi") || a.Reason.ToLower().Contains("error") || a.Reason.ToLower().Contains("failed")));
            }
            if (!string.IsNullOrWhiteSpace(search))
            {
                var kw = search.Trim().ToLower();
                q = q.Where(a => a.PrimaryKey.ToLower().Contains(kw)
                    || (a.IpAddress != null && a.IpAddress.ToLower().Contains(kw))
                    || (a.User != null && ((a.User.Email != null && a.User.Email.ToLower().Contains(kw))
                        || (a.User.FullName != null && a.User.FullName.ToLower().Contains(kw)))));
            }

            if (from.HasValue) q = q.Where(a => a.Id.CompareTo(GuidV7Floor(from.Value)) >= 0);
            if (to.HasValue) q = q.Where(a => a.Id.CompareTo(GuidV7Floor(to.Value.AddDays(1))) < 0);

            var total = await q.CountAsync();
            var items = await q.OrderByDescending(a => a.Id)
                .Skip((page - 1) * pageSize).Take(pageSize)
                .Select(a => new
                {
                    a.Id,
                    a.TableName,
                    a.Action,
                    a.PrimaryKey,
                    a.UserId,
                    userName = a.User != null ? (a.User.FullName ?? a.User.Email) : "Hệ thống",
                    a.OldValues,
                    a.NewValues,
                    a.Reason,
                    a.IpAddress
                })
                .ToListAsync();

            var tables = await _context.AuditLogs.AsNoTracking().Select(a => a.TableName).Distinct().OrderBy(x => x).ToListAsync();

            var withTime = items.Select(i =>
            {
                var isErr = !string.IsNullOrEmpty(i.Reason) &&
                    (i.Reason.Contains("lỗi", StringComparison.OrdinalIgnoreCase)
                     || i.Reason.Contains("error", StringComparison.OrdinalIgnoreCase)
                     || i.Reason.Contains("failed", StringComparison.OrdinalIgnoreCase));
                return new
                {
                    i.Id,
                    i.TableName,
                    i.Action,
                    i.PrimaryKey,
                    i.UserId,
                    i.userName,
                    i.OldValues,
                    i.NewValues,
                    i.Reason,
                    i.IpAddress,
                    isSuccess = !isErr,
                    status = isErr ? "FAILED" : "SUCCESS",
                    errorCode = isErr ? "ERR_AUDIT_LOG_EXCEPTION" : null,
                    errorName = isErr ? i.Reason : null,
                    createdAt = ExtractTimeFromV7(i.Id)
                };
            });

            return new { total, page, pageSize, tables, items = withTime };
        }

        private static Guid GuidV7Floor(DateTime utcOrLocal)
        {
            var ms = new DateTimeOffset(DateTime.SpecifyKind(utcOrLocal.Date, DateTimeKind.Utc)).ToUnixTimeMilliseconds();
            var b = new byte[16];
            b[0] = (byte)(ms >> 40); b[1] = (byte)(ms >> 32); b[2] = (byte)(ms >> 24);
            b[3] = (byte)(ms >> 16); b[4] = (byte)(ms >> 8); b[5] = (byte)ms;
            return new Guid(b, bigEndian: true);
        }

        private static DateTime? ExtractTimeFromV7(Guid id)
        {
            var b = id.ToByteArray(bigEndian: true);
            long ms = ((long)b[0] << 40) | ((long)b[1] << 32) | ((long)b[2] << 24) | ((long)b[3] << 16) | ((long)b[4] << 8) | b[5];
            return DateTimeOffset.FromUnixTimeMilliseconds(ms).UtcDateTime;
        }

        private static bool IsIntegrationKey(string key) =>
            key.StartsWith("GOOGLE_")
            || key.StartsWith("PAYOS_")
            || key.StartsWith("CLOUDINARY_")
            || key == "GEMINI_API_KEY";

        private bool TryPersistToAppSettings(Dictionary<string, string> values)
        {
            try
            {
                var path = Path.Combine(_env.ContentRootPath, "appsettings.json");
                var root = File.Exists(path)
                    ? JsonNode.Parse(File.ReadAllText(path)) as JsonObject ?? new JsonObject()
                    : new JsonObject();

                var section = root["Integrations"] as JsonObject ?? new JsonObject();
                foreach (var (k, v) in values) section[k] = v;
                root["Integrations"] = section;

                File.WriteAllText(path, root.ToJsonString(new JsonSerializerOptions { WriteIndented = true }));
                return true;
            }
            catch
            {
                return false;
            }
        }
    }
}
