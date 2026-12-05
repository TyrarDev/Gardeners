using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class OrderDetail : BaseEntity
    {
        public Guid OrderId { get; set; }
        public Guid ProductId { get; set; }
        public Guid? ProductVariantId { get; set; }
        public int Quantity { get; set; }

        // Khóa ngoại trỏ đến mốc giá lịch sử (Snapshot)
        // Thỏa mãn giáo viên: KHÔNG có cột giá (UnitPrice/TotalPrice) trong bảng OrderDetail
        public Guid? ProductPriceHistoryId { get; set; }

        // Thuộc tính tiện ích trong C# (không lưu thành cột trong Database nhờ [NotMapped])
        [NotMapped]
        public decimal UnitPrice => ProductPriceHistory?.Price ?? ProductVariant?.Price ?? 0;

        [NotMapped]
        public decimal TotalPrice => UnitPrice * Quantity;

        // Navigation Properties
        public virtual Order? Order { get; set; }
        public virtual Product? Product { get; set; }
        public virtual ProductVariant? ProductVariant { get; set; }
        public virtual ProductPriceHistory? ProductPriceHistory { get; set; }
    }
}
