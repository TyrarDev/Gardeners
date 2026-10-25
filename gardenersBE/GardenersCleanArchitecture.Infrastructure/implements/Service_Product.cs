using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Product : IService_Product
    {
        private readonly AppDbContext _context;

        public Service_Product(AppDbContext context)
        {
            _context = context;
        }

        private static readonly Dictionary<string, (string ImageUrl, string Tag, double Rating, int Reviews)> ProductMeta =
            new(StringComparer.OrdinalIgnoreCase)
            {
                ["Hạt giống Cà chua bi"] = (
                    "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80",
                    "Bán chạy",
                    4.9,
                    128
                ),
                ["Hạt giống Xà lách lolo"] = (
                    "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&q=80",
                    "Dễ trồng",
                    4.8,
                    94
                ),
                ["Hạt giống Dưa lưới"] = (
                    "https://images.unsplash.com/photo-1571575173700-afb9492e6a50?auto=format&fit=crop&w=800&q=80",
                    "F1 Nhật Bản",
                    5.0,
                    76
                ),
                ["Đất sạch Namix"] = (
                    "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80",
                    "Khuyên dùng",
                    4.9,
                    215
                ),
                ["Mụn dừa đã xử lý Chát"] = (
                    "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80",
                    "Tiện lợi",
                    4.8,
                    82
                ),
                ["Đất Akadama Nhật Bản"] = (
                    "https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=800&q=80",
                    "Nhập khẩu",
                    4.9,
                    110
                ),
                ["Phân trùn quế"] = (
                    "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80",
                    "Hữu cơ 100%",
                    5.0,
                    189
                ),
                ["Dịch chuối Humic"] = (
                    "https://images.unsplash.com/photo-1617173944883-6ffbd35d584d?auto=format&fit=crop&w=800&q=80",
                    "Kích rễ bật mầm",
                    4.9,
                    67
                ),
                ["Chậu nhựa thông minh"] = (
                    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
                    "Thiết kế mới",
                    4.8,
                    142
                ),
                ["Bình xịt phun sương 2L"] = (
                    "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=80",
                    "Độ bền cao",
                    4.7,
                    53
                )
            };

        private async Task EnsureSeedVariantsAsync()
        {
            if (await _context.ProductVariants.AnyAsync())
            {
                return;
            }

            var products = await _context.Products.ToListAsync();
            if (!products.Any()) return;

            var variantsToSeed = new List<ProductVariant>();

            foreach (var p in products)
            {
                if (p.Name.Contains("Cà chua bi", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Gói 2g (~50 hạt)", SKU = "HG-CCB-2G", Price = 35000m, StockQuantity = 150 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Gói 10g (~250 hạt)", SKU = "HG-CCB-10G", Price = 120000m, StockQuantity = 80 });
                }
                else if (p.Name.Contains("Xà lách", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Gói 5g", SKU = "HG-XL-5G", Price = 25000m, StockQuantity = 200 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Gói 20g", SKU = "HG-XL-20G", Price = 75000m, StockQuantity = 90 });
                }
                else if (p.Name.Contains("Dưa lưới", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Gói 10 hạt F1", SKU = "HG-DL-10H", Price = 45000m, StockQuantity = 120 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Gói 50 hạt F1", SKU = "HG-DL-50H", Price = 180000m, StockQuantity = 50 });
                }
                else if (p.Name.Contains("Namix", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bao 20dm³ (~10kg)", SKU = "DS-NMX-20L", Price = 75000m, StockQuantity = 100 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bao 50dm³ (~25kg)", SKU = "DS-NMX-50L", Price = 165000m, StockQuantity = 60 });
                }
                else if (p.Name.Contains("Mụn dừa", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bánh nén 500g (nở 5L)", SKU = "GT-MD-500G", Price = 25000m, StockQuantity = 300 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Thùng 10 bánh nén", SKU = "GT-MD-10B", Price = 220000m, StockQuantity = 40 });
                }
                else if (p.Name.Contains("Akadama", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Túi 2L hạt trung", SKU = "GT-AKA-2L", Price = 55000m, StockQuantity = 110 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bao 14L nhập khẩu", SKU = "GT-AKA-14L", Price = 290000m, StockQuantity = 35 });
                }
                else if (p.Name.Contains("Phân trùn quế", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Túi 2kg vi sinh", SKU = "PB-TQ-2KG", Price = 30000m, StockQuantity = 250 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bao 10kg nguyên chất", SKU = "PB-TQ-10KG", Price = 125000m, StockQuantity = 85 });
                }
                else if (p.Name.Contains("chuối", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Chai 500ml", SKU = "PB-DC-500ML", Price = 65000m, StockQuantity = 140 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Chai 1000ml", SKU = "PB-DC-1000ML", Price = 115000m, StockQuantity = 70 });
                }
                else if (p.Name.Contains("Chậu", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Size 48x20x16cm", SKU = "DC-CN-M", Price = 45000m, StockQuantity = 180 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Size 65x25x20cm", SKU = "DC-CN-L", Price = 75000m, StockQuantity = 120 });
                }
                else if (p.Name.Contains("Bình xịt", StringComparison.OrdinalIgnoreCase))
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bình 2L áp suất", SKU = "DC-BX-2L", Price = 75000m, StockQuantity = 95 });
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Bình 3L áp suất cao", SKU = "DC-BX-3L", Price = 110000m, StockQuantity = 45 });
                }
                else
                {
                    variantsToSeed.Add(new ProductVariant { Id = Guid.NewGuid(), ProductId = p.Id, VariantName = "Tiêu chuẩn", SKU = $"PRD-{p.Id.ToString()[..6].ToUpper()}", Price = 50000m, StockQuantity = 100 });
                }
            }

            if (variantsToSeed.Any())
            {
                await _context.ProductVariants.AddRangeAsync(variantsToSeed);
                await _context.SaveChangesAsync();
            }
        }

        private DTO_Product MapToDto(Product p)
        {
            var meta = ProductMeta.FirstOrDefault(m => p.Name.Contains(m.Key, StringComparison.OrdinalIgnoreCase)).Value;
            var imageUrl = !string.IsNullOrEmpty(meta.ImageUrl)
                ? meta.ImageUrl
                : "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80";

            var tag = !string.IsNullOrEmpty(meta.Tag) ? meta.Tag : (p.IsCombo ? "Combo" : "Nổi bật");
            var rating = meta.Rating > 0 ? meta.Rating : 4.9;
            var reviews = meta.Reviews > 0 ? meta.Reviews : 50;

            var variants = p.ProductVariants.Select(v => new DTO_ProductVariant
            {
                Id = v.Id,
                ProductId = v.ProductId,
                SKU = v.SKU,
                VariantName = v.VariantName,
                Price = v.Price,
                OriginalPrice = v.OriginalPrice,
                StockQuantity = v.StockQuantity
            }).OrderBy(v => v.Price).ToList();

            var minPrice = variants.Any() ? variants.Min(v => v.Price) : 35000m;
            var maxPrice = variants.Any() ? variants.Max(v => v.Price) : minPrice;
            var totalStock = variants.Any() ? variants.Sum(v => v.StockQuantity) : 100;
            var cheapestVariant = variants.FirstOrDefault();
            decimal? originalPrice = cheapestVariant?.OriginalPrice;

            return new DTO_Product
            {
                Id = p.Id,
                CategoryId = p.CategoryId,
                CategoryName = p.Category?.Name ?? "Vật tư nông nghiệp",
                Name = p.Name,
                Description = p.Description ?? string.Empty,
                UsageInstruction = p.UsageInstruction ?? string.Empty,
                IsCombo = p.IsCombo,
                Price = minPrice,
                OriginalPrice = originalPrice,
                MinPrice = minPrice,
                MaxPrice = maxPrice,
                TotalStock = totalStock,
                Rating = rating,
                ReviewCount = reviews,
                ImageUrl = imageUrl,
                Tag = tag,
                Variants = variants
            };
        }

        public async Task<List<DTO_Product>> GetProductsAsync(Guid? categoryId = null, string? keyword = null, bool? isFeatured = null, int limit = 20)
        {
            await EnsureSeedVariantsAsync();

            var query = _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .AsQueryable();

            if (categoryId.HasValue && categoryId.Value != Guid.Empty)
            {
                query = query.Where(p => p.CategoryId == categoryId.Value);
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(p => p.Name.ToLower().Contains(kw) || (p.Description != null && p.Description.ToLower().Contains(kw)));
            }

            var products = await query.Take(Math.Clamp(limit, 1, 100)).ToListAsync();
            return products.Select(MapToDto).ToList();
        }

        public async Task<DTO_Product?> GetProductByIdAsync(Guid id)
        {
            await EnsureSeedVariantsAsync();

            var product = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .FirstOrDefaultAsync(p => p.Id == id);

            return product != null ? MapToDto(product) : null;
        }

        public async Task<List<DTO_Product>> GetFeaturedProductsAsync(int limit = 8)
        {
            await EnsureSeedVariantsAsync();

            var products = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .Take(Math.Clamp(limit, 1, 50))
                .ToListAsync();

            return products.Select(MapToDto).ToList();
        }

        public async Task<List<DTO_ProductReview>> GetProductReviewsAsync(Guid productId)
        {
            var reviews = await _context.ProductReviews
                .AsNoTracking()
                .Include(r => r.User)
                .Where(r => r.ProductId == productId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            return reviews.Select(r => new DTO_ProductReview
            {
                Id = r.Id,
                ProductId = r.ProductId,
                UserId = r.UserId,
                UserName = r.User != null ? (!string.IsNullOrEmpty(r.User.FullName) ? r.User.FullName : r.User.Email) : "Khách hàng",
                Rating = r.Rating,
                Comment = r.Comment ?? string.Empty,
                CreatedAt = r.CreatedAt
            }).ToList();
        }

        public async Task<DTO_ProductReview> AddProductReviewAsync(Guid productId, DTO_CreateReview dto, Guid? userId = null)
        {
            var actualUserId = userId ?? await _context.Users.Select(u => u.Id).FirstOrDefaultAsync();
            if (actualUserId == Guid.Empty)
            {
                actualUserId = Guid.NewGuid();
            }

            var review = new ProductReview
            {
                Id = Guid.NewGuid(),
                ProductId = productId,
                UserId = actualUserId,
                Rating = Math.Clamp(dto.Rating, 1, 5),
                Comment = dto.Comment,
                CreatedAt = DateTime.UtcNow
            };

            _context.ProductReviews.Add(review);
            await _context.SaveChangesAsync();

            var user = await _context.Users.FindAsync(actualUserId);
            var userName = !string.IsNullOrEmpty(dto.UserName)
                ? dto.UserName
                : (user != null && !string.IsNullOrEmpty(user.FullName) ? user.FullName : "Khách hàng");

            return new DTO_ProductReview
            {
                Id = review.Id,
                ProductId = review.ProductId,
                UserId = review.UserId,
                UserName = userName,
                Rating = review.Rating,
                Comment = review.Comment ?? string.Empty,
                CreatedAt = review.CreatedAt
            };
        }
    }
}
