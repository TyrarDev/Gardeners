using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class CategoryUpsertDto
    {
        public string Name { get; set; } = string.Empty;
        public Guid? ParentId { get; set; }
    }

    public class ProductUpsertDto
    {
        public string Name { get; set; } = string.Empty;
        public Guid CategoryId { get; set; }
        public string? Description { get; set; }
        public string? UsageInstruction { get; set; }
        public bool IsActive { get; set; } = true;
        public string? ImageUrl { get; set; }
        public List<string>? Images { get; set; }
        public List<VariantUpsertDto>? Variants { get; set; }
    }

    public class VariantUpsertDto
    {
        public Guid? Id { get; set; }
        public string VariantName { get; set; } = string.Empty;
        public string? Sku { get; set; }
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public int StockQuantity { get; set; }
    }

    public class OrderStatusUpdateDto
    {
        public string OrderStatus { get; set; } = string.Empty;
        public string? PaymentStatus { get; set; }
    }

    public class VoucherUpsertDto
    {
        public string Code { get; set; } = string.Empty;
        public string DiscountType { get; set; } = "Percent";
        public decimal DiscountValue { get; set; }
        public decimal MinOrderValue { get; set; }
        public decimal MaxDiscountValue { get; set; }
        public DateTime StartDate { get; set; } = DateTime.UtcNow;
        public DateTime EndDate { get; set; } = DateTime.UtcNow.AddMonths(1);
        public bool IsExpired { get; set; } = false;
    }

    public class GuideUpsertDto
    {
        public string Title { get; set; } = string.Empty;
        public string Content { get; set; } = string.Empty;
        public string? Category { get; set; }
        public string? Source { get; set; }
        public bool IsActive { get; set; } = true;
    }

    public class ImportFieldError
    {
        public int Row { get; set; }
        public string Field { get; set; } = string.Empty;
        public string FieldKey { get; set; } = string.Empty;
        public string? Value { get; set; }
        public string Message { get; set; } = string.Empty;
    }

    public class CategoryImportRow
    {
        public string? Name { get; set; }
        public string? ParentName { get; set; }
    }

    public class ProductImportRow
    {
        public string? Name { get; set; }
        public string? CategoryName { get; set; }
        public string? Description { get; set; }
        public string? UsageInstruction { get; set; }
        public string? VariantName { get; set; }
        public string? Sku { get; set; }
        public decimal Price { get; set; }
        public decimal? OriginalPrice { get; set; }
        public int StockQuantity { get; set; }
        public string? PriceRaw { get; set; }
        public string? OriginalPriceRaw { get; set; }
        public string? StockQuantityRaw { get; set; }
    }
}

