using System;
using System.Collections.Generic;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_SystemSetting : IService_SystemSetting
    {
        private readonly AppDbContext _context;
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

        public Service_SystemSetting(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<string>> GetAnnouncementsAsync()
        {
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
                        return list;
                    }
                }
            }
            catch
            {
                // Fallback to defaults if parsing fails
            }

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
            return true;
        }
    }
}
