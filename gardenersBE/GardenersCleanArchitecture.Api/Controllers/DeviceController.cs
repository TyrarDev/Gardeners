using System;
using System.Security.Claims;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;

using Microsoft.AspNetCore.SignalR;
using GardenersCleanArchitecture.Api.Hubs;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [ApiController]
    [Route("api/devices")]
    public class DeviceController : ControllerBase
    {
        private readonly IService_DeviceSession _deviceSessionService;
        private readonly IHubContext<DeviceHub> _hubContext;

        public DeviceController(
            IService_DeviceSession deviceSessionService,
            IHubContext<DeviceHub> hubContext)
        {
            _deviceSessionService = deviceSessionService;
            _hubContext = hubContext;
        }

        private string GetCurrentPreToken()
        {
            if (Request.Cookies.TryGetValue("preToken", out var cookiePreToken) && !string.IsNullOrEmpty(cookiePreToken))
            {
                return cookiePreToken;
            }
            if (Request.Cookies.TryGetValue("accessToken", out var cookieToken) && !string.IsNullOrEmpty(cookieToken))
            {
                return cookieToken;
            }
            if (Request.Headers.TryGetValue("X-Pre-Token", out var headerPreToken) && !string.IsNullOrEmpty(headerPreToken))
            {
                return headerPreToken.ToString();
            }
            if (Request.Headers.TryGetValue("Authorization", out var authHeader) && !string.IsNullOrEmpty(authHeader))
            {
                var val = authHeader.ToString();
                if (val.StartsWith("Bearer ", StringComparison.OrdinalIgnoreCase))
                {
                    return val.Substring("Bearer ".Length).Trim();
                }
            }
            return string.Empty;
        }

        [HttpGet]
        [Authorize]
        public async Task<IActionResult> GetDevices()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var currentPreToken = GetCurrentPreToken();
            var sessions = await _deviceSessionService.GetActiveSessionsAsync(userId, currentPreToken);

            return Ok(new
            {
                success = true,
                devices = sessions
            });
        }

        [HttpDelete("{sessionId}")]
        [Authorize]
        public async Task<IActionResult> RevokeDevice([FromRoute] string sessionId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _deviceSessionService.RevokeSessionAsync(userId, sessionId);
            if (!result)
            {
                return BadRequest(new { success = false, message = "Không thể đăng xuất thiết bị này." });
            }

            // Bắn tín hiệu Real-time qua SignalR
            try
            {
                await _hubContext.Clients.Group($"user_{userId}").SendAsync("DeviceSessionRevoked", new
                {
                    sessionId = sessionId,
                    message = "Thiết bị của bạn đã bị đăng xuất từ xa bởi người dùng."
                });
            }
            catch { }

            return Ok(new
            {
                success = true,
                message = "Đã đăng xuất thiết bị thành công."
            });
        }

        [HttpPost("revoke-all-others")]
        [Authorize]
        public async Task<IActionResult> RevokeAllOtherDevices()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var currentPreToken = GetCurrentPreToken();
            var result = await _deviceSessionService.RevokeAllOtherSessionsAsync(userId, currentPreToken);

            // Bắn tín hiệu Real-time qua SignalR
            try
            {
                await _hubContext.Clients.Group($"user_{userId}").SendAsync("AllOtherDevicesRevoked", new
                {
                    exceptPreToken = currentPreToken,
                    message = "Tất cả các phiên làm việc trên các thiết bị khác đã bị thu hồi."
                });
            }
            catch { }

            return Ok(new
            {
                success = true,
                message = "Đã đăng xuất tất cả các thiết bị khác thành công."
            });
        }

        [HttpGet("check-status")]
        public async Task<IActionResult> CheckStatus()
        {
            var currentPreToken = GetCurrentPreToken();
            if (string.IsNullOrEmpty(currentPreToken))
            {
                return Ok(new DTO_SessionStatusResult
                {
                    IsValid = false,
                    IsRevoked = false,
                    Message = "Chưa có phiên đăng nhập."
                });
            }

            var result = await _deviceSessionService.CheckSessionStatusAsync(currentPreToken);
            return Ok(result);
        }
    }
}
