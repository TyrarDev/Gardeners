using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class ProductPriceHistory : BaseEntity
    {
        public Guid ProductVariantId { get; set; }

        // Giá bán tại thời điểm đó (Snapshot giá)
        public decimal Price { get; set; }

        // Thời gian hiệu lực của mốc giá này
        public DateTime StartDate { get; set; }
        public DateTime? EndDate { get; set; } // Null có nghĩa là giá này ĐANG được áp dụng

        // Navigation Properties
        public virtual ProductVariant? ProductVariant { get; set; }
        public virtual ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
    }
}
