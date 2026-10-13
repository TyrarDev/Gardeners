using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class Voucher : BaseEntity
    {
        public string Code { get; set; }
        public string DiscountType { get; set; } // Ví dụ: "Percent" hoặc "FixedAmount"
        public decimal DiscountValue { get; set; }
        public decimal MinOrderValue { get; set; }
        public decimal MaxDiscountValue { get; set; }
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsExpired { get; set; }

        public virtual ICollection<Order> Orders { get; set; } = new List<Order>();
    }
}
