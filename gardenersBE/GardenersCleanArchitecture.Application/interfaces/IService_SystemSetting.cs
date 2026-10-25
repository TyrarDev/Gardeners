using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_SystemSetting
    {
        Task<List<string>> GetAnnouncementsAsync();
        Task<bool> UpdateAnnouncementsAsync(List<string> announcements);
        Task<string> GetAuthBannerAsync();
        Task<bool> UpdateAuthBannerAsync(string bannerUrl);
        Task<DTO_CompanyInfo> GetCompanyInfoAsync();
        Task<bool> UpdateCompanyInfoAsync(DTO_CompanyInfo info);
        Task<DTO_ShippingConfig> GetShippingConfigAsync();
        Task<bool> UpdateShippingConfigAsync(DTO_ShippingConfig config);
        Task<string?> GetSettingValueAsync(string key);
        Task<bool> SetSettingValueAsync(string key, string value);
    }
}
