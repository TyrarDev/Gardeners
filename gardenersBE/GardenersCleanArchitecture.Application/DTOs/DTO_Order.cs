using System;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class OrderHistoryDto
    {
        public Guid Id { get; set; }
        public string OrderCode { get; set; } = string.Empty;
        public DateTime CreateOrder { get; set; }
        public decimal TotalAmount { get; set; }
        public string ItemsSummary { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public string OrderStatus { get; set; } = string.Empty;
    }
}
