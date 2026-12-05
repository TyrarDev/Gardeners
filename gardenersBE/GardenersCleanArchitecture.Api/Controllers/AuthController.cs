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
    [Route("api/auth")]
    public class AuthController : ControllerBase
    {
        private readonly IService_Auth _authService;
        private readonly IService_DeviceSession _deviceSessionService;
        private readonly IHubContext<DeviceHub> _hubContext;

        public AuthController(
            IService_Auth authService,
            IService_DeviceSession deviceSessionService,
            IHubContext<DeviceHub> hubContext)
        {
            _authService = authService;
            _deviceSessionService = deviceSessionService;
            _hubContext = hubContext;
        }

        private async Task<string> ProcessPreTokenSessionAndSetCookies(Guid userId, string realJwt, string? refreshToken)
        {
            var userAgent = Request.Headers["User-Agent"].ToString();
            var ip = HttpContext.Connection.RemoteIpAddress?.ToString();
            var session = await _deviceSessionService.CreateSessionAsync(userId, realJwt, userAgent, ip, refreshToken);
            var refreshDays = await _authService.GetRefreshTokenExpiryDaysAsync();

            // Thiết lập Cookie HttpOnly cho preToken (ẩn hoàn toàn real JWT để bảo mật)
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true, // Bắt buộc cho HTTPS và SameSite=None
                SameSite = SameSiteMode.None, // Cho phép truyền cookie giữa Next.js (port 3000) và Backend (port 7094)
                Expires = DateTimeOffset.UtcNow.AddDays(refreshDays),
                Path = "/"
            };
            Response.Cookies.Append("preToken", session.PreToken, cookieOptions);
            Response.Cookies.Append("accessToken", session.PreToken, cookieOptions);

            if (!string.IsNullOrEmpty(refreshToken))
            {
                var refreshCookieOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true,
                    SameSite = SameSiteMode.None,
                    Expires = DateTimeOffset.UtcNow.AddDays(refreshDays),
                    Path = "/"
                };
                Response.Cookies.Append("refreshToken", refreshToken, refreshCookieOptions);
            }

            // Gửi thông báo Real-time qua SignalR đến tất cả các phiên hiện có của User
            try
            {
                await _hubContext.Clients.Group($"user_{userId}").SendAsync("DeviceSessionCreated", new
                {
                    sessionId = session.SessionId,
                    deviceName = session.DeviceName,
                    deviceType = session.DeviceType,
                    ipAddress = session.IpAddress,
                    location = session.Location,
                    lastActiveAt = session.LastActiveAt
                });
            }
            catch { }

            return session.PreToken;
        }

        [HttpGet("me")]
        [Authorize]
        public async Task<IActionResult> GetCurrentUser()
        {
            // Trích xuất UserId từ Claims trong accessToken đã được JwtBearer xác thực
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var userProfile = await _authService.GetUserProfileAsync(userId);
            if (userProfile == null)
            {
                return NotFound(new { success = false, message = "Không tìm thấy thông tin tài khoản." });
            }

            return Ok(new { success = true, user = userProfile });
        }

        [HttpPut("profile")]
        [Authorize]
        public async Task<IActionResult> UpdateProfile([FromBody] DTO_UpdateProfileRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            if (!_authService.IsSecuritySessionActive(userId))
            {
                return StatusCode(StatusCodes.Status403Forbidden, new
                {
                    success = false,
                    requiresSecurityVerification = true,
                    message = "Vui lòng xác thực mã gửi qua email (phiên 60 phút) trước khi chỉnh sửa thông tin."
                });
            }

            var updatedUser = await _authService.UpdateProfileAsync(userId, request);
            if (updatedUser == null)
            {
                return NotFound(new { success = false, message = "Không tìm thấy thông tin tài khoản." });
            }

            return Ok(new { success = true, user = updatedUser, message = "Cập nhật hồ sơ thành công." });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] DTO_LoginRequest request)
        {
            var result = await _authService.LoginAsync(request);
            if (!result.Success && !result.RequiresActivation && !result.IsAccountDisabled)
            {
                return BadRequest(result);
            }

            if (result.Success && !string.IsNullOrEmpty(result.Token) && result.User != null)
            {
                var preToken = await ProcessPreTokenSessionAndSetCookies(result.User.Id, result.Token, result.RefreshToken);
                result.Token = preToken; // Trả về Pre-Token, che giấu hoàn toàn Token thật
            }

            return Ok(result);
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] DTO_RegisterRequest request)
        {
            var result = await _authService.RegisterAsync(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPost("verify-email")]
        public async Task<IActionResult> VerifyEmail([FromBody] DTO_VerifyEmailRequest request)
        {
            var result = await _authService.VerifyEmailAsync(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }

            if (result.Success && !string.IsNullOrEmpty(result.Token) && result.User != null)
            {
                var preToken = await ProcessPreTokenSessionAndSetCookies(result.User.Id, result.Token, result.RefreshToken);
                result.Token = preToken;
            }

            return Ok(result);
        }

        [HttpPost("resend-code")]
        public async Task<IActionResult> ResendCode([FromBody] DTO_ResendCodeRequest request)
        {
            var result = await _authService.ResendCodeAsync(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPost("forgot-password")]
        public async Task<IActionResult> ForgotPassword([FromBody] DTO_ForgotPasswordRequest request)
        {
            var result = await _authService.ForgotPasswordAsync(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPost("reset-password")]
        public async Task<IActionResult> ResetPassword([FromBody] DTO_ResetPasswordRequest request)
        {
            var result = await _authService.ResetPasswordAsync(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }

            // Nếu người dùng chọn (mặc định) đăng xuất khỏi tất cả các thiết bị khác khi quên mật khẩu
            if (request.RevokeOtherDevices && result.User != null)
            {
                await _deviceSessionService.RevokeAllOtherSessionsAsync(result.User.Id, string.Empty);

                try
                {
                    await _hubContext.Clients.Group($"user_{result.User.Id}").SendAsync("AllOtherDevicesRevoked", new
                    {
                        message = "Mật khẩu của tài khoản đã được thiết lập lại. Tất cả các thiết bị đã bị đăng xuất an toàn."
                    });
                }
                catch { }
            }

            return Ok(result);
        }

        [HttpPost("change-password")]
        [Authorize]
        public async Task<IActionResult> ChangePassword([FromBody] DTO_ChangePasswordRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.ChangePasswordAsync(userId, request);
            if (!result.Success)
            {
                return BadRequest(result);
            }

            // Nếu người dùng chọn Đăng xuất khỏi các thiết bị khác
            if (request.RevokeOtherDevices)
            {
                string currentPreToken = string.Empty;
                if (Request.Cookies.TryGetValue("preToken", out var cPreToken) && !string.IsNullOrEmpty(cPreToken))
                    currentPreToken = cPreToken;
                else if (Request.Cookies.TryGetValue("accessToken", out var cToken) && !string.IsNullOrEmpty(cToken))
                    currentPreToken = cToken;

                await _deviceSessionService.RevokeAllOtherSessionsAsync(userId, currentPreToken);

                try
                {
                    await _hubContext.Clients.Group($"user_{userId}").SendAsync("AllOtherDevicesRevoked", new
                    {
                        exceptPreToken = currentPreToken,
                        message = "Mật khẩu của tài khoản đã được thay đổi. Tất cả các thiết bị khác đã bị thu hồi phiên."
                    });
                }
                catch { }
            }

            return Ok(result);
        }

        [HttpGet("security-session/status")]
        [Authorize]
        public async Task<IActionResult> GetSecuritySessionStatus()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var status = await _authService.GetSecuritySessionStatusAsync(userId);
            return Ok(new { success = true, data = status });
        }

        [HttpPost("security-session/send-code")]
        [Authorize]
        public async Task<IActionResult> SendSecuritySessionCode()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.SendSecuritySessionOtpAsync(userId);
            return Ok(result);
        }

        [HttpPost("security-session/verify-code")]
        [Authorize]
        public async Task<IActionResult> VerifySecuritySessionCode([FromBody] DTO_VerifySecuritySessionRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.VerifySecuritySessionOtpAsync(userId, request.Code);
            if (!result.Success)
            {
                return BadRequest(result);
            }

            var status = await _authService.GetSecuritySessionStatusAsync(userId);
            return Ok(new { success = true, message = result.Message, status });
        }

        [HttpPost("security-session/lock")]
        [Authorize]
        public async Task<IActionResult> LockSecuritySession()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.LockSecuritySessionAsync(userId);
            return Ok(result);
        }

        [HttpPost("toggle-2fa")]
        [Authorize]
        public async Task<IActionResult> ToggleTwoStep([FromBody] DTO_ToggleTwoStepRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.ToggleTwoStepAsync(userId, request.Enabled);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPost("social-login")]
        public async Task<IActionResult> SocialLogin([FromBody] DTO_SocialLoginRequest request)
        {
            var result = await _authService.SocialLoginAsync(request);
            if (!result.Success && !result.IsAccountDisabled)
            {
                return BadRequest(result);
            }

            if (result.Success && !string.IsNullOrEmpty(result.Token) && result.User != null)
            {
                var preToken = await ProcessPreTokenSessionAndSetCookies(result.User.Id, result.Token, result.RefreshToken);
                result.Token = preToken;
            }

            return Ok(result);
        }

        [HttpPost("refresh-token")]
        [AllowAnonymous]
        public async Task<IActionResult> RefreshToken([FromBody] DTO_RefreshTokenRequest? request)
        {
            string? refreshToken = null;

            // 1. Ưu tiên đọc từ HttpOnly Cookie "refreshToken"
            if (Request.Cookies.TryGetValue("refreshToken", out var cToken) && !string.IsNullOrWhiteSpace(cToken))
            {
                refreshToken = cToken;
            }
            // 2. Fallback đọc từ Request Body nếu client gửi lên
            else if (request != null && !string.IsNullOrWhiteSpace(request.RefreshToken))
            {
                refreshToken = request.RefreshToken;
            }

            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return Unauthorized(new { success = false, message = "Không tìm thấy Refresh Token hợp lệ." });
            }

            var result = await _authService.RefreshTokenAsync(refreshToken);
            if (!result.Success || string.IsNullOrEmpty(result.Token) || string.IsNullOrEmpty(result.RefreshToken))
            {
                var deleteOptions = new CookieOptions
                {
                    HttpOnly = true,
                    Secure = true,
                    SameSite = SameSiteMode.None,
                    Path = "/"
                };
                Response.Cookies.Delete("accessToken", deleteOptions);
                Response.Cookies.Delete("preToken", deleteOptions);
                Response.Cookies.Delete("refreshToken", deleteOptions);

                return Unauthorized(result);
            }

            // Cập nhật lại Cookie phiên làm việc mới
            var refreshDays = await _authService.GetRefreshTokenExpiryDaysAsync();
            var cookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Expires = DateTimeOffset.UtcNow.AddDays(refreshDays),
                Path = "/"
            };
            Response.Cookies.Append("preToken", result.Token, cookieOptions);
            Response.Cookies.Append("accessToken", result.Token, cookieOptions);

            var refreshCookieOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Expires = DateTimeOffset.UtcNow.AddDays(refreshDays),
                Path = "/"
            };
            Response.Cookies.Append("refreshToken", result.RefreshToken, refreshCookieOptions);

            return Ok(result);
        }

        [HttpPost("logout")]
        public async Task<IActionResult> Logout()
        {
            var deleteOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = "/"
            };

            string? preToken = null;
            if (Request.Cookies.TryGetValue("preToken", out var cPreToken) && !string.IsNullOrEmpty(cPreToken))
            {
                preToken = cPreToken;
            }
            else if (Request.Cookies.TryGetValue("accessToken", out var cToken) && !string.IsNullOrEmpty(cToken))
            {
                preToken = cToken;
            }

            if (!string.IsNullOrEmpty(preToken))
            {
                var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                                  ?? User.FindFirst("sub")?.Value;
                if (!string.IsNullOrEmpty(userIdClaim) && Guid.TryParse(userIdClaim, out var userId))
                {
                    await _deviceSessionService.RevokeSessionAsync(userId, preToken);
                }
            }

            Response.Cookies.Delete("accessToken", deleteOptions);
            Response.Cookies.Delete("preToken", deleteOptions);
            Response.Cookies.Delete("refreshToken", deleteOptions);
            return Ok(new { success = true, message = "Đã đăng xuất thành công." });
        }

        [HttpPost("disable-account")]
        [Authorize]
        public async Task<IActionResult> DisableAccount()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.DisableAccountAsync(userId);
            if (!result.Success)
            {
                return BadRequest(result);
            }

            // Đăng xuất và xóa sạch cookie phiên làm việc
            var deleteOptions = new CookieOptions
            {
                HttpOnly = true,
                Secure = true,
                SameSite = SameSiteMode.None,
                Path = "/"
            };
            Response.Cookies.Delete("accessToken", deleteOptions);
            Response.Cookies.Delete("preToken", deleteOptions);
            Response.Cookies.Delete("refreshToken", deleteOptions);

            return Ok(result);
        }

        [HttpPost("send-unlock-otp")]
        public async Task<IActionResult> SendUnlockOtp([FromBody] DTO_ResendCodeRequest request)
        {
            var result = await _authService.SendUnlockAccountOtpAsync(request.Email);
            if (!result.Success)
            {
                return BadRequest(result);
            }
            return Ok(result);
        }

        [HttpPost("unlock-account")]
        public async Task<IActionResult> UnlockAccount([FromBody] DTO_VerifyEmailRequest request)
        {
            var result = await _authService.UnlockAccountAsync(request);
            if (!result.Success)
            {
                return BadRequest(result);
            }

            if (result.Success && !string.IsNullOrEmpty(result.Token) && result.User != null)
            {
                var preToken = await ProcessPreTokenSessionAndSetCookies(result.User.Id, result.Token, result.RefreshToken);
                result.Token = preToken;
            }

            return Ok(result);
        }

        [HttpGet("login-methods")]
        [Authorize]
        public async Task<IActionResult> GetLoginMethods()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.GetLoginMethodsAsync(userId);
            return Ok(new { success = true, data = result });
        }

        [HttpPost("link-social")]
        [Authorize]
        public async Task<IActionResult> LinkSocial([FromBody] DTO_LinkSocialRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.LinkSocialAccountAsync(userId, request);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("unlink-social/{provider}")]
        [Authorize]
        public async Task<IActionResult> UnlinkSocial([FromRoute] string provider)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.UnlinkSocialAccountAsync(userId, provider);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpPost("passkeys")]
        [Authorize]
        public async Task<IActionResult> AddPasskey([FromBody] DTO_AddPasskeyRequest request)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.AddPasskeyAsync(userId, request);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("passkeys/{passkeyId}")]
        [Authorize]
        public async Task<IActionResult> DeletePasskey([FromRoute] Guid passkeyId)
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.DeletePasskeyAsync(userId, passkeyId);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        [HttpDelete("passkeys")]
        [Authorize]
        public async Task<IActionResult> DeleteAllPasskeys()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value
                              ?? User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
            {
                return Unauthorized(new { success = false, message = "Phiên làm việc đã hết hạn hoặc chưa đăng nhập." });
            }

            var result = await _authService.DeleteAllPasskeysAsync(userId);
            if (!result.Success) return BadRequest(result);
            return Ok(result);
        }

        // =====================================================================
        // ADMIN: QUẢN LÝ KHÁCH HÀNG & PHÂN QUYỀN / KHÓA TÀI KHOẢN
        // =====================================================================

        public class AdminUserAccessDto
        {
            public bool? IsDisable { get; set; }
            public string? Role { get; set; }
        }

        [HttpGet("/api/admin/users")]
        [Infrastructure.RequirePermission("users.view")]
        public async Task<IActionResult> GetAdminUsers(
            [FromQuery] string? keyword = null,
            [FromQuery] string? role = null,
            [FromQuery] string? status = null,
            [FromQuery] int page = 1,
            [FromQuery] int pageSize = 30)
        {
            return Ok(await _authService.GetAdminUsersAsync(keyword, role, status, page, pageSize));
        }

        [HttpGet("/api/admin/users/{id:guid}")]
        [Infrastructure.RequirePermission("users.view")]
        public async Task<IActionResult> GetAdminUserDetail(Guid id)
        {
            var detail = await _authService.GetAdminUserDetailAsync(id);
            if (detail == null) return NotFound(new { message = "Không tìm thấy người dùng." });
            return Ok(detail);
        }

        [HttpPut("/api/admin/users/{id:guid}/access")]
        [Infrastructure.RequirePermission("users.manage")]
        public async Task<IActionResult> UpdateAdminUserAccess(Guid id, [FromBody] AdminUserAccessDto dto)
        {
            var claim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ?? User.FindFirst("sub")?.Value;
            Guid.TryParse(claim, out var currentAdminId);

            var (success, message) = await _authService.UpdateAdminUserAccessAsync(id, currentAdminId, dto.IsDisable, dto.Role);
            if (!success) return BadRequest(new { success = false, message });
            return Ok(new { success = true, message });
        }
    }
}
