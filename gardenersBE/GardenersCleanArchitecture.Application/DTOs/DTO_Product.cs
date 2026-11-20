using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_ProductVariant
    {
        public Guid Id { get; set; }
        public Guid ProductId { get; set; }
        public string? SKU { get; set; }
        public string VariantName { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public int StockQuantity { get; set; }
    }

    public class DTO_Product
    {
        public Guid Id { get; set; }
        public Guid CategoryId { get; set; }
        public string CategoryName { get; set; } = string.Empty;
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string UsageInstruction { get; set; } = string.Empty;
        public bool IsCombo { get; set; }
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public decimal MinPrice { get; set; }
        public decimal MaxPrice { get; set; }
        public int TotalStock { get; set; }
        public double Rating { get; set; }
        public int ReviewCount { get; set; }
        public string ImageUrl { get; set; } = string.Empty;
        public List<string> Images { get; set; } = new();
        public string? Tag { get; set; }
        public List<DTO_ProductVariant> Variants { get; set; } = new();
    }
}
