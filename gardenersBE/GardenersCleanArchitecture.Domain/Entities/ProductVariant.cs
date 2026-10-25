using GardenersCleanArchitecture.Domain.Enum;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class ProductVariant : BaseEntity
    {
        // 1. Khóa ngoại liên kết tới Sản phẩm gốc
        public Guid ProductId { get; set; }

        // 2. Mã SKU (Stock Keeping Unit) để quản lý kho cho từng biến thể
        public string? SKU { get; set; }

        // 3. Tên/Giá trị của biến thể (Ví dụ: "Túi 1kg", "Bao 10kg", "Chậu 20cm")
        public string VariantName { get; set; }

        // 4. Giá bán cụ thể của biến thể này
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        // 5. Số lượng tồn kho thực tế của riêng biến thể này
        public int StockQuantity { get; set; }
        public VariantStatus Status { get; set; }

        // --- Navigation Properties phục vụ EF Core ---

        // Trỏ ngược về Sản phẩm gốc
        public virtual Product? Product { get; set; }
        public virtual ICollection<ComboItem> ComboItems { get; set; } = new List<ComboItem>();
        public virtual ICollection<ProductPriceHistory> PriceHistories { get; set; } = new List<ProductPriceHistory>();
        public virtual ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
    }
}
