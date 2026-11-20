using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class OrderItemDto
    {
        public string ProductName { get; set; } = string.Empty;
        public string VariantName { get; set; } = string.Empty;
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
    }

    public class OrderHistoryDto
    {
        public Guid Id { get; set; }
        public string OrderCode { get; set; } = string.Empty;
        public DateTime CreateOrder { get; set; }
        public DateTime? PaidAt { get; set; }
        public decimal ShipFee { get; set; }
        public decimal Discount { get; set; }
        public decimal TotalAmount { get; set; }
        public string ShipAddress { get; set; } = string.Empty;
        public string ItemsSummary { get; set; } = string.Empty;
        public string PaymentMethod { get; set; } = string.Empty;
        public string PaymentStatus { get; set; } = string.Empty;
        public string TransactionRef { get; set; } = string.Empty;
        public string OrderStatus { get; set; } = string.Empty;
        public List<OrderItemDto> Items { get; set; } = new();
    }

    public class UpdateOrderStatusDto
    {
        public string OrderStatus { get; set; } = string.Empty;
        public string? Reason { get; set; }
    }
}
