using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class ComboItem : BaseEntity
    {
        public Guid ProductId { get; set; }

        // Trỏ tới Variant (Biến thể được chọn vào combo)
        public Guid ProductVariantId { get; set; }

        public int QuantityItems { get; set; }

        public virtual Product? Product { get; set; }
        public virtual ProductVariant? ProductVariant { get; set; }
    }
}
