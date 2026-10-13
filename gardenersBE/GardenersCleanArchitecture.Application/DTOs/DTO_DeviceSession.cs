using System;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_DeviceSession
    {
        public string SessionId { get; set; } = string.Empty;
        public string PreToken { get; set; } = string.Empty; // Mã pre-token ảo đại diện, không làm lộ token thật
        public string DeviceName { get; set; } = string.Empty;
        public string DeviceType { get; set; } = "desktop"; // "desktop" | "mobile" | "tablet"
        public string Browser { get; set; } = string.Empty;
        public string OperatingSystem { get; set; } = string.Empty;
        public string IpAddress { get; set; } = string.Empty;
        public string Location { get; set; } = "TP. Hồ Chí Minh, Việt Nam";
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime LastActiveAt { get; set; } = DateTime.UtcNow;
        public bool IsCurrentDevice { get; set; } = false;
        public bool IsRevoked { get; set; } = false;
    }

    public class DTO_DeviceSessionInternal
    {
        public DTO_DeviceSession Session { get; set; } = new();
        public Guid UserId { get; set; }
        public string RealToken { get; set; } = string.Empty; // Token JWT thực sự (chỉ lưu trên Redis phía Server)
        public string? RefreshToken { get; set; }
    }

    public class DTO_RevokeDeviceRequest
    {
        public string SessionId { get; set; } = string.Empty;
    }

    public class DTO_SessionStatusResult
    {
        public bool IsValid { get; set; }
        public bool IsRevoked { get; set; }
        public string Message { get; set; } = string.Empty;
    }
}
