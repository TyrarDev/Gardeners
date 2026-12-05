using System;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_LoginRequest
    {
        public string UsernameOrEmail { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class DTO_RegisterRequest
    {
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
        public string ConfirmPassword { get; set; } = string.Empty;
    }

    public class DTO_VerifyEmailRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
    }

    public class DTO_ResendCodeRequest
    {
        public string Email { get; set; } = string.Empty;
    }

    public class DTO_ForgotPasswordRequest
    {
        public string Email { get; set; } = string.Empty;
    }

    public class DTO_ResetPasswordRequest
    {
        public string Email { get; set; } = string.Empty;
        public string Code { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
        public string ConfirmPassword { get; set; } = string.Empty;
        public bool RevokeOtherDevices { get; set; } = true;
    }

    public class DTO_ChangePasswordRequest
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
        public string ConfirmPassword { get; set; } = string.Empty;
        public bool RevokeOtherDevices { get; set; } = true;
    }

    public class DTO_SocialLoginRequest
    {
        public string Provider { get; set; } = string.Empty; // google, facebook, zalo, passkey
        public string Token { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? FullName { get; set; }
        public string? AvatarUrl { get; set; }
    }

    public class DTO_UserProfile
    {
        public Guid Id { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PhoneNumber { get; set; } = string.Empty;
        public string Role { get; set; } = "Customer";
        public string RoleDisplayName { get; set; } = "Khách hàng";
        public bool CanAccessAdmin { get; set; }
        public List<string> Permissions { get; set; } = new();
        public string? AvatarUrl { get; set; }
        public bool IsEmailVerified { get; set; }
        public bool TwoStep { get; set; }
    }

    public class DTO_RefreshTokenRequest
    {
        public string? RefreshToken { get; set; }
    }

    public class DTO_AuthResult
    {
        public bool Success { get; set; }
        public string Message { get; set; } = string.Empty;
        public string? Token { get; set; }
        public string? RefreshToken { get; set; }
        public bool RequiresActivation { get; set; }
        public bool IsAccountDisabled { get; set; }
        public string? Email { get; set; }
        public DTO_UserProfile? User { get; set; }
    }

    public class DTO_UpdateProfileRequest
    {
        public string? FullName { get; set; }
        public string? PhoneNumber { get; set; }
        public string? AvatarUrl { get; set; }
    }

    public class DTO_SocialAccountStatus
    {
        public bool IsLinked { get; set; }
        public string? Id { get; set; }
        public string? EmailOrName { get; set; }
    }

    public class DTO_PasskeyItem
    {
        public Guid Id { get; set; }
        public string CredentialId { get; set; } = string.Empty;
        public string DeviceName { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class DTO_LoginMethodsResult
    {
        public bool HasPassword { get; set; }
        public DTO_SocialAccountStatus Google { get; set; } = new();
        public DTO_SocialAccountStatus Facebook { get; set; } = new();
        public DTO_SocialAccountStatus Zalo { get; set; } = new();
        public List<DTO_PasskeyItem> Passkeys { get; set; } = new();
    }

    public class DTO_LinkSocialRequest
    {
        public string Provider { get; set; } = string.Empty; // google, facebook, zalo
        public string Token { get; set; } = string.Empty;
        public string? Email { get; set; }
        public string? Name { get; set; }
    }

    public class DTO_AddPasskeyRequest
    {
        public string CredentialId { get; set; } = string.Empty;
        public string PublicKey { get; set; } = string.Empty;
        public string DeviceName { get; set; } = string.Empty;
    }

    public class DTO_SecuritySessionStatus
    {
        public bool IsActive { get; set; }
        public DateTime? ExpiresAt { get; set; }
        public int RemainingMinutes { get; set; }
        public string Email { get; set; } = string.Empty;
        public string MaskedEmail { get; set; } = string.Empty;
        public string? DemoCode { get; set; }
    }

    public class DTO_VerifySecuritySessionRequest
    {
        public string Code { get; set; } = string.Empty;
    }

    public class DTO_ToggleTwoStepRequest
    {
        public bool Enabled { get; set; }
    }
}
