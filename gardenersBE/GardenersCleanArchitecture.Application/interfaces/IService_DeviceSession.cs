using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_DeviceSession
    {
        Task<DTO_DeviceSession> CreateSessionAsync(Guid userId, string realJwtToken, string? userAgent, string? ipAddress, string? refreshToken = null);
        Task<List<DTO_DeviceSession>> GetActiveSessionsAsync(Guid userId, string currentPreTokenOrSessionId);
        Task<bool> RevokeSessionAsync(Guid userId, string sessionId);
        Task<bool> RevokeAllOtherSessionsAsync(Guid userId, string currentPreTokenOrSessionId);
        Task<DTO_SessionStatusResult> CheckSessionStatusAsync(string preTokenOrSessionId);
        Task<DTO_DeviceSessionInternal?> GetSessionByPreTokenAsync(string preToken);
        Task<DTO_DeviceSessionInternal?> GetSessionByRefreshTokenAsync(string refreshToken);
        Task<bool> UpdateSessionTokenAsync(string preToken, string newRealJwtToken, string newRefreshToken);
    }
}
