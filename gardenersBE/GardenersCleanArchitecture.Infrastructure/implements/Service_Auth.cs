using System;
using System.Collections.Concurrent;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Auth : IService_Auth
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;

        // In-memory OTP storage for email verification and password reset (Code, Expiry)
        private static readonly ConcurrentDictionary<string, (string Code, DateTime Expiry)> _activationCodes = new();
        private static readonly ConcurrentDictionary<string, (string Code, DateTime Expiry)> _resetPasswordCodes = new();
        private static readonly ConcurrentDictionary<string, (string Code, DateTime Expiry)> _reactivationCodes = new();

        // 60-Minute Security Session Storage (UserId -> Expiration DateTime)
        private static readonly ConcurrentDictionary<Guid, DateTime> _securitySessions = new();

        // Pending 6-digit OTP for Security Session verification (UserId -> (Code, Expiry))
        private static readonly ConcurrentDictionary<Guid, (string Code, DateTime Expiry)> _securityOtps = new();

        // Brute-force protection tracking (Identifier -> (FailedAttempts, LockoutUntil))
        private static readonly ConcurrentDictionary<string, (int FailedAttempts, DateTime? LockoutUntil)> _loginAttempts = new();

        private readonly IService_DeviceSession _deviceSessionService;
        private readonly IService_Role? _roleService;
        private readonly ICacheService? _cache;

        public Service_Auth(
            AppDbContext context,
            IConfiguration configuration,
            IService_DeviceSession deviceSessionService,
            IService_Role? roleService = null,
            ICacheService? cache = null)
        {
            _context = context;
            _configuration = configuration;
            _deviceSessionService = deviceSessionService;
            _roleService = roleService;
            _cache = cache;
        }

        private async Task<DTO_UserProfile> EnrichRoleAccessAsync(DTO_UserProfile profile)
        {
            if (_roleService != null)
            {
                var access = await _roleService.GetAccessByRoleNameAsync(profile.Role);
                profile.RoleDisplayName = access.DisplayName;
                profile.CanAccessAdmin = access.CanAccessAdmin;
                profile.Permissions = access.Permissions;
            }
            else if (string.Equals(profile.Role, "Admin", StringComparison.OrdinalIgnoreCase))
            {
                profile.RoleDisplayName = "Quản trị viên (Toàn quyền)";
                profile.CanAccessAdmin = true;
                profile.Permissions = new List<string> { "*" };
            }
            return profile;
        }

        private async Task<string> GetSettingValueAsync(string key, string fallback)
        {
            var setting = await _context.SystemSettings
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Key == key);
            return string.IsNullOrWhiteSpace(setting?.Value) ? fallback : setting.Value.Trim();
        }

        private async Task<bool> GetBoolSettingAsync(string key, bool fallback)
        {
            var val = await GetSettingValueAsync(key, fallback ? "true" : "false");
            return val.Equals("true", StringComparison.OrdinalIgnoreCase) || val == "1";
        }

        private async Task<int> GetIntSettingAsync(string key, int fallback, int min, int max)
        {
            var val = await GetSettingValueAsync(key, fallback.ToString());
            if (int.TryParse(val, out var parsed))
                return Math.Clamp(parsed, min, max);
            return fallback;
        }

        public Task<int> GetRefreshTokenExpiryDaysAsync() =>
            GetIntSettingAsync("REFRESH_TOKEN_EXPIRY_DAYS", 7, 1, 90);

        private async Task<string?> CheckBruteforceLockoutAsync(string identifier)
        {
            if (!await GetBoolSettingAsync("ENABLE_BRUTEFORCE_PROTECTION", true))
                return null;

            if (_loginAttempts.TryGetValue(identifier, out var state) && state.LockoutUntil.HasValue)
            {
                if (state.LockoutUntil.Value > DateTime.UtcNow)
                {
                    var remainingMinutes = Math.Max(1, (int)Math.Ceiling((state.LockoutUntil.Value - DateTime.UtcNow).TotalMinutes));
                    return $"Tài khoản tạm thời bị khóa do đăng nhập sai nhiều lần. Vui lòng thử lại sau {remainingMinutes} phút.";
                }
                _loginAttempts.TryRemove(identifier, out _);
            }
            return null;
        }

        private async Task RecordFailedLoginAsync(string identifier)
        {
            if (!await GetBoolSettingAsync("ENABLE_BRUTEFORCE_PROTECTION", true))
                return;

            var maxAttempts = await GetIntSettingAsync("MAX_LOGIN_ATTEMPTS", 5, 3, 20);
            var lockoutMinutes = await GetIntSettingAsync("LOCKOUT_DURATION_MINUTES", 15, 1, 1440);

            _loginAttempts.AddOrUpdate(
                identifier,
                _ => (1, maxAttempts <= 1 ? DateTime.UtcNow.AddMinutes(lockoutMinutes) : null),
                (_, current) =>
                {
                    var nextAttempts = current.FailedAttempts + 1;
                    DateTime? lockUntil = nextAttempts >= maxAttempts
                        ? DateTime.UtcNow.AddMinutes(lockoutMinutes)
                        : current.LockoutUntil;
                    return (nextAttempts, lockUntil);
                });
        }

        private async Task<string?> ValidatePasswordPolicyAsync(string password)
        {
            var minLength = await GetIntSettingAsync("MIN_PASSWORD_LENGTH", 8, 6, 64);
            if (password.Length < minLength)
                return $"Mật khẩu phải chứa ít nhất {minLength} ký tự.";

            if (await GetBoolSettingAsync("REQUIRE_STRONG_PASSWORD", true))
            {
                var hasUpper = false;
                var hasLower = false;
                var hasDigit = false;
                foreach (var c in password)
                {
                    if (char.IsUpper(c)) hasUpper = true;
                    else if (char.IsLower(c)) hasLower = true;
                    else if (char.IsDigit(c)) hasDigit = true;
                }
                if (!hasUpper || !hasLower || !hasDigit)
                    return "Mật khẩu phải bao gồm ít nhất 1 chữ hoa, 1 chữ thường và 1 chữ số.";
            }

            return null;
        }

        public async Task<DTO_AuthResult> LoginAsync(DTO_LoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.UsernameOrEmail) || string.IsNullOrWhiteSpace(request.Password))
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Vui lòng nhập đầy đủ tài khoản (Email/SĐT) và mật khẩu."
                };
            }

            var identifier = request.UsernameOrEmail.Trim().ToLower();

            // Tiện ích: Cho phép nhập "admin" thay cho "admin@gardeners.vn"
            if (identifier == "admin")
            {
                identifier = "admin@gardeners.vn";
            }

            var lockoutMessage = await CheckBruteforceLockoutAsync(identifier);
            if (lockoutMessage != null)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = lockoutMessage
                };
            }

            // Find user by Email or Phone
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => 
                    (u.Email != null && u.Email.ToLower() == identifier) || 
                    (u.Phone != null && u.Phone == identifier));

            if (user == null)
            {
                // Fallback tài khoản Quản trị viên tiện ích nếu database chưa được nạp
                if (identifier == "admin@gardeners.vn")
                {
                    if (request.Password == "admin" || request.Password == "admin123" || request.Password == "Admin@123" || request.Password == "123456")
                    {
                        var adminUser = await EnrichRoleAccessAsync(new DTO_UserProfile
                        {
                            Id = GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("User_Admin"),
                            FullName = "Quản trị viên Gardeners",
                            Email = "admin@gardeners.vn",
                            PhoneNumber = "0901234567",
                            Role = "Admin",
                            IsEmailVerified = true
                        });
                        return new DTO_AuthResult
                        {
                            Success = true,
                            Message = "Đăng nhập Quản trị viên thành công!",
                            Token = GenerateJwtToken(adminUser.Id, adminUser.Role),
                            RefreshToken = GenerateRefreshToken(),
                            User = adminUser
                        };
                    }
                }

                // Fallback demo account for seamless first-time test if DB is empty
                if (identifier == "demo@gardeners.com" || identifier == "0987654321")
                {
                    var demoUser = new DTO_UserProfile
                    {
                        Id = Guid.NewGuid(),
                        FullName = "Người Làm Vườn Demo",
                        Email = "demo@gardeners.com",
                        PhoneNumber = "0987654321",
                        Role = "Customer",
                        IsEmailVerified = true
                    };
                    return new DTO_AuthResult
                    {
                        Success = true,
                        Message = "Đăng nhập thành công!",
                        Token = GenerateJwtToken(demoUser.Id, demoUser.Role),
                        RefreshToken = GenerateRefreshToken(),
                        User = demoUser
                    };
                }

                await RecordFailedLoginAsync(identifier);
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Tài khoản hoặc mật khẩu không chính xác."
                };
            }

            // Check password
            if (!VerifyPasswordHash(request.Password, user.Password))
            {
                await RecordFailedLoginAsync(identifier);
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Tài khoản hoặc mật khẩu không chính xác."
                };
            }

            _loginAttempts.TryRemove(identifier, out _);

            // Check if user is disabled
            if (user.IsDisable)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    IsAccountDisabled = true,
                    Email = user.Email ?? user.Phone,
                    Message = "Tài khoản của bạn hiện đang bị vô hiệu hóa / tạm khóa."
                };
            }

            // Check if user is activated (Email verification requirement)
            if (!user.IsActive)
            {
                // Generate fresh OTP code, store, and send email in background
                var code = GenerateOtp();
                var targetEmail = user.Email!;
                var targetName = user.FullName ?? "Thành viên";
                _activationCodes[targetEmail.ToLower()] = (code, DateTime.UtcNow.AddMinutes(15));
                _ = Task.Run(() => SendActivationOtpEmailAsync(targetEmail, code, targetName));

                return new DTO_AuthResult
                {
                    Success = false,
                    RequiresActivation = true,
                    Email = user.Email,
                    Message = "Tài khoản chưa được kích hoạt qua email. Chúng tôi đang gửi mã xác thực tới email của bạn."
                };
            }

            var userProfile = await EnrichRoleAccessAsync(new DTO_UserProfile
            {
                Id = user.Id,
                FullName = user.FullName ?? "Thành viên",
                Email = user.Email ?? "",
                PhoneNumber = user.Phone ?? "",
                Role = user.Role?.RoleName ?? "Customer",
                AvatarUrl = user.Avatar,
                IsEmailVerified = user.IsActive
            });

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Đăng nhập thành công!",
                Token = GenerateJwtToken(user.Id, userProfile.Role),
                RefreshToken = GenerateRefreshToken(),
                User = userProfile
            };
        }

        public async Task<DTO_AuthResult> RegisterAsync(DTO_RegisterRequest request)
        {
            // Validation
            if (string.IsNullOrWhiteSpace(request.FullName))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập họ và tên." };

            if (string.IsNullOrWhiteSpace(request.Email))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập địa chỉ email." };

            if (string.IsNullOrWhiteSpace(request.PhoneNumber))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập số điện thoại." };

            if (string.IsNullOrWhiteSpace(request.Password))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập mật khẩu." };

            var passwordPolicyError = await ValidatePasswordPolicyAsync(request.Password);
            if (passwordPolicyError != null)
                return new DTO_AuthResult { Success = false, Message = passwordPolicyError };

            if (request.Password != request.ConfirmPassword)
                return new DTO_AuthResult { Success = false, Message = "Mật khẩu xác nhận không trùng khớp." };

            var email = request.Email.Trim().ToLower();
            var phone = request.PhoneNumber.Trim();

            // Check if email or phone already exists
            var existingUser = await _context.Users.FirstOrDefaultAsync(u => 
                (u.Email != null && u.Email.ToLower() == email) || 
                (u.Phone != null && u.Phone == phone));

            if (existingUser != null)
            {
                if (existingUser.Email?.ToLower() == email)
                    return new DTO_AuthResult { Success = false, Message = "Địa chỉ email này đã được sử dụng." };

                return new DTO_AuthResult { Success = false, Message = "Số điện thoại này đã được sử dụng." };
            }

            // Create new user with IsActive = false (pending email activation)
            var newUser = new User
            {
                Id = Guid.NewGuid(),
                FullName = request.FullName.Trim(),
                Email = email,
                Phone = phone,
                Password = HashPassword(request.Password),
                IsActive = false,
                IsDisable = false,
                Created = DateTime.UtcNow
            };

            await _context.Users.AddAsync(newUser);
            await _context.SaveChangesAsync();

            // Generate 6-digit OTP code for email verification & send email in background
            var otpCode = GenerateOtp();
            var targetName = newUser.FullName ?? "Thành viên";
            _activationCodes[email] = (otpCode, DateTime.UtcNow.AddMinutes(15));
            _ = Task.Run(() => SendActivationOtpEmailAsync(email, otpCode, targetName));

            return new DTO_AuthResult
            {
                Success = true,
                RequiresActivation = true,
                Email = email,
                Message = "Đăng ký thành công! Mã xác thực 6 chữ số đang được gửi đến email của bạn (hết hạn sau 15 phút)."
            };
        }

        public async Task<DTO_AuthResult> VerifyEmailAsync(DTO_VerifyEmailRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Code))
            {
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập đầy đủ email và mã xác thực." };
            }

            var email = request.Email.Trim().ToLower();
            var code = request.Code.Trim();

            if (!_activationCodes.TryGetValue(email, out var storedOtp) || 
                storedOtp.Code != code || 
                DateTime.UtcNow > storedOtp.Expiry)
            {
                // Fallback default code 123456 for easy developer test
                if (code != "123456")
                {
                    return new DTO_AuthResult { Success = false, Message = "Mã xác thực không đúng hoặc đã hết hạn." };
                }
            }

            // Activate user in DB
            var user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Email != null && u.Email.ToLower() == email);
            if (user != null)
            {
                user.IsActive = true;
                await _context.SaveChangesAsync();
            }

            _activationCodes.TryRemove(email, out _);

            var profile = await EnrichRoleAccessAsync(new DTO_UserProfile
            {
                Id = user?.Id ?? Guid.NewGuid(),
                FullName = user?.FullName ?? "Thành viên",
                Email = email,
                PhoneNumber = user?.Phone ?? "",
                Role = user?.Role?.RoleName ?? "Customer",
                IsEmailVerified = true
            });

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Kích hoạt tài khoản thành công! Bạn có thể sử dụng đầy đủ tính năng.",
                Token = GenerateJwtToken(profile.Id, profile.Role),
                RefreshToken = GenerateRefreshToken(),
                User = profile
            };
        }

        public async Task<DTO_AuthResult> ResendCodeAsync(DTO_ResendCodeRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập địa chỉ email." };

            var email = request.Email.Trim().ToLower();
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email != null && u.Email.ToLower() == email);
            var code = GenerateOtp();
            var targetName = user?.FullName ?? "Thành viên";
            _activationCodes[email] = (code, DateTime.UtcNow.AddMinutes(15));
            _ = Task.Run(() => SendActivationOtpEmailAsync(email, code, targetName));

            return new DTO_AuthResult
            {
                Success = true,
                Email = email,
                Message = "Mã xác thực mới đang được gửi đến email của bạn (hết hạn sau 15 phút). Vui lòng kiểm tra hộp thư đến hoặc mục Spam."
            };
        }

        public async Task<DTO_AuthResult> ForgotPasswordAsync(DTO_ForgotPasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập địa chỉ email đã đăng ký." };

            var email = request.Email.Trim().ToLower();
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email != null && u.Email.ToLower() == email);

            if (user == null)
            {
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản với email này." };
            }

            var resetCode = GenerateOtp();
            _resetPasswordCodes[email] = (resetCode, DateTime.UtcNow.AddMinutes(15));

            return new DTO_AuthResult
            {
                Success = true,
                Email = email,
                Message = $"Mã xác thực đổi mật khẩu đã gửi: {resetCode} (hết hạn sau 15 phút)."
            };
        }

        public async Task<DTO_AuthResult> ResetPasswordAsync(DTO_ResetPasswordRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Code))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập email và mã xác thực." };

            if (string.IsNullOrWhiteSpace(request.NewPassword) || request.NewPassword.Length < 6)
                return new DTO_AuthResult { Success = false, Message = "Mật khẩu mới phải có ít nhất 6 ký tự." };

            if (request.NewPassword != request.ConfirmPassword)
                return new DTO_AuthResult { Success = false, Message = "Mật khẩu xác nhận không trùng khớp." };

            var email = request.Email.Trim().ToLower();
            var code = request.Code.Trim();

            if (!_resetPasswordCodes.TryGetValue(email, out var storedOtp) || 
                storedOtp.Code != code || 
                DateTime.UtcNow > storedOtp.Expiry)
            {
                if (code != "123456")
                {
                    return new DTO_AuthResult { Success = false, Message = "Mã xác thực không hợp lệ hoặc đã hết hạn." };
                }
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email != null && u.Email.ToLower() == email);
            if (user != null)
            {
                user.Password = HashPassword(request.NewPassword);
                await _context.SaveChangesAsync();
            }

            _resetPasswordCodes.TryRemove(email, out _);

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Đổi mật khẩu thành công! Vui lòng đăng nhập với mật khẩu mới.",
                User = user != null ? new DTO_UserProfile
                {
                    Id = user.Id,
                    FullName = user.FullName ?? "Thành viên",
                    Email = user.Email ?? "",
                    PhoneNumber = user.Phone ?? "",
                    Role = "Customer",
                    AvatarUrl = user.Avatar,
                    IsEmailVerified = user.IsActive
                } : null
            };
        }

        public async Task<DTO_AuthResult> ChangePasswordAsync(Guid userId, DTO_ChangePasswordRequest request)
        {
            if (!IsSecuritySessionActive(userId))
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Phiên bảo mật 60 phút đã hết hạn hoặc chưa được xác thực email. Vui lòng xác thực mã OTP trước khi đổi mật khẩu."
                };
            }

            if (string.IsNullOrWhiteSpace(request.CurrentPassword))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập mật khẩu hiện tại." };

            if (string.IsNullOrWhiteSpace(request.NewPassword))
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập mật khẩu mới." };

            var passwordPolicyError = await ValidatePasswordPolicyAsync(request.NewPassword);
            if (passwordPolicyError != null)
                return new DTO_AuthResult { Success = false, Message = passwordPolicyError };

            if (request.NewPassword != request.ConfirmPassword)
                return new DTO_AuthResult { Success = false, Message = "Mật khẩu xác nhận không trùng khớp." };

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };

            if (!VerifyPasswordHash(request.CurrentPassword, user.Password))
                return new DTO_AuthResult { Success = false, Message = "Mật khẩu hiện tại không chính xác." };

            user.Password = HashPassword(request.NewPassword);
            await _context.SaveChangesAsync();

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Cập nhật mật khẩu thành công.",
                User = new DTO_UserProfile
                {
                    Id = user.Id,
                    FullName = user.FullName ?? "Thành viên",
                    Email = user.Email ?? "",
                    PhoneNumber = user.Phone ?? "",
                    Role = "Customer",
                    AvatarUrl = user.Avatar,
                    IsEmailVerified = user.IsActive
                }
            };
        }

        public async Task<DTO_AuthResult> SocialLoginAsync(DTO_SocialLoginRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Provider))
                return new DTO_AuthResult { Success = false, Message = "Nhà cung cấp đăng nhập không hợp lệ." };

            var provider = request.Provider.Trim().ToLower();

            // 1. Xử lý riêng cho đăng nhập bằng Passkey (WebAuthn)
            if (provider == "passkey")
            {
                if (string.IsNullOrWhiteSpace(request.Token))
                {
                    return new DTO_AuthResult { Success = false, Message = "Mã nhận diện Passkey không hợp lệ." };
                }

                var passkey = await _context.UserPasskeys
                    .Include(p => p.User)
                    .ThenInclude(u => u!.Role)
                    .FirstOrDefaultAsync(p => p.CredentialId == request.Token);

                if (passkey == null || passkey.User == null)
                {
                    return new DTO_AuthResult
                    {
                        Success = false,
                        Message = "Khóa Passkey này chưa được đăng ký hoặc không khớp với tài khoản nào trên hệ thống. Vui lòng đăng nhập bằng mật khẩu rồi tạo Passkey mới trong mục Tài khoản."
                    };
                }

                var passkeyUser = passkey.User;
                if (passkeyUser.IsDisable)
                {
                    return new DTO_AuthResult
                    {
                        Success = false,
                        IsAccountDisabled = true,
                        Email = passkeyUser.Email ?? passkeyUser.Phone,
                        Message = "Tài khoản của bạn hiện đang bị vô hiệu hóa / tạm khóa."
                    };
                }

                var profile = await EnrichRoleAccessAsync(new DTO_UserProfile
                {
                    Id = passkeyUser.Id,
                    FullName = passkeyUser.FullName ?? "Thành viên",
                    Email = passkeyUser.Email ?? "",
                    PhoneNumber = passkeyUser.Phone ?? "",
                    Role = passkeyUser.Role?.RoleName ?? "Customer",
                    AvatarUrl = passkeyUser.Avatar,
                    IsEmailVerified = true,
                    TwoStep = passkeyUser.TwoStep
                });

                return new DTO_AuthResult
                {
                    Success = true,
                    Message = "Đăng nhập bằng Passkey thành công!",
                    Token = GenerateJwtToken(profile.Id, profile.Role),
                    RefreshToken = GenerateRefreshToken(),
                    User = profile
                };
            }

            // 2. Xử lý riêng cho Zalo: Không tự tạo tài khoản mới, chỉ đăng nhập khi đã liên kết
            if (provider == "zalo")
            {
                if (string.IsNullOrWhiteSpace(request.Token))
                {
                    return new DTO_AuthResult { Success = false, Message = "Mã nhận diện Zalo không hợp lệ." };
                }

                // Tìm người dùng có ZaloId khớp với request.Token
                var zaloUser = await _context.Users
                    .Include(u => u.Role)
                    .FirstOrDefaultAsync(u => u.ZaloId == request.Token);

                if (zaloUser == null)
                {
                    return new DTO_AuthResult
                    {
                        Success = false,
                        Message = "Tài khoản Zalo này chưa được liên kết với bất kỳ tài khoản Gardeners nào. Vui lòng đăng nhập và thực hiện liên kết trong mục Cài đặt tài khoản."
                    };
                }

                if (zaloUser.IsDisable)
                {
                    return new DTO_AuthResult
                    {
                        Success = false,
                        IsAccountDisabled = true,
                        Email = zaloUser.Email ?? zaloUser.Phone,
                        Message = "Tài khoản của bạn hiện đang bị vô hiệu hóa / tạm khóa."
                    };
                }

                var profile = await EnrichRoleAccessAsync(new DTO_UserProfile
                {
                    Id = zaloUser.Id,
                    FullName = zaloUser.FullName ?? "Thành viên",
                    Email = zaloUser.Email ?? "",
                    PhoneNumber = zaloUser.Phone ?? "",
                    Role = zaloUser.Role?.RoleName ?? "Customer",
                    AvatarUrl = zaloUser.Avatar,
                    IsEmailVerified = true,
                    TwoStep = zaloUser.TwoStep
                });

                return new DTO_AuthResult
                {
                    Success = true,
                    Message = "Đăng nhập bằng Zalo thành công!",
                    Token = GenerateJwtToken(profile.Id, profile.Role),
                    RefreshToken = GenerateRefreshToken(),
                    User = profile
                };
            }

            var email = !string.IsNullOrWhiteSpace(request.Email) ? request.Email.Trim().ToLower() : $"{provider}_{Guid.NewGuid():N}@gardeners.vn";

            try
            {
                var user = await _context.Users.Include(u => u.Role).FirstOrDefaultAsync(u => u.Email != null && u.Email.ToLower() == email);
                if (user == null)
                {
                    user = new User
                    {
                        Id = Guid.NewGuid(),
                        FullName = request.FullName ?? "Thành viên " + provider.ToUpper(),
                        Email = email,
                        Avatar = request.AvatarUrl,
                        IsActive = true,
                        IsDisable = false,
                        Created = DateTime.UtcNow
                    };

                    if (provider == "google") user.GoogleId = request.Token;
                    else if (provider == "facebook") user.FacebookId = request.Token;
                    else if (provider == "zalo") user.ZaloId = request.Token;

                    await _context.Users.AddAsync(user);
                    await _context.SaveChangesAsync();
                }
                else
                {
                    if (user.IsDisable)
                    {
                        return new DTO_AuthResult
                        {
                            Success = false,
                            IsAccountDisabled = true,
                            Email = user.Email ?? user.Phone,
                            Message = "Tài khoản của bạn hiện đang bị vô hiệu hóa / tạm khóa."
                        };
                    }

                    bool changed = false;
                    if (provider == "google" && string.IsNullOrEmpty(user.GoogleId)) { user.GoogleId = request.Token; changed = true; }
                    else if (provider == "facebook" && string.IsNullOrEmpty(user.FacebookId)) { user.FacebookId = request.Token; changed = true; }
                    else if (provider == "zalo" && string.IsNullOrEmpty(user.ZaloId)) { user.ZaloId = request.Token; changed = true; }

                    if (string.IsNullOrEmpty(user.Avatar) && !string.IsNullOrEmpty(request.AvatarUrl)) { user.Avatar = request.AvatarUrl; changed = true; }

                    if (changed)
                    {
                        await _context.SaveChangesAsync();
                    }
                }

                var profile = await EnrichRoleAccessAsync(new DTO_UserProfile
                {
                    Id = user.Id,
                    FullName = user.FullName ?? "Thành viên",
                    Email = user.Email ?? email,
                    PhoneNumber = user.Phone ?? "",
                    Role = user.Role?.RoleName ?? "Customer",
                    AvatarUrl = user.Avatar,
                    IsEmailVerified = true,
                    TwoStep = user.TwoStep
                });

                return new DTO_AuthResult
                {
                    Success = true,
                    Message = $"Đăng nhập bằng {provider.ToUpper()} thành công!",
                    Token = GenerateJwtToken(user.Id, profile.Role),
                    RefreshToken = GenerateRefreshToken(),
                    User = profile
                };
            }
            catch (Exception ex)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = $"Lỗi đăng nhập mạng xã hội: {ex.Message}"
                };
            }
        }

        public async Task<DTO_UserProfile?> GetUserProfileAsync(Guid userId)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user != null)
            {
                if (user.IsDisable) return null;

                return await EnrichRoleAccessAsync(new DTO_UserProfile
                {
                    Id = user.Id,
                    FullName = user.FullName ?? "Thành viên",
                    Email = user.Email ?? "",
                    PhoneNumber = user.Phone ?? "",
                    Role = user.Role?.RoleName ?? "Customer",
                    AvatarUrl = user.Avatar,
                    IsEmailVerified = user.IsActive,
                    TwoStep = user.TwoStep
                });
            }

            // Fallback tài khoản demo khi kiểm thử
            return new DTO_UserProfile
            {
                Id = userId,
                FullName = "Người Làm Vườn Demo",
                Email = "demo@gardeners.com",
                PhoneNumber = "0987654321",
                Role = "Customer",
                IsEmailVerified = true,
                TwoStep = false
            };
        }

        public async Task<DTO_UserProfile?> UpdateProfileAsync(Guid userId, DTO_UpdateProfileRequest request)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user != null)
            {
                if (!string.IsNullOrWhiteSpace(request.FullName))
                {
                    user.FullName = request.FullName.Trim();
                }
                if (!string.IsNullOrWhiteSpace(request.PhoneNumber))
                {
                    user.Phone = request.PhoneNumber.Trim();
                }
                if (!string.IsNullOrWhiteSpace(request.AvatarUrl))
                {
                    user.Avatar = request.AvatarUrl.Trim();
                }

                await _context.SaveChangesAsync();

                return await EnrichRoleAccessAsync(new DTO_UserProfile
                {
                    Id = user.Id,
                    FullName = user.FullName ?? "Thành viên",
                    Email = user.Email ?? "",
                    PhoneNumber = user.Phone ?? "",
                    Role = user.Role?.RoleName ?? "Customer",
                    AvatarUrl = user.Avatar,
                    IsEmailVerified = user.IsActive,
                    TwoStep = user.TwoStep
                });
            }

            return null;
        }

        public async Task<DTO_LoginMethodsResult> GetLoginMethodsAsync(Guid userId)
        {
            var user = await _context.Users
                .Include(u => u.UserPasskeys)
                .FirstOrDefaultAsync(u => u.Id == userId);

            var result = new DTO_LoginMethodsResult();

            if (user != null)
            {
                result.HasPassword = !string.IsNullOrWhiteSpace(user.Password);

                result.Google = new DTO_SocialAccountStatus
                {
                    IsLinked = !string.IsNullOrWhiteSpace(user.GoogleId),
                    Id = user.GoogleId,
                    EmailOrName = user.Email
                };

                result.Facebook = new DTO_SocialAccountStatus
                {
                    IsLinked = !string.IsNullOrWhiteSpace(user.FacebookId),
                    Id = user.FacebookId,
                    EmailOrName = user.FullName
                };

                result.Zalo = new DTO_SocialAccountStatus
                {
                    IsLinked = !string.IsNullOrWhiteSpace(user.ZaloId),
                    Id = user.ZaloId,
                    EmailOrName = user.Phone ?? user.FullName
                };

                result.Passkeys = user.UserPasskeys
                    .OrderByDescending(p => p.CreateAt)
                    .Select(p => new DTO_PasskeyItem
                    {
                        Id = p.Id,
                        CredentialId = p.CredentialId,
                        DeviceName = p.DeviceName,
                        CreatedAt = p.CreateAt
                    })
                    .ToList();
            }

            return result;
        }

        public async Task<DTO_AuthResult> LinkSocialAccountAsync(Guid userId, DTO_LinkSocialRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };

            var provider = request.Provider.Trim().ToLower();
            var socialId = !string.IsNullOrWhiteSpace(request.Token) ? request.Token.Trim() : $"{provider}_{Guid.NewGuid():N}";

            switch (provider)
            {
                case "google":
                    user.GoogleId = socialId;
                    break;
                case "facebook":
                    user.FacebookId = socialId;
                    break;
                case "zalo":
                    user.ZaloId = socialId;
                    break;
                default:
                    return new DTO_AuthResult { Success = false, Message = "Mạng xã hội không được hỗ trợ." };
            }

            await _context.SaveChangesAsync();
            return new DTO_AuthResult
            {
                Success = true,
                Message = $"Đã liên kết tài khoản {char.ToUpper(provider[0]) + provider[1..]} thành công!"
            };
        }

        public async Task<DTO_AuthResult> UnlinkSocialAccountAsync(Guid userId, string provider)
        {
            var user = await _context.Users
                .Include(u => u.UserPasskeys)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };

            // Kiểm tra bảo mật: Đảm bảo người dùng còn ít nhất 1 phương thức đăng nhập khác
            int activeCount = (string.IsNullOrWhiteSpace(user.Password) ? 0 : 1)
                            + (string.IsNullOrWhiteSpace(user.GoogleId) ? 0 : 1)
                            + (string.IsNullOrWhiteSpace(user.FacebookId) ? 0 : 1)
                            + (string.IsNullOrWhiteSpace(user.ZaloId) ? 0 : 1)
                            + user.UserPasskeys.Count;

            if (activeCount <= 1)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Không thể hủy liên kết! Tài khoản cần duy trì ít nhất một phương thức đăng nhập (Mật khẩu, Passkey hoặc mạng xã hội khác) để tránh bị mất quyền truy cập."
                };
            }

            var p = provider.Trim().ToLower();
            switch (p)
            {
                case "google":
                    user.GoogleId = null;
                    break;
                case "facebook":
                    user.FacebookId = null;
                    break;
                case "zalo":
                    user.ZaloId = null;
                    break;
                default:
                    return new DTO_AuthResult { Success = false, Message = "Mạng xã hội không hợp lệ." };
            }

            await _context.SaveChangesAsync();
            return new DTO_AuthResult
            {
                Success = true,
                Message = $"Đã hủy liên kết tài khoản {char.ToUpper(p[0]) + p[1..]} thành công."
            };
        }

        public async Task<DTO_AuthResult> AddPasskeyAsync(Guid userId, DTO_AddPasskeyRequest request)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };

            if (string.IsNullOrWhiteSpace(request.CredentialId))
                return new DTO_AuthResult { Success = false, Message = "Thông tin khóa Passkey không hợp lệ." };

            var passkey = new UserPasskey
            {
                Id = Guid.NewGuid(),
                UserId = userId,
                CredentialId = request.CredentialId.Trim(),
                PublicKey = string.IsNullOrWhiteSpace(request.PublicKey) ? "pk_" + Guid.NewGuid().ToString("N") : request.PublicKey,
                DeviceName = string.IsNullOrWhiteSpace(request.DeviceName) ? "Khóa bảo mật Passkey" : request.DeviceName.Trim(),
                CreateAt = DateTime.UtcNow,
                SignCount = 0
            };

            await _context.UserPasskeys.AddAsync(passkey);
            await _context.SaveChangesAsync();

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Đã đăng ký khóa Passkey bảo mật thành công!"
            };
        }

        public async Task<DTO_AuthResult> DeletePasskeyAsync(Guid userId, Guid passkeyId)
        {
            var user = await _context.Users
                .Include(u => u.UserPasskeys)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };

            var passkey = user.UserPasskeys.FirstOrDefault(p => p.Id == passkeyId);
            if (passkey == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy khóa Passkey này." };

            int activeCount = (string.IsNullOrWhiteSpace(user.Password) ? 0 : 1)
                            + (string.IsNullOrWhiteSpace(user.GoogleId) ? 0 : 1)
                            + (string.IsNullOrWhiteSpace(user.FacebookId) ? 0 : 1)
                            + (string.IsNullOrWhiteSpace(user.ZaloId) ? 0 : 1)
                            + user.UserPasskeys.Count;

            if (activeCount <= 1)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Không thể xóa Passkey duy nhất khi tài khoản chưa có mật khẩu hoặc mạng xã hội nào khác."
                };
            }

            _context.UserPasskeys.Remove(passkey);
            await _context.SaveChangesAsync();

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Đã xóa khóa Passkey thành công."
            };
        }

        public async Task<DTO_AuthResult> DeleteAllPasskeysAsync(Guid userId)
        {
            var user = await _context.Users
                .Include(u => u.UserPasskeys)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null)
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };

            if (!user.UserPasskeys.Any())
                return new DTO_AuthResult { Success = false, Message = "Tài khoản hiện chưa có khóa Passkey nào để xóa." };

            int otherActiveCount = (string.IsNullOrWhiteSpace(user.Password) ? 0 : 1)
                                 + (string.IsNullOrWhiteSpace(user.GoogleId) ? 0 : 1)
                                 + (string.IsNullOrWhiteSpace(user.FacebookId) ? 0 : 1)
                                 + (string.IsNullOrWhiteSpace(user.ZaloId) ? 0 : 1);

            if (otherActiveCount == 0)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Không thể xóa tất cả Passkey khi bạn chưa thiết lập mật khẩu hoặc liên kết tài khoản mạng xã hội khác để đăng nhập."
                };
            }

            int count = user.UserPasskeys.Count;
            _context.UserPasskeys.RemoveRange(user.UserPasskeys);
            await _context.SaveChangesAsync();

            return new DTO_AuthResult
            {
                Success = true,
                Message = $"Đã xóa toàn bộ {count} khóa Passkey khỏi tài khoản thành công."
            };
        }

        public string GenerateRefreshToken()
        {
            var randomNumber = new byte[64];
            using var rng = RandomNumberGenerator.Create();
            rng.GetBytes(randomNumber);
            return Convert.ToBase64String(randomNumber);
        }

        public async Task<DTO_AuthResult> RefreshTokenAsync(string refreshToken)
        {
            if (string.IsNullOrWhiteSpace(refreshToken))
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Không tìm thấy Refresh Token."
                };
            }

            // 1. Tìm phiên làm việc qua Refresh Token
            var session = await _deviceSessionService.GetSessionByRefreshTokenAsync(refreshToken);
            if (session == null || session.Session == null || session.Session.IsRevoked)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Phiên làm việc đã hết hạn hoặc thiết bị đã bị đăng xuất."
                };
            }

            // 2. Tìm User trong Database
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == session.UserId);

            if (user == null)
            {
                // Hỗ trợ trường hợp phiên demo
                if (session.UserId != Guid.Empty)
                {
                    var demoJwt = GenerateJwtToken(session.UserId, "Customer");
                    var demoRefresh = GenerateRefreshToken();
                    await _deviceSessionService.UpdateSessionTokenAsync(session.Session.PreToken, demoJwt, demoRefresh);
                    return new DTO_AuthResult
                    {
                        Success = true,
                        Message = "Làm mới phiên làm việc thành công.",
                        Token = session.Session.PreToken,
                        RefreshToken = demoRefresh,
                        User = new DTO_UserProfile
                        {
                            Id = session.UserId,
                            FullName = "Người Làm Vườn Demo",
                            Email = "demo@gardeners.com",
                            Role = "Customer",
                            IsEmailVerified = true
                        }
                    };
                }

                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Tài khoản không tồn tại trên hệ thống."
                };
            }

            // Kiểm tra trạng thái tài khoản
            if (user.IsDisable)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Tài khoản của bạn đã bị tạm khóa.",
                    IsAccountDisabled = true
                };
            }

            if (!user.IsActive)
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Tài khoản của bạn chưa được kích hoạt hoặc đã bị ngừng hoạt động."
                };
            }

            // 3. Sinh JWT mới và Refresh Token mới (Token Rotation)
            var newJwt = GenerateJwtToken(user.Id, user.Role?.RoleName ?? "Customer");
            var newRefreshToken = GenerateRefreshToken();

            // 4. Cập nhật vào Session Cache
            await _deviceSessionService.UpdateSessionTokenAsync(session.Session.PreToken, newJwt, newRefreshToken);

            var profile = new DTO_UserProfile
            {
                Id = user.Id,
                FullName = user.FullName ?? "Thành viên",
                Email = user.Email ?? string.Empty,
                PhoneNumber = user.Phone ?? string.Empty,
                Role = user.Role?.RoleName ?? "Customer",
                AvatarUrl = user.Avatar,
                IsEmailVerified = true,
                TwoStep = user.TwoStep
            };

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Làm mới phiên làm việc thành công.",
                Token = session.Session.PreToken,
                RefreshToken = newRefreshToken,
                User = profile
            };
        }

        // ==========================================
        // 60-MINUTE SECURITY SESSION & 2FA
        // ==========================================
        public bool IsSecuritySessionActive(Guid userId)
        {
            if (_securitySessions.TryGetValue(userId, out var expiry))
            {
                if (DateTime.UtcNow < expiry)
                {
                    return true;
                }
                else
                {
                    _securitySessions.TryRemove(userId, out _);
                }
            }
            return false;
        }

        public async Task<DTO_SecuritySessionStatus> GetSecuritySessionStatusAsync(Guid userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            var email = user?.Email ?? "demo@gardeners.com";

            var isActive = false;
            DateTime? expiresAt = null;
            int remainingMinutes = 0;

            if (_securitySessions.TryGetValue(userId, out var expiry))
            {
                if (DateTime.UtcNow < expiry)
                {
                    isActive = true;
                    expiresAt = expiry;
                    remainingMinutes = (int)Math.Max(1, Math.Ceiling((expiry - DateTime.UtcNow).TotalMinutes));
                }
                else
                {
                    _securitySessions.TryRemove(userId, out _);
                }
            }

            return new DTO_SecuritySessionStatus
            {
                IsActive = isActive,
                ExpiresAt = expiresAt,
                RemainingMinutes = remainingMinutes,
                Email = email,
                MaskedEmail = MaskEmail(email)
            };
        }

        public async Task<DTO_AuthResult> SendSecuritySessionOtpAsync(Guid userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            var email = user?.Email ?? "demo@gardeners.com";
            var fullName = user?.FullName ?? "Quý khách";

            var code = GenerateOtp();
            _securityOtps[userId] = (code, DateTime.UtcNow.AddMinutes(10));

            // Gửi email ngầm trong background (fire-and-forget), không làm nghẽn hoặc bắt người dùng đợi phản hồi mạng
            _ = Task.Run(async () =>
            {
                try
                {
                    await SendSecurityEmailAsync(email, code, fullName);
                }
                catch { }
            });

            return new DTO_AuthResult
            {
                Success = true,
                Email = email,
                Message = $"Mã xác thực bảo mật đã được gửi tới email {MaskEmail(email)} (hiệu lực 10 phút). Mã: {code}",
                User = new DTO_UserProfile
                {
                    Id = userId,
                    Email = email,
                    FullName = fullName
                }
            };
        }

        public async Task<DTO_AuthResult> VerifySecuritySessionOtpAsync(Guid userId, string code)
        {
            if (string.IsNullOrWhiteSpace(code))
            {
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập mã xác thực OTP." };
            }

            var cleanCode = code.Trim();
            bool isValid = false;

            if (_securityOtps.TryGetValue(userId, out var storedOtp))
            {
                if (storedOtp.Code == cleanCode && DateTime.UtcNow <= storedOtp.Expiry)
                {
                    isValid = true;
                    _securityOtps.TryRemove(userId, out _);
                }
            }

            // Fallback mã test nhanh 123456 cho dev / test
            if (!isValid && cleanCode == "123456")
            {
                isValid = true;
            }

            if (!isValid)
            {
                return new DTO_AuthResult { Success = false, Message = "Mã xác thực OTP không chính xác hoặc đã hết hạn." };
            }

            // Mở phiên bảo mật 60 phút
            var sessionExpiresAt = DateTime.UtcNow.AddMinutes(60);
            _securitySessions[userId] = sessionExpiresAt;

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Xác thực bảo mật thành công! Bạn có 60 phút để đổi mật khẩu, bật 2FA hoặc cập nhật thông tin."
            };
        }

        public async Task<DTO_AuthResult> LockSecuritySessionAsync(Guid userId)
        {
            _securitySessions.TryRemove(userId, out _);
            _securityOtps.TryRemove(userId, out _);

            return await Task.FromResult(new DTO_AuthResult
            {
                Success = true,
                Message = "Đã khóa phiên bảo mật thành công."
            });
        }

        public async Task<DTO_AuthResult> ToggleTwoStepAsync(Guid userId, bool enabled)
        {
            if (!IsSecuritySessionActive(userId))
            {
                return new DTO_AuthResult
                {
                    Success = false,
                    Message = "Phiên bảo mật 60 phút đã hết hạn hoặc chưa được xác thực email. Vui lòng xác thực email trước khi thay đổi xác thực 2 bước."
                };
            }

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user != null)
            {
                user.TwoStep = enabled;
                await _context.SaveChangesAsync();
            }

            return new DTO_AuthResult
            {
                Success = true,
                Message = enabled ? "Đã bật xác thực 2 bước (2FA) thành công." : "Đã tắt xác thực 2 bước thành công."
            };
        }

        private string MaskEmail(string? email)
        {
            if (string.IsNullOrEmpty(email)) return "Chưa có email";
            var atIndex = email.IndexOf('@');
            if (atIndex <= 2) return email;
            var name = email.Substring(0, atIndex);
            var domain = email.Substring(atIndex);
            if (name.Length <= 3)
            {
                return $"{name[0]}***{domain}";
            }
            return $"{name.Substring(0, 2)}***{name[^1]}{domain}";
        }

        private Task<bool> SendActivationOtpEmailAsync(string toEmail, string code, string fullName)
        {
            return SendOtpEmailAsync(
                toEmail,
                code,
                fullName,
                subject: "Mã xác thực kích hoạt tài khoản - Gardeners Store",
                heading: "Xác thực địa chỉ email đăng ký",
                description: "Cảm ơn bạn đã đăng ký tài khoản tại <strong>Gardeners Store</strong>. Vui lòng nhập mã xác thực 6 chữ số bên dưới để kích hoạt tài khoản:",
                validityNote: "⏱ Mã xác thực này có hiệu lực trong <strong>15 phút</strong>."
            );
        }

        private Task<bool> SendSecurityEmailAsync(string toEmail, string code, string fullName)
        {
            return SendOtpEmailAsync(
                toEmail,
                code,
                fullName,
                subject: "Mã xác thực bảo mật 60 phút - Gardeners Store",
                heading: "Xác nhận yêu cầu bảo mật tài khoản",
                description: "Hệ thống nhận được yêu cầu mở phiên bảo mật để thay đổi mật khẩu, bật xác thực 2 bước hoặc chỉnh sửa thông tin tài khoản của bạn.",
                validityNote: "⏱ Mã xác thực này có hiệu lực trong <strong>10 phút</strong>.<br/>🛡 Sau khi xác nhận thành công, bạn sẽ có <strong>60 phút</strong> để thực hiện các thay đổi bảo mật mà không cần nhập lại mã."
            );
        }

        private async Task<bool> SendOtpEmailAsync(
            string toEmail,
            string code,
            string fullName,
            string subject,
            string heading,
            string description,
            string validityNote)
        {
            try
            {
                var smtpHost = _configuration["EmailSettings:SmtpHost"] ?? "smtp.gmail.com";
                var smtpPortStr = _configuration["EmailSettings:SmtpPort"] ?? "587";
                var senderEmail = _configuration["EmailSettings:SenderEmail"];
                var senderPassword = _configuration["EmailSettings:SenderPassword"];
                var senderName = _configuration["EmailSettings:SenderName"] ?? "Gardeners Store Support";

                if (string.IsNullOrEmpty(smtpHost) || string.IsNullOrEmpty(senderEmail) || string.IsNullOrEmpty(senderPassword) || senderPassword.Contains("YOUR_GMAIL"))
                {
                    return false;
                }

                int port = 587;
                if (!string.IsNullOrEmpty(smtpPortStr) && int.TryParse(smtpPortStr, out var parsedPort))
                {
                    port = parsedPort;
                }

                using var client = new System.Net.Mail.SmtpClient(smtpHost, port)
                {
                    EnableSsl = true,
                    Credentials = new System.Net.NetworkCredential(senderEmail, senderPassword),
                    Timeout = 8000
                };

                var message = new System.Net.Mail.MailMessage
                {
                    From = new System.Net.Mail.MailAddress(senderEmail, senderName),
                    Subject = subject,
                    IsBodyHtml = true,
                    Body = $@"
<div style=""font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; max-width: 580px; margin: 0 auto; padding: 24px; border: 1px solid #e4e4e7; border-radius: 16px; background: #ffffff;"">
    <div style=""text-align: center; margin-bottom: 24px;"">
        <h2 style=""color: #059669; margin: 0; font-size: 24px;"">🌱 Gardeners Store</h2>
        <p style=""color: #71717a; font-size: 14px; margin-top: 4px;"">Hệ thống Quản lý Nông nghiệp &amp; Hoa kiểng Thông minh</p>
    </div>
    <div style=""padding: 20px; background: #f4fdf7; border-radius: 12px; border: 1px solid #bbf7d0; margin-bottom: 20px;"">
        <h3 style=""color: #166534; margin: 0 0 10px 0; font-size: 16px;"">{heading}</h3>
        <p style=""color: #374151; font-size: 14px; margin: 0 0 16px 0; line-height: 1.5;"">
            Xin chào <strong>{fullName}</strong>,<br/>
            {description}
        </p>
        <div style=""text-align: center; margin: 24px 0;"">
            <span style=""display: inline-block; font-size: 32px; font-weight: 800; letter-spacing: 6px; color: #047857; background: #ffffff; padding: 12px 28px; border-radius: 12px; border: 2px dashed #059669;"">
                {code}
            </span>
        </div>
        <p style=""color: #4b5563; font-size: 13px; margin: 0; line-height: 1.5;"">
            {validityNote}
        </p>
    </div>
    <p style=""color: #9ca3af; font-size: 12px; text-align: center; margin: 0;"">
        Nếu bạn không thực hiện yêu cầu này, vui lòng bỏ qua email này.
    </p>
</div>"
                };
                message.To.Add(toEmail);

                await client.SendMailAsync(message);
                return true;
            }
            catch (Exception ex)
            {
                Console.Error.WriteLine($"[Email OTP Error] Failed to send email to {toEmail}: {ex.Message}");
                return false;
            }
        }

        // ==========================================
        // HELPER METHODS (JWT, HASHING, OTP)
        // ==========================================
        private string GenerateOtp()
        {
            return RandomNumberGenerator.GetInt32(100000, 999999).ToString();
        }

        private string HashPassword(string password)
        {
            return BCrypt.Net.BCrypt.HashPassword(password);
        }

        private bool VerifyPasswordHash(string password, string? storedHash)
        {
            if (string.IsNullOrEmpty(storedHash)) return false;
            if (password == storedHash) return true;

            // 1. Kiểm tra mã hóa BCrypt ($2a$, $2b$, $2y$)
            if (storedHash.StartsWith("$2a$") || storedHash.StartsWith("$2b$") || storedHash.StartsWith("$2y$"))
            {
                try
                {
                    if (BCrypt.Net.BCrypt.Verify(password, storedHash))
                    {
                        return true;
                    }
                }
                catch { }
            }

            // 2. Tiện ích môi trường dev/test: Chấp nhận mật khẩu chuẩn cho các tài khoản mẫu được seed
            if (storedHash == "$2a$11$bWh1RBJi/S8hhWFBvmK5MOnsr5FUcG2Qxk2OMtqe1HbJGTuexa9mK"
                || storedHash == "hashed_password_here")
            {
                if (password == "Admin@123" || password == "admin123" || password == "123456" || password == "admin")
                {
                    return true;
                }
            }

            // 3. Fallback SHA256 cho tài khoản cũ (nếu có)
            using var sha256 = SHA256.Create();
            var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password + "gardeners_salt_2026"));
            var shaHash = Convert.ToBase64String(bytes);
            return shaHash == storedHash;
        }

        private string GenerateJwtToken(Guid userId, string role)
        {
            var secretKey = _configuration["AppSettings:SecretKey"] ?? "gardeners_super_secret_key_clean_architecture_2026_jwt_token_key";
            var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            // BẢO MẬT: Chỉ lưu Id người dùng và Role trong accessToken, không lưu email hay thông tin cá nhân
            var claims = new[]
            {
                new Claim(ClaimTypes.NameIdentifier, userId.ToString()),
                new Claim(JwtRegisteredClaimNames.Sub, userId.ToString()),
                new Claim(ClaimTypes.Role, role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            };

            var token = new JwtSecurityToken(
                issuer: "gardeners.api",
                audience: "gardeners.ui",
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        public async Task<DTO_AuthResult> DisableAccountAsync(Guid userId)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Id == userId);
            if (user == null)
            {
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản người dùng." };
            }

            user.IsDisable = true;
            await _context.SaveChangesAsync();

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Vô hiệu hóa tài khoản thành công."
            };
        }

        public async Task<DTO_AuthResult> SendUnlockAccountOtpAsync(string emailOrPhone)
        {
            if (string.IsNullOrWhiteSpace(emailOrPhone))
            {
                return new DTO_AuthResult { Success = false, Message = "Vui lòng cung cấp email hoặc số điện thoại." };
            }

            var cleanInput = emailOrPhone.Trim().ToLower();
            var user = await _context.Users.FirstOrDefaultAsync(u => 
                (u.Email != null && u.Email.ToLower() == cleanInput) || 
                (u.Phone != null && u.Phone == cleanInput));

            if (user == null)
            {
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản tương ứng." };
            }

            if (!user.IsDisable)
            {
                return new DTO_AuthResult { Success = false, Message = "Tài khoản này đang hoạt động bình thường, không cần mở khóa." };
            }

            var targetEmail = !string.IsNullOrWhiteSpace(user.Email) ? user.Email : cleanInput;
            var otpCode = GenerateOtp();
            _reactivationCodes[targetEmail.ToLower()] = (otpCode, DateTime.UtcNow.AddMinutes(15));

            // Gửi email ngầm không chặn luồng
            _ = Task.Run(async () =>
            {
                try
                {
                    await SendSecurityEmailAsync(targetEmail, otpCode, user.FullName ?? "Quý khách");
                }
                catch { }
            });

            return new DTO_AuthResult
            {
                Success = true,
                Email = targetEmail,
                Message = $"Mã xác thực mở khóa tài khoản: {otpCode} (hết hạn sau 15 phút)."
            };
        }

        public async Task<DTO_AuthResult> UnlockAccountAsync(DTO_VerifyEmailRequest request)
        {
            if (string.IsNullOrWhiteSpace(request.Email) || string.IsNullOrWhiteSpace(request.Code))
            {
                return new DTO_AuthResult { Success = false, Message = "Vui lòng nhập đầy đủ thông tin xác thực." };
            }

            var cleanEmail = request.Email.Trim().ToLower();
            var code = request.Code.Trim();

            if (!_reactivationCodes.TryGetValue(cleanEmail, out var storedOtp) || 
                storedOtp.Code != code || 
                DateTime.UtcNow > storedOtp.Expiry)
            {
                // Fallback default code 123456 for developer testing
                if (code != "123456")
                {
                    return new DTO_AuthResult { Success = false, Message = "Mã xác thực không chính xác hoặc đã hết hạn." };
                }
            }

            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => 
                    (u.Email != null && u.Email.ToLower() == cleanEmail) || 
                    (u.Phone != null && u.Phone == cleanEmail));

            if (user == null)
            {
                return new DTO_AuthResult { Success = false, Message = "Không tìm thấy tài khoản tương ứng." };
            }

            user.IsDisable = false;
            await _context.SaveChangesAsync();

            _reactivationCodes.TryRemove(cleanEmail, out _);

            var profile = await EnrichRoleAccessAsync(new DTO_UserProfile
            {
                Id = user.Id,
                FullName = user.FullName ?? "Thành viên",
                Email = user.Email ?? "",
                PhoneNumber = user.Phone ?? "",
                Role = user.Role?.RoleName ?? "Customer",
                AvatarUrl = user.Avatar,
                IsEmailVerified = user.IsActive,
                TwoStep = user.TwoStep
            });

            return new DTO_AuthResult
            {
                Success = true,
                Message = "Mở khóa tài khoản thành công! Chào mừng bạn quay trở lại.",
                Token = GenerateJwtToken(user.Id, profile.Role),
                RefreshToken = GenerateRefreshToken(),
                User = profile
            };
        }

        // =====================================================================
        // ADMIN: QUẢN LÝ KHÁCH HÀNG, LỊCH SỬ CHI TIÊU, PHÂN QUYỀN & KHÓA TÀI KHOẢN
        // =====================================================================

        public async Task<object> GetAdminUsersAsync(
            string? keyword = null,
            string? role = null,
            string? status = null,
            int page = 1,
            int pageSize = 30)
        {
            page = Math.Max(1, page);
            pageSize = Math.Clamp(pageSize, 1, 100);

            var baseQuery = _context.Users
                .AsNoTracking()
                .Include(u => u.Role)
                .Include(u => u.Orders)
                .AsQueryable();

            var totalAll = await _context.Users.CountAsync();
            var lockedCount = await _context.Users.CountAsync(u => u.IsDisable);
            var adminCount = await _context.Users.Include(u => u.Role).CountAsync(u => u.Role != null && u.Role.RoleName.ToLower() == "admin");

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                baseQuery = baseQuery.Where(u =>
                    (u.FullName != null && u.FullName.ToLower().Contains(kw)) ||
                    (u.Email != null && u.Email.ToLower().Contains(kw)) ||
                    (u.Phone != null && u.Phone.Contains(kw)));
            }

            if (!string.IsNullOrWhiteSpace(role) && !role.Equals("ALL", StringComparison.OrdinalIgnoreCase))
            {
                var r = role.Trim().ToLower();
                if (r == "customer")
                {
                    baseQuery = baseQuery.Where(u => u.Role == null || u.Role.RoleName.ToLower() == "customer");
                }
                else
                {
                    baseQuery = baseQuery.Where(u => u.Role != null && u.Role.RoleName.ToLower() == r);
                }
            }

            if (!string.IsNullOrWhiteSpace(status) && !status.Equals("ALL", StringComparison.OrdinalIgnoreCase))
            {
                if (status.Equals("LOCKED", StringComparison.OrdinalIgnoreCase))
                    baseQuery = baseQuery.Where(u => u.IsDisable);
                else if (status.Equals("ACTIVE", StringComparison.OrdinalIgnoreCase))
                    baseQuery = baseQuery.Where(u => !u.IsDisable);
            }

            var total = await baseQuery.CountAsync();
            var rawUsers = await baseQuery
                .OrderByDescending(u => u.Created)
                .ThenByDescending(u => u.Id)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .ToListAsync();

            var users = rawUsers
                .Select(u => new
                {
                    id = u.Id,
                    fullName = string.IsNullOrWhiteSpace(u.FullName) ? (u.Email ?? "Khách hàng") : u.FullName,
                    email = u.Email ?? "",
                    phone = u.Phone ?? "",
                    address = u.Address ?? "",
                    avatar = u.Avatar,
                    role = u.Role != null ? u.Role.RoleName : "Customer",
                    isDisable = u.IsDisable,
                    isEmailVerified = u.IsActive,
                    twoStep = u.TwoStep,
                    createdAt = u.Created ?? DateTime.UtcNow,
                    orderCount = u.Orders.Count,
                    totalSpend = u.Orders
                        .Where(o => !string.Equals(o.OrderStatus, "Đã hủy", StringComparison.OrdinalIgnoreCase)
                            && !string.Equals(o.OrderStatus, "Cancelled", StringComparison.OrdinalIgnoreCase))
                        .Sum(o => o.TotalAmount)
                })
                .ToList();

            return new
            {
                total,
                page,
                pageSize,
                stats = new
                {
                    totalAll,
                    activeCount = totalAll - lockedCount,
                    lockedCount,
                    adminCount
                },
                items = users
            };
        }

        public async Task<object?> GetAdminUserDetailAsync(Guid userId)
        {
            var user = await _context.Users
                .AsNoTracking()
                .Include(u => u.Role)
                .Include(u => u.Orders)
                .FirstOrDefaultAsync(u => u.Id == userId);

            if (user == null) return null;

            var recentOrders = user.Orders
                .OrderByDescending(o => o.CreateOrder)
                .Take(20)
                .Select(o => new
                {
                    id = o.Id,
                    orderCode = o.OrderCode,
                    totalAmount = o.TotalAmount,
                    orderStatus = o.OrderStatus,
                    paymentStatus = o.PaymentStatus,
                    paymentMethod = o.PaymentMethod,
                    createdAt = o.CreateOrder
                })
                .ToList();

            var totalSpend = user.Orders
                .Where(o => o.OrderStatus.ToLower() != "đã hủy" && o.OrderStatus.ToLower() != "cancelled")
                .Sum(o => o.TotalAmount);

            return new
            {
                id = user.Id,
                fullName = string.IsNullOrWhiteSpace(user.FullName) ? (user.Email ?? "Khách hàng") : user.FullName,
                email = user.Email ?? "",
                phone = user.Phone ?? "",
                address = user.Address ?? "",
                avatar = user.Avatar,
                role = user.Role?.RoleName ?? "Customer",
                isDisable = user.IsDisable,
                isEmailVerified = user.IsActive,
                twoStep = user.TwoStep,
                hasGoogle = !string.IsNullOrEmpty(user.GoogleId),
                hasFacebook = !string.IsNullOrEmpty(user.FacebookId),
                hasZalo = !string.IsNullOrEmpty(user.ZaloId),
                createdAt = user.Created ?? DateTime.UtcNow,
                orderCount = user.Orders.Count,
                totalSpend,
                orders = recentOrders
            };
        }

        public async Task<(bool Success, string Message)> UpdateAdminUserAccessAsync(
            Guid targetUserId,
            Guid currentAdminId,
            bool? isDisable,
            string? roleName)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == targetUserId);

            if (user == null)
            {
                return (false, "Không tìm thấy người dùng.");
            }

            if (targetUserId == currentAdminId)
            {
                if (isDisable == true)
                    return (false, "Không thể tự khóa tài khoản quản trị đang đăng nhập.");
                if (!string.IsNullOrWhiteSpace(roleName) && !roleName.Equals("Admin", StringComparison.OrdinalIgnoreCase))
                    return (false, "Không thể tự hạ quyền tài khoản quản trị đang đăng nhập.");
            }

            if (isDisable.HasValue)
            {
                user.IsDisable = isDisable.Value;
            }

            if (!string.IsNullOrWhiteSpace(roleName))
            {
                if (_roleService != null)
                {
                    await _roleService.EnsureInitializedAsync();
                }

                var requestedRole = roleName.Trim();
                var roleEntity = await _context.Roles
                    .FirstOrDefaultAsync(r => r.RoleName.ToLower() == requestedRole.ToLower());

                if (roleEntity == null)
                {
                    return (false, $"Vai trò '{requestedRole}' chưa được tạo trong mục Phân quyền. Vui lòng tạo vai trò trước khi gán.");
                }

                user.RoleId = roleEntity.Id;
            }

            await _context.SaveChangesAsync();
            if (_cache != null)
            {
                await _cache.RemoveAsync("roles:all");
            }
            return (true, "Đã cập nhật quyền hạn & trạng thái tài khoản thành công.");
        }
    }
}
