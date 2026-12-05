using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [Route("api/system-settings")]
    [ApiController]
    public class SystemSettingController : ControllerBase
    {
        private readonly IService_SystemSetting _serviceSetting;

        public SystemSettingController(IService_SystemSetting serviceSetting)
        {
            _serviceSetting = serviceSetting;
        }

        [HttpGet("announcements")]
        public async Task<ActionResult<List<string>>> GetAnnouncements()
        {
            return Ok(await _serviceSetting.GetAnnouncementsAsync());
        }

        [HttpPut("announcements")]
        public async Task<IActionResult> UpdateAnnouncements([FromBody] List<string> announcements)
        {
            var success = await _serviceSetting.UpdateAnnouncementsAsync(announcements);
            return Ok(new { success });
        }

        [HttpGet("auth-banner")]
        public async Task<ActionResult<object>> GetAuthBanner()
        {
            var banner = await _serviceSetting.GetAuthBannerAsync();
            return Ok(new { url = banner });
        }

        [HttpPut("auth-banner")]
        public async Task<IActionResult> UpdateAuthBanner([FromBody] DTO_AuthBannerUpdate request)
        {
            var success = await _serviceSetting.UpdateAuthBannerAsync(request?.Url ?? string.Empty);
            return Ok(new { success, url = request?.Url });
        }

        [HttpGet("company-info")]
        public async Task<ActionResult<DTO_CompanyInfo>> GetCompanyInfo()
        {
            var info = await _serviceSetting.GetCompanyInfoAsync();
            return Ok(info);
        }

        [HttpPut("company-info")]
        public async Task<IActionResult> UpdateCompanyInfo([FromBody] DTO_CompanyInfo info)
        {
            var success = await _serviceSetting.UpdateCompanyInfoAsync(info);
            return Ok(new { success, data = info });
        }

        [HttpGet("shipping-config")]
        public async Task<ActionResult<DTO_ShippingConfig>> GetShippingConfig()
        {
            var config = await _serviceSetting.GetShippingConfigAsync();
            return Ok(config);
        }

        [HttpPut("shipping-config")]
        public async Task<IActionResult> UpdateShippingConfig([FromBody] DTO_ShippingConfig config)
        {
            var success = await _serviceSetting.UpdateShippingConfigAsync(config);
            return Ok(new { success, data = config });
        }

        [HttpGet("{key}")]
        public async Task<ActionResult<object>> GetSetting(string key)
        {
            var value = await _serviceSetting.GetSettingValueAsync(key);
            return Ok(new { key, value });
        }

        [HttpPut("{key}")]
        public async Task<IActionResult> UpdateSetting(string key, [FromBody] string value)
        {
            var success = await _serviceSetting.SetSettingValueAsync(key, value);
            return Ok(new { success, key, value });
        }

        /// <summary>Cấu hình công khai (theme, bảo trì...) cho giao diện, không chứa khóa bí mật.</summary>
        [HttpGet("public")]
        [AllowAnonymous]
        public async Task<IActionResult> GetPublic()
        {
            return Ok(await _serviceSetting.GetPublicSettingsAsync());
        }

        [HttpGet("/api/admin/system/settings")]
        [Infrastructure.RequirePermission("settings.view")]
        public async Task<IActionResult> GetAdminSettings()
        {
            return Ok(await _serviceSetting.GetAllSettingsAsync());
        }

        [HttpPut("/api/admin/system/settings")]
        [Infrastructure.RequirePermission("settings.manage")]
        public async Task<IActionResult> UpdateAdminSettings([FromBody] Dictionary<string, string>? values)
        {
            var res = await _serviceSetting.UpdateSettingsAsync(values);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpGet("/api/admin/system/audit-logs")]
        [Infrastructure.RequirePermission("audit_logs.view")]
        public async Task<IActionResult> GetAuditLogs(
            [FromQuery] string? action,
            [FromQuery] string? table,
            [FromQuery] string? search,
            [FromQuery] string? status,
            [FromQuery] DateTime? from,
            [FromQuery] DateTime? to,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 20)
        {
            return Ok(await _serviceSetting.GetAuditLogsAsync(action, table, search, status, from, to, page, pageSize));
        }

        [HttpGet("/api/admin/system/cache-stats")]
        [Infrastructure.RequirePermission("settings.view")]
        public async Task<IActionResult> GetCacheStats()
        {
            return Ok(await _serviceSetting.GetCacheStatsAsync());
        }

        [HttpPost("/api/admin/system/cache-clear")]
        [Infrastructure.RequirePermission("settings.manage")]
        public async Task<IActionResult> ClearCache([FromQuery] string? prefix = null)
        {
            var res = await _serviceSetting.ClearCacheAsync(prefix);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}
