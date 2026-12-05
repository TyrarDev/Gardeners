using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Auth
    {
        Task<DTO_AuthResult> LoginAsync(DTO_LoginRequest request);
        Task<DTO_AuthResult> RegisterAsync(DTO_RegisterRequest request);
        Task<DTO_AuthResult> VerifyEmailAsync(DTO_VerifyEmailRequest request);
        Task<DTO_AuthResult> ResendCodeAsync(DTO_ResendCodeRequest request);
        Task<DTO_AuthResult> ForgotPasswordAsync(DTO_ForgotPasswordRequest request);
        Task<DTO_AuthResult> ResetPasswordAsync(DTO_ResetPasswordRequest request);
        Task<DTO_AuthResult> ChangePasswordAsync(System.Guid userId, DTO_ChangePasswordRequest request);
        Task<DTO_AuthResult> SocialLoginAsync(DTO_SocialLoginRequest request);
        Task<DTO_UserProfile?> GetUserProfileAsync(System.Guid userId);
        Task<DTO_UserProfile?> UpdateProfileAsync(System.Guid userId, DTO_UpdateProfileRequest request);
        Task<DTO_LoginMethodsResult> GetLoginMethodsAsync(System.Guid userId);
        Task<DTO_AuthResult> LinkSocialAccountAsync(System.Guid userId, DTO_LinkSocialRequest request);
        Task<DTO_AuthResult> UnlinkSocialAccountAsync(System.Guid userId, string provider);
        Task<DTO_AuthResult> AddPasskeyAsync(System.Guid userId, DTO_AddPasskeyRequest request);
        Task<DTO_AuthResult> DeletePasskeyAsync(System.Guid userId, System.Guid passkeyId);
        Task<DTO_AuthResult> DeleteAllPasskeysAsync(System.Guid userId);
        string GenerateRefreshToken();
        Task<DTO_AuthResult> RefreshTokenAsync(string refreshToken);
        Task<int> GetRefreshTokenExpiryDaysAsync();

        // 60-Minute Security Session & 2FA
        Task<DTO_SecuritySessionStatus> GetSecuritySessionStatusAsync(System.Guid userId);
        Task<DTO_AuthResult> SendSecuritySessionOtpAsync(System.Guid userId);
        Task<DTO_AuthResult> VerifySecuritySessionOtpAsync(System.Guid userId, string code);
        Task<DTO_AuthResult> LockSecuritySessionAsync(System.Guid userId);
        bool IsSecuritySessionActive(System.Guid userId);
        Task<DTO_AuthResult> ToggleTwoStepAsync(System.Guid userId, bool enabled);

        // Account Deactivation & Unlock
        Task<DTO_AuthResult> DisableAccountAsync(System.Guid userId);
        Task<DTO_AuthResult> SendUnlockAccountOtpAsync(string email);
        Task<DTO_AuthResult> UnlockAccountAsync(DTO_VerifyEmailRequest request);

        // Admin Users Management
        Task<object> GetAdminUsersAsync(string? keyword = null, string? role = null, string? status = null, int page = 1, int pageSize = 30);
        Task<object?> GetAdminUserDetailAsync(System.Guid userId);
        Task<(bool Success, string Message)> UpdateAdminUserAccessAsync(
            System.Guid targetUserId,
            System.Guid currentAdminId,
            bool? isDisable,
            string? roleName);
    }
}
