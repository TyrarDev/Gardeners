using System;
using System.Linq;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Api.Infrastructure;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [Route("api/admin/developer")]
    [ApiController]
    public class DeveloperController : ControllerBase
    {
        private readonly AppDbContext _db;
        private readonly SystemSettingsProvider _provider;

        public DeveloperController(AppDbContext db, SystemSettingsProvider provider)
        {
            _db = db;
            _provider = provider;
        }

        public class CreateApiKeyDto
        {
            public string Name { get; set; } = string.Empty;
            public int RateLimitPerMinute { get; set; } = 120;
        }

        [HttpGet("api-keys")]
        [RequirePermission("settings.view", "settings.manage", "developer.view", "developer.manage")]
        public async Task<IActionResult> GetApiKeys()
        {
            var keys = await DeveloperApiKeyManager.LoadFromDbAsync(_db);
            return Ok(DeveloperApiKeyManager.BuildDashboardPayload(keys));
        }

        [HttpPost("api-keys")]
        [RequirePermission("settings.manage", "developer.manage")]
        public async Task<IActionResult> CreateApiKey([FromBody] CreateApiKeyDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
            {
                return BadRequest(new { success = false, message = "Tên ứng dụng / đối tác không được để trống." });
            }

            var keys = await DeveloperApiKeyManager.LoadFromDbAsync(_db);
            var record = new DeveloperApiKeyRecord
            {
                Id = Guid.NewGuid().ToString("N"),
                Name = dto.Name.Trim(),
                ApiKey = DeveloperApiKeyManager.GenerateNewApiKey(),
                RateLimitPerMinute = Math.Clamp(dto.RateLimitPerMinute, 10, 10000),
                IsActive = true,
                CreatedAt = DateTime.UtcNow
            };

            keys.Insert(0, record);
            await DeveloperApiKeyManager.SaveToDbAsync(_db, _provider, keys);

            return Ok(new
            {
                success = true,
                item = record,
                dashboard = DeveloperApiKeyManager.BuildDashboardPayload(keys)
            });
        }

        [HttpPut("api-keys/{id}/toggle")]
        [RequirePermission("settings.manage", "developer.manage")]
        public async Task<IActionResult> ToggleApiKey(string id)
        {
            var keys = await DeveloperApiKeyManager.LoadFromDbAsync(_db);
            var target = keys.FirstOrDefault(k => k.Id == id);
            if (target == null) return NotFound(new { success = false, message = "Không tìm thấy API Key." });

            target.IsActive = !target.IsActive;
            await DeveloperApiKeyManager.SaveToDbAsync(_db, _provider, keys);

            return Ok(new
            {
                success = true,
                isActive = target.IsActive,
                dashboard = DeveloperApiKeyManager.BuildDashboardPayload(keys)
            });
        }

        [HttpDelete("api-keys/{id}")]
        [RequirePermission("settings.manage", "developer.manage")]
        public async Task<IActionResult> DeleteApiKey(string id)
        {
            var keys = await DeveloperApiKeyManager.LoadFromDbAsync(_db);
            var removed = keys.RemoveAll(k => k.Id == id);
            if (removed == 0) return NotFound(new { success = false, message = "Không tìm thấy API Key." });

            await DeveloperApiKeyManager.SaveToDbAsync(_db, _provider, keys);
            return Ok(new
            {
                success = true,
                dashboard = DeveloperApiKeyManager.BuildDashboardPayload(keys)
            });
        }
    }
}
