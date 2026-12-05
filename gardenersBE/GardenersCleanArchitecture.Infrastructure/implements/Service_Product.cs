using System;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Domain.Enum;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Product : IService_Product
    {
        private readonly AppDbContext _context;
        private readonly ICacheService? _cache;

        public Service_Product(AppDbContext context, ICacheService? cache = null)
        {
            _context = context;
            _cache = cache;
        }

        private Task InvalidateProductCacheAsync() =>
            _cache != null ? _cache.RemoveByPrefixAsync("products:") : Task.CompletedTask;

        private DTO_Product MapToDto(Product p)
        {
            var meta = GetProductMeta(p);
            var dbImages = p.ProductImages
                .OrderByDescending(i => i.IsMain)
                .ThenBy(i => i.SortOrder)
                .Select(i => i.ImageUrl)
                .Where(u => !string.IsNullOrWhiteSpace(u))
                .ToList();

            var fallbackUrl = !string.IsNullOrEmpty(meta.ImageUrl)
                ? meta.ImageUrl
                : "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80";

            var imageUrl = dbImages.Count > 0 ? dbImages[0] : fallbackUrl;
            var images = dbImages.Count > 0 ? dbImages : new List<string> { imageUrl };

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
                Images = images,
                Tag = tag,
                Variants = variants
            };
        }

        private async Task<bool> ShouldHideOutOfStockAsync()
        {
            var setting = await _context.SystemSettings
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.Key == "AUTO_HIDE_OUT_OF_STOCK");
            return setting?.Value != null &&
                   (setting.Value.Trim().Equals("true", StringComparison.OrdinalIgnoreCase) || setting.Value.Trim() == "1");
        }

        public async Task<List<DTO_Product>> GetProductsAsync(Guid? categoryId = null, string? keyword = null, bool? isFeatured = null, int limit = 60)
        {
            var clampedLimit = Math.Clamp(limit, 1, 100);
            var cacheKey = $"products:list:{categoryId?.ToString() ?? "all"}:{keyword?.Trim().ToLowerInvariant() ?? "_"}:{isFeatured?.ToString() ?? "_"}:{clampedLimit}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<List<DTO_Product>>(cacheKey);
                if (cached != null) return cached;
            }

            var query = _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .Include(p => p.ProductImages)
                .AsQueryable();

            if (categoryId.HasValue && categoryId.Value != Guid.Empty)
            {
                var catId = categoryId.Value;
                // Lấy ID danh mục cha và các danh mục con (nếu có)
                var subCategoryIds = await _context.Categories
                    .AsNoTracking()
                    .Where(c => c.ParentId == catId)
                    .Select(c => c.Id)
                    .ToListAsync();

                var allTargetCatIds = subCategoryIds.Append(catId).ToList();
                query = query.Where(p => allTargetCatIds.Contains(p.CategoryId));
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(p => p.Name.ToLower().Contains(kw) || (p.Description != null && p.Description.ToLower().Contains(kw)));
            }

            if (isFeatured.HasValue && isFeatured.Value)
            {
                query = query.OrderByDescending(p => p.Id);
            }

            var products = await query.Take(clampedLimit).ToListAsync();
            var dtos = products.Select(MapToDto).ToList();
            if (await ShouldHideOutOfStockAsync())
            {
                dtos = dtos.Where(p => p.TotalStock > 0).ToList();
            }
            if (_cache != null) await _cache.SetAsync(cacheKey, dtos, TimeSpan.FromMinutes(5));
            return dtos;
        }

        public async Task<DTO_Product?> GetProductByIdAsync(Guid id)
        {
            var cacheKey = $"products:detail:{id}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<DTO_Product>(cacheKey);
                if (cached != null) return cached;
            }

            var product = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .Include(p => p.ProductImages)
                .FirstOrDefaultAsync(p => p.Id == id);

            var dto = product != null ? MapToDto(product) : null;
            if (dto != null && _cache != null)
            {
                await _cache.SetAsync(cacheKey, dto, TimeSpan.FromMinutes(10));
            }
            return dto;
        }

        public async Task<List<DTO_Product>> GetFeaturedProductsAsync(int limit = 8)
        {
            var clampedLimit = Math.Clamp(limit, 1, 50);
            var cacheKey = $"products:featured:{clampedLimit}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<List<DTO_Product>>(cacheKey);
                if (cached != null) return cached;
            }

            var products = await _context.Products
                .AsNoTracking()
                .Include(p => p.Category)
                .Include(p => p.ProductVariants)
                .Include(p => p.ProductImages)
                .Take(clampedLimit)
                .ToListAsync();

            var dtos = products.Select(MapToDto).ToList();
            if (await ShouldHideOutOfStockAsync())
            {
                dtos = dtos.Where(p => p.TotalStock > 0).ToList();
            }
            if (_cache != null) await _cache.SetAsync(cacheKey, dtos, TimeSpan.FromMinutes(5));
            return dtos;
        }

        public async Task<List<DTO_ProductReview>> GetProductReviewsAsync(Guid productId)
        {
            var cacheKey = $"products:reviews:{productId}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<List<DTO_ProductReview>>(cacheKey);
                if (cached != null) return cached;
            }

            var reviews = await _context.ProductReviews
                .AsNoTracking()
                .Include(r => r.User)
                .Where(r => r.ProductId == productId)
                .OrderByDescending(r => r.CreatedAt)
                .ToListAsync();

            var dtos = reviews.Select(r => new DTO_ProductReview
            {
                Id = r.Id,
                ProductId = r.ProductId,
                UserId = r.UserId,
                UserName = r.User != null ? (!string.IsNullOrEmpty(r.User.FullName) ? r.User.FullName : r.User.Email) : "Khách hàng",
                Rating = r.Rating,
                Comment = r.Comment ?? string.Empty,
                CreatedAt = r.CreatedAt
            }).ToList();

            if (_cache != null) await _cache.SetAsync(cacheKey, dtos, TimeSpan.FromMinutes(5));
            return dtos;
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
            await InvalidateProductCacheAsync();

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

        private static readonly Dictionary<string, (string ImageUrl, string Tag, double Rating, int Reviews)> ProductMeta =
            new(StringComparer.OrdinalIgnoreCase)
            {
                // 1. Hạt giống
                ["Hạt giống Cà chua bi"] = (
                    "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80",
                    "Bán chạy", 4.9, 128
                ),
                ["Hạt giống Xà lách lolo"] = (
                    "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&q=80",
                    "Dễ trồng", 4.8, 94
                ),
                ["Hạt giống Dưa lưới"] = (
                    "https://images.unsplash.com/photo-1571575173700-afb9492e6a50?auto=format&fit=crop&w=800&q=80",
                    "F1 Nhật Bản", 5.0, 76
                ),
                ["Hạt giống Cải ngọt F1"] = (
                    "https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=800&q=80",
                    "Năng suất cao", 4.8, 112
                ),
                ["Hạt giống Rau muống lá tre"] = (
                    "https://images.unsplash.com/photo-1576045057995-568f588f82fb?auto=format&fit=crop&w=800&q=80",
                    "Nhanh thu hoạch", 4.9, 145
                ),
                ["Hạt giống Dưa leo baby F1"] = (
                    "https://images.unsplash.com/photo-1449300079323-02e209d9d3a6?auto=format&fit=crop&w=800&q=80",
                    "Giòn ngọt", 4.9, 88
                ),
                ["Hạt giống Ớt hiểm siêu cay F1"] = (
                    "https://images.unsplash.com/photo-1588252303782-cb80119abd6d?auto=format&fit=crop&w=800&q=80",
                    "Sai trái", 4.7, 63
                ),
                ["Hạt giống Hương thảo Rosemary"] = (
                    "https://images.unsplash.com/photo-1515586000433-45406d8e6662?auto=format&fit=crop&w=800&q=80",
                    "Thảo mộc Âu", 4.8, 72
                ),
                ["Hạt giống Bạc hà Peppermint"] = (
                    "https://images.unsplash.com/photo-1628556270448-4d4e4148e1b1?auto=format&fit=crop&w=800&q=80",
                    "Thơm dịu", 4.8, 54
                ),
                ["Hạt giống Hoa hướng dương lùn"] = (
                    "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=800&q=80",
                    "Hoa rực rỡ", 4.9, 95
                ),

                // 2. Đất sạch & Giá thể
                ["Đất sạch Namix"] = (
                    "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80",
                    "Khuyên dùng", 4.9, 215
                ),
                ["Mụn dừa đã xử lý Chát"] = (
                    "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?auto=format&fit=crop&w=800&q=80",
                    "Tiện lợi", 4.8, 82
                ),
                ["Đất Akadama Nhật Bản"] = (
                    "https://images.unsplash.com/photo-1512428813834-c702c7702b78?auto=format&fit=crop&w=800&q=80",
                    "Nhập khẩu", 4.9, 110
                ),
                ["Đá trân châu Perlite siêu nhẹ"] = (
                    "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80",
                    "Thoát nước cực tốt", 4.9, 135
                ),
                ["Đá Pumice bọt núi lửa Thổ Nhĩ Kỳ"] = (
                    "https://images.unsplash.com/photo-1604762524889-3e2fccbc5668?auto=format&fit=crop&w=800&q=80",
                    "Cho sen đá & bonsai", 4.9, 89
                ),
                ["Vỏ thông Eco Bark khử trùng"] = (
                    "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
                    "Trồng lan & kiểng lá", 4.8, 77
                ),
                ["Trấu hun nguyên cánh vô trùng"] = (
                    "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?auto=format&fit=crop&w=800&q=80",
                    "Tơi xốp giàu Kali", 4.7, 64
                ),
                ["Đất sạch hữu cơ vi sinh MultiSoil"] = (
                    "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80",
                    "100% Tự nhiên", 4.8, 98
                ),

                // 3. Phân bón & Thuốc
                ["Phân trùn quế"] = (
                    "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80",
                    "Hữu cơ 100%", 5.0, 189
                ),
                ["Dịch chuối Humic"] = (
                    "https://images.unsplash.com/photo-1617173944883-6ffbd35d584d?auto=format&fit=crop&w=800&q=80",
                    "Kích rễ bật mầm", 4.9, 67
                ),
                ["Dầu Neem nguyên chất ép lạnh Neem Oil"] = (
                    "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&w=800&q=80",
                    "Diệt bọ trĩ rệp sáp", 4.9, 156
                ),
                ["Chế phẩm Trichoderma kháng nấm rễ"] = (
                    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
                    "Trừ thối rễ vàng lá", 4.8, 104
                ),
                ["Phân tan chậm Osmocote Hà Lan 14-14-14"] = (
                    "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80",
                    "Tác dụng 6 tháng", 4.9, 142
                ),
                ["Đạm cá hữu cơ đậm đặc Fish Emulsion"] = (
                    "https://images.unsplash.com/photo-1587334274328-64186a80aeee?auto=format&fit=crop&w=800&q=80",
                    "Mướt lá dày cành", 4.8, 81
                ),
                ["Phân bò vi sinh đã qua xử lý hoai mục"] = (
                    "https://images.unsplash.com/photo-1500651230702-0e2d8a49d4ad?auto=format&fit=crop&w=800&q=80",
                    "Cải tạo đất chai", 4.7, 73
                ),
                ["Phân bón NPK vi sinh 20-20-20 TE hòa tan"] = (
                    "https://images.unsplash.com/photo-1592417817098-8f3d69104a47?auto=format&fit=crop&w=800&q=80",
                    "Dinh dưỡng cân đối", 4.8, 69
                ),

                // 4. Chậu & Dụng cụ
                ["Chậu nhựa thông minh"] = (
                    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
                    "Thiết kế mới", 4.8, 142
                ),
                ["Bình xịt phun sương 2L"] = (
                    "https://images.unsplash.com/photo-1628088062854-d1870b4553da?auto=format&fit=crop&w=800&q=80",
                    "Độ bền cao", 4.7, 53
                ),
                ["Chậu đất nung Terracotta phong cách Vintage"] = (
                    "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=800&q=80",
                    "Thoát ẩm tự nhiên", 4.9, 121
                ),
                ["Bộ 3 dụng cụ làm vườn mini Inox cán gỗ"] = (
                    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80",
                    "Tiện dụng", 4.9, 167
                ),
                ["Kéo cắt tỉa cành cây thép Nhật SK5"] = (
                    "https://images.unsplash.com/photo-1590452366155-7098fe5c5b40?auto=format&fit=crop&w=800&q=80",
                    "Bén sắc bén", 5.0, 204
                ),
                ["Bình tưới cây vòi sen inox cán dài 1.5L"] = (
                    "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80",
                    "Thiết kế thanh lịch", 4.8, 93
                ),
                ["Khay ươm hạt giống 50 lỗ nhựa dẻo"] = (
                    "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80",
                    "Tái sử dụng nhiều lần", 4.8, 79
                ),
                ["Trụ xơ dừa leo giàn Monstera 80cm"] = (
                    "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80",
                    "Hút ẩm giữ rễ", 4.9, 88
                ),

                // 5. Combo Tiết Kiệm
                ["Combo Vườn Rau Ban Công Thông Minh"] = (
                    "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80",
                    "Tiết kiệm 20%", 5.0, 154
                ),
                ["Combo Chăm Sóc Hoa Hồng & Cây Cảnh Toàn Diện"] = (
                    "https://images.unsplash.com/photo-1617173944883-6ffbd35d584d?auto=format&fit=crop&w=800&q=80",
                    "Bán chạy nhất", 5.0, 198
                ),
                ["Combo Sen Đá & Kiểng Lá Để Bàn"] = (
                    "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=800&q=80",
                    "Hot Trend", 4.9, 115
                ),

                // Bổ sung 11 sản phẩm mới phong phú
                ["Hạt giống Dâu tây đỏ F1"] = (
                    "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80",
                    "Mọng ngọt", 4.9, 87
                ),
                ["Hạt giống Cải kale xoăn"] = (
                    "https://images.unsplash.com/photo-1524179091875-bf99a9a6af57?auto=format&fit=crop&w=800&q=80",
                    "Superfood", 4.8, 64
                ),
                ["Hạt giống Đậu bắp đỏ"] = (
                    "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80",
                    "Năng suất cao", 4.7, 52
                ),
                ["Dớn trắng Chi-lê"] = (
                    "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80",
                    "Giữ ẩm tối đa", 4.9, 103
                ),
                ["Đá khoáng Vermiculite"] = (
                    "https://images.unsplash.com/photo-1598880940371-c756e015fea1?auto=format&fit=crop&w=800&q=80",
                    "Ươm mầm thần tốc", 4.8, 79
                ),
                ["Phân dơi hữu cơ"] = (
                    "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=800&q=80",
                    "Siêu lân hữu cơ", 4.9, 112
                ),
                ["Chế phẩm Nano Bạc đồng"] = (
                    "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80",
                    "Diệt khuẩn sinh học", 4.8, 86
                ),
                ["Đồng hồ đo độ ẩm & pH đất"] = (
                    "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80",
                    "Không dùng pin", 4.9, 142
                ),
                ["Bộ kẹp dây leo"] = (
                    "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80",
                    "Tiện dụng", 4.7, 95
                ),
                ["Chậu treo ban công bán nguyệt"] = (
                    "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80",
                    "Tiết kiệm diện tích", 4.9, 126
                ),
                ["Combo Tự Tay Trồng Dâu Tây"] = (
                    "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80",
                    "Combo Hot", 5.0, 168
                )
            };

        public static (string ImageUrl, string Tag, double Rating, int Reviews) GetProductMeta(Product p)
        {
            var match = ProductMeta.FirstOrDefault(m => p.Name.Contains(m.Key, StringComparison.OrdinalIgnoreCase)).Value;
            if (!string.IsNullOrEmpty(match.ImageUrl))
            {
                return match;
            }

            var nameLower = p.Name.ToLower();
            string img = "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80";
            string tag = p.IsCombo ? "Combo" : "Nổi bật";

            if (nameLower.Contains("hạt") || nameLower.Contains("rau") || nameLower.Contains("cải") || nameLower.Contains("cà chua") || nameLower.Contains("dưa"))
            {
                img = "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80";
                tag = "Hạt giống F1";
            }
            else if (nameLower.Contains("đất") || nameLower.Contains("mụn dừa") || nameLower.Contains("giá thể") || nameLower.Contains("perlite") || nameLower.Contains("pumice") || nameLower.Contains("trấu"))
            {
                img = "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80";
                tag = "Đất sạch hữu cơ";
            }
            else if (nameLower.Contains("phân") || nameLower.Contains("chuối") || nameLower.Contains("neem") || nameLower.Contains("trichoderma") || nameLower.Contains("dinh dưỡng"))
            {
                img = "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80";
                tag = "Dinh dưỡng sinh học";
            }
            else if (nameLower.Contains("chậu") || nameLower.Contains("kéo") || nameLower.Contains("bình") || nameLower.Contains("dụng cụ") || nameLower.Contains("khay"))
            {
                img = "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80";
                tag = "Dụng cụ làm vườn";
            }
            else if (p.IsCombo)
            {
                img = "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80";
                tag = "Combo tiết kiệm";
            }

            return (img, tag, 4.9, 85);
        }

        // =========================================================================
        // ADMIN: QUẢN LÝ SẢN PHẨM, BIẾN THỂ & NHẬP EXCEL
        // =========================================================================

        public async Task<AdminServiceResult> CreateProductAsync(ProductUpsertDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Name))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tên sản phẩm không được để trống."));

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == dto.CategoryId);
            if (category == null)
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Danh mục được chọn không tồn tại."));

            var product = new Product
            {
                Name = dto.Name.Trim(),
                CategoryId = dto.CategoryId,
                Description = dto.Description ?? string.Empty,
                UsageInstruction = dto.UsageInstruction ?? string.Empty,
                IsActive = dto.IsActive,
                CreatedProduct = DateTime.UtcNow
            };

            if (dto.Variants != null && dto.Variants.Any())
            {
                foreach (var v in dto.Variants)
                {
                    if (string.IsNullOrWhiteSpace(v.VariantName)) continue;

                    var variant = new ProductVariant
                    {
                        ProductId = product.Id,
                        VariantName = v.VariantName.Trim(),
                        SKU = v.Sku?.Trim(),
                        Price = Math.Max(0, v.Price),
                        OriginalPrice = v.OriginalPrice,
                        StockQuantity = Math.Max(0, v.StockQuantity),
                        Status = VariantStatus.Active
                    };

                    variant.PriceHistories.Add(new ProductPriceHistory
                    {
                        ProductVariantId = variant.Id,
                        Price = variant.Price,
                        StartDate = DateTime.UtcNow
                    });

                    product.ProductVariants.Add(variant);
                }
            }

            var imageUrls = (dto.Images != null && dto.Images.Count > 0)
                ? dto.Images.Where(u => !string.IsNullOrWhiteSpace(u)).Select(u => u.Trim()).Distinct().ToList()
                : (!string.IsNullOrWhiteSpace(dto.ImageUrl) ? new List<string> { dto.ImageUrl.Trim() } : new List<string>());

            for (var idx = 0; idx < imageUrls.Count; idx++)
            {
                product.ProductImages.Add(new ProductImage
                {
                    ProductId = product.Id,
                    ImageUrl = imageUrls[idx],
                    SortOrder = idx,
                    IsMain = idx == 0,
                    CreatedAt = DateTime.UtcNow
                });
            }

            _context.Products.Add(product);
            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync();

            return AdminResponseHelper.Ok(new { success = true, data = product });
        }

        public async Task<AdminServiceResult> UpdateProductAsync(Guid id, ProductUpsertDto dto)
        {
            var product = await _context.Products
                .Include(p => p.ProductVariants)
                .Include(p => p.ProductImages)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("sản phẩm"));

            if (string.IsNullOrWhiteSpace(dto.Name))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tên sản phẩm không được để trống."));

            var category = await _context.Categories.FirstOrDefaultAsync(c => c.Id == dto.CategoryId);
            if (category == null)
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Danh mục được chọn không tồn tại."));

            product.Name = dto.Name.Trim();
            product.CategoryId = dto.CategoryId;
            product.Description = dto.Description ?? string.Empty;
            product.UsageInstruction = dto.UsageInstruction ?? string.Empty;
            product.IsActive = dto.IsActive;

            if (dto.Images != null || !string.IsNullOrWhiteSpace(dto.ImageUrl))
            {
                var imageUrls = (dto.Images != null && dto.Images.Count > 0)
                    ? dto.Images.Where(u => !string.IsNullOrWhiteSpace(u)).Select(u => u.Trim()).Distinct().ToList()
                    : (!string.IsNullOrWhiteSpace(dto.ImageUrl) ? new List<string> { dto.ImageUrl.Trim() } : new List<string>());

                _context.ProductImages.RemoveRange(product.ProductImages);
                for (var idx = 0; idx < imageUrls.Count; idx++)
                {
                    _context.ProductImages.Add(new ProductImage
                    {
                        ProductId = product.Id,
                        ImageUrl = imageUrls[idx],
                        SortOrder = idx,
                        IsMain = idx == 0,
                        CreatedAt = DateTime.UtcNow
                    });
                }
            }

            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, data = product });
        }

        public async Task<AdminServiceResult> UpdateProductVariantsAsync(Guid id, List<VariantUpsertDto> variantsDto)
        {
            var product = await _context.Products
                .Include(p => p.ProductVariants)
                    .ThenInclude(v => v.PriceHistories)
                .FirstOrDefaultAsync(p => p.Id == id);

            if (product == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("sản phẩm"));

            var existingVariants = product.ProductVariants.ToList();
            var incomingIds = variantsDto.Where(v => v.Id.HasValue).Select(v => v.Id!.Value).ToHashSet();

            var toRemove = existingVariants.Where(ev => !incomingIds.Contains(ev.Id)).ToList();
            foreach (var rem in toRemove)
            {
                var orderCount = await _context.OrderDetails.CountAsync(d => d.ProductVariantId == rem.Id);
                if (orderCount > 0)
                {
                    return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                        $"Không thể xóa biến thể \"{rem.VariantName}\" của sản phẩm vì đang có {orderCount} đơn hàng chứa biến thể này.",
                        "ProductVariants", "FK_OrderDetails_ProductVariants"));
                }

                var comboCount = await _context.ComboItems.CountAsync(c => c.ProductVariantId == rem.Id);
                if (comboCount > 0)
                {
                    return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                        $"Không thể xóa biến thể \"{rem.VariantName}\" vì đang nằm trong {comboCount} combo vật tư.",
                        "ProductVariants", "FK_ComboItems_ProductVariants"));
                }

                _context.ProductVariants.Remove(rem);
            }

            foreach (var v in variantsDto)
            {
                if (string.IsNullOrWhiteSpace(v.VariantName)) continue;

                if (v.Id.HasValue && v.Id.Value != Guid.Empty)
                {
                    var existing = existingVariants.FirstOrDefault(x => x.Id == v.Id.Value);
                    if (existing != null)
                    {
                        var oldPrice = existing.Price;
                        existing.VariantName = v.VariantName.Trim();
                        existing.SKU = v.Sku?.Trim();
                        existing.Price = Math.Max(0, v.Price);
                        existing.OriginalPrice = v.OriginalPrice;
                        existing.StockQuantity = Math.Max(0, v.StockQuantity);

                        if (oldPrice != existing.Price)
                        {
                            var lastHistory = existing.PriceHistories.OrderByDescending(h => h.StartDate).FirstOrDefault();
                            if (lastHistory != null) lastHistory.EndDate = DateTime.UtcNow;

                            existing.PriceHistories.Add(new ProductPriceHistory
                            {
                                ProductVariantId = existing.Id,
                                Price = existing.Price,
                                StartDate = DateTime.UtcNow
                            });
                        }
                    }
                }
                else
                {
                    var newVar = new ProductVariant
                    {
                        ProductId = product.Id,
                        VariantName = v.VariantName.Trim(),
                        SKU = v.Sku?.Trim(),
                        Price = Math.Max(0, v.Price),
                        OriginalPrice = v.OriginalPrice,
                        StockQuantity = Math.Max(0, v.StockQuantity),
                        Status = VariantStatus.Active
                    };

                    newVar.PriceHistories.Add(new ProductPriceHistory
                    {
                        ProductVariantId = newVar.Id,
                        Price = newVar.Price,
                        StartDate = DateTime.UtcNow
                    });

                    _context.ProductVariants.Add(newVar);
                }
            }

            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, message = $"Đã cập nhật danh sách biến thể cho sản phẩm \"{product.Name}\"." });
        }

        public async Task<AdminServiceResult> DeleteProductAsync(Guid id)
        {
            var product = await _context.Products.FirstOrDefaultAsync(p => p.Id == id);
            if (product == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("sản phẩm"));

            var orderCount = await _context.OrderDetails.CountAsync(d => d.ProductId == id);
            if (orderCount > 0)
            {
                return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                    $"Không thể xóa sản phẩm \"{product.Name}\" vì đang có {orderCount} dòng đơn hàng tham chiếu tới sản phẩm này.",
                    "Products", "FK_OrderDetails_Products"));
            }

            var comboCount = await _context.ComboItems.CountAsync(c => c.ProductId != id && c.ProductVariant != null && c.ProductVariant.ProductId == id);
            if (comboCount > 0)
            {
                return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                    $"Không thể xóa sản phẩm \"{product.Name}\" vì đang là thành phần của {comboCount} combo vật tư.",
                    "Products", "FK_ComboItems_Products"));
            }

            _context.Products.Remove(product);
            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, message = $"Đã xóa sản phẩm \"{product.Name}\"." });
        }

        private static bool TryParseDecimalStrict(string? raw, out decimal value)
        {
            value = 0;
            if (string.IsNullOrWhiteSpace(raw)) return false;
            var normalized = raw.Trim().Replace(",", "");
            return decimal.TryParse(normalized, NumberStyles.Number, CultureInfo.InvariantCulture, out value);
        }

        private static bool TryParseIntStrict(string? raw, out int value)
        {
            value = 0;
            if (string.IsNullOrWhiteSpace(raw)) return false;
            var normalized = raw.Trim().Replace(",", "");
            return int.TryParse(normalized, NumberStyles.Integer, CultureInfo.InvariantCulture, out value);
        }

        private async Task<(List<ImportFieldError> FieldErrors, int ErrorRowCount)> ValidateProductsInternalAsync(List<ProductImportRow> rows)
        {
            var categories = await _context.Categories.AsNoTracking().ToListAsync();
            var categoryByName = categories.ToDictionary(c => c.Name.Trim(), c => c, StringComparer.OrdinalIgnoreCase);

            var products = await _context.Products
                .Include(p => p.ProductVariants)
                .Include(p => p.Category)
                .AsNoTracking()
                .ToListAsync();
            var productByName = products.ToDictionary(p => p.Name.Trim(), p => p, StringComparer.OrdinalIgnoreCase);

            var existingSkus = new HashSet<string>(
                products.SelectMany(p => p.ProductVariants)
                    .Where(v => !string.IsNullOrWhiteSpace(v.SKU))
                    .Select(v => v.SKU!.Trim()),
                StringComparer.OrdinalIgnoreCase);

            var seenSkusInFile = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            var seenVariantsInFile = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
            var seenNewProductCategory = new Dictionary<string, string>(StringComparer.OrdinalIgnoreCase);
            var fieldErrors = new List<ImportFieldError>();

            for (var i = 0; i < rows.Count; i++)
            {
                var r = rows[i];
                var line = i + 2;
                var name = r.Name?.Trim() ?? string.Empty;
                var catName = r.CategoryName?.Trim() ?? string.Empty;
                var variantName = r.VariantName?.Trim() ?? string.Empty;
                var sku = r.Sku?.Trim() ?? string.Empty;

                if (string.IsNullOrEmpty(name))
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Tên sản phẩm",
                        FieldKey = "name",
                        Value = r.Name,
                        Message = "Thiếu tên sản phẩm (trường bắt buộc)."
                    });
                }
                else if (name.Length > 255)
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Tên sản phẩm",
                        FieldKey = "name",
                        Value = name,
                        Message = "Tên sản phẩm vượt quá 255 ký tự."
                    });
                }

                if (string.IsNullOrEmpty(catName))
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Danh mục",
                        FieldKey = "categoryName",
                        Value = r.CategoryName,
                        Message = "Thiếu tên danh mục (trường bắt buộc)."
                    });
                }
                else if (!categoryByName.TryGetValue(catName, out var matchedCat))
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Danh mục",
                        FieldKey = "categoryName",
                        Value = catName,
                        Message = $"Danh mục \"{catName}\" không tồn tại trong cơ sở dữ liệu."
                    });
                }
                else if (!string.IsNullOrEmpty(name))
                {
                    if (productByName.TryGetValue(name, out var existingProduct))
                    {
                        if (existingProduct.CategoryId != matchedCat.Id)
                        {
                            var actualCatName = existingProduct.Category?.Name ?? "khác";
                            fieldErrors.Add(new ImportFieldError
                            {
                                Row = line,
                                Field = "Danh mục",
                                FieldKey = "categoryName",
                                Value = catName,
                                Message = $"Sản phẩm \"{name}\" trong CSDL đang thuộc danh mục \"{actualCatName}\", không khớp với \"{catName}\"."
                            });
                        }
                    }
                    else if (seenNewProductCategory.TryGetValue(name, out var firstCat) && !string.Equals(firstCat, catName, StringComparison.OrdinalIgnoreCase))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Danh mục",
                            FieldKey = "categoryName",
                            Value = catName,
                            Message = $"Cùng sản phẩm \"{name}\" nhưng khác danh mục so với dòng trên (\"{firstCat}\")."
                        });
                    }
                    else
                    {
                        seenNewProductCategory[name] = catName;
                    }
                }

                decimal parsedPrice = r.Price;
                var priceValid = true;
                if (r.PriceRaw != null)
                {
                    if (string.IsNullOrWhiteSpace(r.PriceRaw) || !TryParseDecimalStrict(r.PriceRaw, out parsedPrice))
                    {
                        priceValid = false;
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Giá bán",
                            FieldKey = "price",
                            Value = r.PriceRaw,
                            Message = $"Giá bán \"{r.PriceRaw}\" không phải là số hợp lệ."
                        });
                    }
                }
                if (priceValid && parsedPrice <= 0)
                {
                    priceValid = false;
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Giá bán",
                        FieldKey = "price",
                        Value = r.PriceRaw ?? r.Price.ToString(CultureInfo.InvariantCulture),
                        Message = "Giá bán phải lớn hơn 0."
                    });
                }

                if (r.OriginalPriceRaw != null)
                {
                    if (!string.IsNullOrWhiteSpace(r.OriginalPriceRaw))
                    {
                        if (!TryParseDecimalStrict(r.OriginalPriceRaw, out var parsedOrig))
                        {
                            fieldErrors.Add(new ImportFieldError
                            {
                                Row = line,
                                Field = "Giá gốc",
                                FieldKey = "originalPrice",
                                Value = r.OriginalPriceRaw,
                                Message = $"Giá gốc \"{r.OriginalPriceRaw}\" không phải là số hợp lệ."
                            });
                        }
                        else if (parsedOrig < 0 || (priceValid && parsedOrig < parsedPrice))
                        {
                            fieldErrors.Add(new ImportFieldError
                            {
                                Row = line,
                                Field = "Giá gốc",
                                FieldKey = "originalPrice",
                                Value = r.OriginalPriceRaw,
                                Message = "Giá gốc phải lớn hơn hoặc bằng Giá bán."
                            });
                        }
                    }
                }
                else if (r.OriginalPrice.HasValue && (r.OriginalPrice.Value < 0 || (priceValid && r.OriginalPrice.Value < parsedPrice)))
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Giá gốc",
                        FieldKey = "originalPrice",
                        Value = r.OriginalPrice.Value.ToString(CultureInfo.InvariantCulture),
                        Message = "Giá gốc phải lớn hơn hoặc bằng Giá bán."
                    });
                }

                if (r.StockQuantityRaw != null)
                {
                    if (string.IsNullOrWhiteSpace(r.StockQuantityRaw) || !TryParseIntStrict(r.StockQuantityRaw, out var parsedStock))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tồn kho",
                            FieldKey = "stockQuantity",
                            Value = r.StockQuantityRaw,
                            Message = $"Tồn kho \"{r.StockQuantityRaw}\" phải là số nguyên không âm."
                        });
                    }
                    else if (parsedStock < 0)
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tồn kho",
                            FieldKey = "stockQuantity",
                            Value = r.StockQuantityRaw,
                            Message = "Tồn kho không được âm (< 0)."
                        });
                    }
                }
                else if (r.StockQuantity < 0)
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Tồn kho",
                        FieldKey = "stockQuantity",
                        Value = r.StockQuantity.ToString(CultureInfo.InvariantCulture),
                        Message = "Tồn kho không được âm (< 0)."
                    });
                }

                if (string.IsNullOrEmpty(variantName) && !string.IsNullOrEmpty(sku))
                {
                    fieldErrors.Add(new ImportFieldError
                    {
                        Row = line,
                        Field = "Tên biến thể",
                        FieldKey = "variantName",
                        Value = r.VariantName,
                        Message = "Đã nhập mã SKU nhưng thiếu Tên biến thể."
                    });
                }

                if (!string.IsNullOrEmpty(variantName) && !string.IsNullOrEmpty(name))
                {
                    if (variantName.Length > 150)
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tên biến thể",
                            FieldKey = "variantName",
                            Value = variantName,
                            Message = "Tên biến thể vượt quá 150 ký tự."
                        });
                    }

                    if (productByName.TryGetValue(name, out var existingProd) &&
                        existingProd.ProductVariants.Any(v => string.Equals(v.VariantName.Trim(), variantName, StringComparison.OrdinalIgnoreCase)))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tên biến thể",
                            FieldKey = "variantName",
                            Value = variantName,
                            Message = $"Biến thể \"{variantName}\" của sản phẩm \"{name}\" đã tồn tại trong cơ sở dữ liệu."
                        });
                    }

                    var pvKey = $"{name}||{variantName}";
                    if (seenVariantsInFile.TryGetValue(pvKey, out var prevPvLine))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "Tên biến thể",
                            FieldKey = "variantName",
                            Value = variantName,
                            Message = $"Biến thể \"{variantName}\" của \"{name}\" bị trùng với dòng {prevPvLine} trong file."
                        });
                    }
                    else
                    {
                        seenVariantsInFile[pvKey] = line;
                    }
                }

                if (!string.IsNullOrEmpty(sku))
                {
                    if (sku.Length > 100)
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "SKU",
                            FieldKey = "sku",
                            Value = sku,
                            Message = "Mã SKU vượt quá 100 ký tự."
                        });
                    }
                    else if (existingSkus.Contains(sku))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "SKU",
                            FieldKey = "sku",
                            Value = sku,
                            Message = $"Mã SKU \"{sku}\" đã tồn tại trong cơ sở dữ liệu."
                        });
                    }
                    else if (seenSkusInFile.TryGetValue(sku, out var prevSkuLine))
                    {
                        fieldErrors.Add(new ImportFieldError
                        {
                            Row = line,
                            Field = "SKU",
                            FieldKey = "sku",
                            Value = sku,
                            Message = $"Mã SKU \"{sku}\" bị trùng với dòng {prevSkuLine} trong file."
                        });
                    }
                    else
                    {
                        seenSkusInFile[sku] = line;
                    }
                }
            }

            var errorRowCount = fieldErrors.Select(e => e.Row).Distinct().Count();
            return (fieldErrors, errorRowCount);
        }

        public async Task<AdminServiceResult> ValidateProductsImportAsync(List<ProductImportRow>? rows)
        {
            if (rows == null || rows.Count == 0) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("File không có dòng dữ liệu nào để kiểm tra."));
            if (rows.Count > 2000) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tối đa 2000 dòng cho mỗi lần nhập."));

            var (fieldErrors, errorRowCount) = await ValidateProductsInternalAsync(rows);
            return AdminResponseHelper.Ok(new
            {
                valid = fieldErrors.Count == 0,
                totalRows = rows.Count,
                validRows = rows.Count - errorRowCount,
                errorRows = errorRowCount,
                fieldErrors,
                errors = fieldErrors.Select(e => $"Dòng {e.Row} • [{e.Field}]: {e.Message}").ToList()
            });
        }

        public async Task<AdminServiceResult> ImportProductsAsync(List<ProductImportRow>? rows)
        {
            if (rows == null || rows.Count == 0) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("File không có dòng dữ liệu nào để nhập."));
            if (rows.Count > 2000) return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Tối đa 2000 dòng cho mỗi lần nhập."));

            var (fieldErrors, errorRowCount) = await ValidateProductsInternalAsync(rows);
            if (fieldErrors.Count > 0)
            {
                return AdminResponseHelper.Bad(new
                {
                    success = false,
                    statusCode = 400,
                    status = "BadRequest",
                    errorCode = "ERR_VALIDATION_FAILED",
                    errorName = "Dữ liệu nhập không hợp lệ",
                    message = $"Phát hiện {fieldErrors.Count} lỗi tại {errorRowCount} dòng. Vui lòng sửa trước khi nhập.",
                    fieldErrors,
                    errors = fieldErrors.Select(e => $"Dòng {e.Row} • [{e.Field}]: {e.Message}").ToList()
                });
            }

            var categories = await _context.Categories.AsNoTracking().ToListAsync();
            var products = await _context.Products.Include(p => p.ProductVariants).ToListAsync();
            var created = 0;
            var variantsAdded = 0;

            for (var i = 0; i < rows.Count; i++)
            {
                var r = rows[i];
                var name = r.Name!.Trim();
                var catName = r.CategoryName!.Trim();
                var price = r.PriceRaw != null && TryParseDecimalStrict(r.PriceRaw, out var pVal) ? pVal : r.Price;
                decimal? origPrice = r.OriginalPriceRaw != null
                    ? (string.IsNullOrWhiteSpace(r.OriginalPriceRaw) ? null : (TryParseDecimalStrict(r.OriginalPriceRaw, out var opVal) ? opVal : null))
                    : r.OriginalPrice;
                var stock = r.StockQuantityRaw != null && TryParseIntStrict(r.StockQuantityRaw, out var sVal) ? sVal : r.StockQuantity;

                var product = products.FirstOrDefault(p => string.Equals(p.Name.Trim(), name, StringComparison.OrdinalIgnoreCase));
                if (product == null)
                {
                    var cat = categories.First(c => string.Equals(c.Name.Trim(), catName, StringComparison.OrdinalIgnoreCase));
                    product = new Product
                    {
                        Name = name,
                        CategoryId = cat.Id,
                        Description = r.Description ?? string.Empty,
                        UsageInstruction = r.UsageInstruction ?? string.Empty,
                        IsActive = true,
                        CreatedProduct = DateTime.UtcNow
                    };
                    _context.Products.Add(product);
                    products.Add(product);
                    created++;
                }

                var variantName = r.VariantName?.Trim();
                if (string.IsNullOrEmpty(variantName)) continue;

                var variant = new ProductVariant
                {
                    ProductId = product.Id,
                    VariantName = variantName,
                    SKU = string.IsNullOrWhiteSpace(r.Sku) ? null : r.Sku.Trim(),
                    Price = price,
                    OriginalPrice = origPrice,
                    StockQuantity = stock,
                    Status = VariantStatus.Active
                };
                variant.PriceHistories.Add(new ProductPriceHistory { ProductVariantId = variant.Id, Price = price, StartDate = DateTime.UtcNow });
                product.ProductVariants.Add(variant);
                variantsAdded++;
            }

            await _context.SaveChangesAsync();
            await InvalidateProductCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, created, variantsAdded, skipped = 0, errors = Array.Empty<string>(), fieldErrors = Array.Empty<ImportFieldError>() });
        }
    }
}
