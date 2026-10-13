using System;
using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Domain.Entities
{
    public class Order : BaseEntity
    {
        public Guid UserId { get; set; }
        public Guid? VoucherId { get; set; } // Khóa ngoại liên kết Voucher

        public string OrderCode { get; set; }
        public string OrderNote { get; set; }
        public string ShipAddress { get; set; }
        public decimal ShipFee { get; set; }
        public decimal Discount { get; set; }
        public decimal TotalAmount { get; set; }

        public string PaymentMethod { get; set; }
        public string PaymentStatus { get; set; }
        public string TransactionRef { get; set; }
        public string OrderStatus { get; set; }

        public DateTime CreateOrder { get; set; }
        public DateTime? PaidAt { get; set; }

        public virtual User? User { get; set; }
        public virtual Voucher? Voucher { get; set; }
        public virtual ICollection<OrderDetail> OrderDetails { get; set; } = new List<OrderDetail>();
    }
}
