using System;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class AuditLog : BaseEntity
    {
        // 1. Tên bảng/thực thể bị thay đổi (Ví dụ: "Orders", "Products", "SystemSettings")
        public string TableName { get; set; } = string.Empty;

        // 2. Hành động thực hiện (Ví dụ: "CREATE", "UPDATE", "DELETE")
        public string Action { get; set; } = string.Empty;

        // 3. Khóa chính của dòng dữ liệu bị thay đổi (Lưu dạng chuỗi để dùng chung cho mọi bảng)
        public string PrimaryKey { get; set; } = string.Empty;

        // 4. Người thực hiện thao tác (Cho phép Null nếu hành động do hệ thống tự động chạy)
        public Guid? UserId { get; set; }

        // 5. Dữ liệu cũ trước khi sửa (Lưu dưới dạng chuỗi JSON)
        public string? OldValues { get; set; }

        // 6. Dữ liệu mới sau khi sửa (Lưu dưới dạng chuỗi JSON)
        public string? NewValues { get; set; }

        // 7. (Tùy chọn) Ghi chú hoặc lý do thay đổi (Ví dụ: "Admin hủy đơn hàng do khách yêu cầu")
        public string? Reason { get; set; }

        // 8. (Tùy chọn) Lưu địa chỉ IP để tăng cường truy vết bảo mật
        public string? IpAddress { get; set; }

        // --- Navigation Properties ---
        public virtual User? User { get; set; }
    }
}