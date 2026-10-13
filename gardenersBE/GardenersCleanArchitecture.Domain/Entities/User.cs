using System;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class User : BaseEntity
    {
        public string? FullName { get; set; }

        // Đổi tên thành PasswordHash và cho phép Null (dành cho user đăng nhập bằng MXH/Passkey)
        public string? Password { get; set; }

        public string? Email { get; set; }
        public string? Phone { get; set; }
        public string? Address { get; set; }

        // Lưu ý: Nếu BaseEntity của bạn đã có cột CreatedAt thì có thể xóa dòng này
        public DateTime? Created { get; set; } = DateTime.UtcNow;

        // Cập nhật thành string? (Nullable)
        public string? GoogleId { get; set; }
        public string? FacebookId { get; set; }
        public string? ZaloId { get; set; }

        public bool TwoStep { get; set; } = false;
        public bool IsDisable { get; set; } = false;
        public bool IsActive { get; set; } = true;
        public string? Avatar { get; set; }

        // --- Khóa ngoại ---
        public Guid? RoleId { get; set; }
        public virtual Role? Role { get; set; }

        // --- Navigation Properties phục vụ EF Core ---

        // Khởi tạo List và thêm virtual
        public virtual ICollection<UserPasskey> UserPasskeys { get; set; } = new List<UserPasskey>();

        // Liên kết tới các bảng nghiệp vụ cốt lõi của website
        public virtual ICollection<ChatSession> ChatSessions { get; set; } = new List<ChatSession>();
        public virtual ICollection<ProductReview> ProductReviews { get; set; } = new List<ProductReview>();
        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}
