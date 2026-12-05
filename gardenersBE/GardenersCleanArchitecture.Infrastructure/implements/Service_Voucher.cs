using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Voucher : IService_Voucher
    {
        private readonly AppDbContext _context;
        private readonly ICacheService? _cache;

        public Service_Voucher(AppDbContext context, ICacheService? cache = null)
        {
            _context = context;
            _cache = cache;
        }

        private Task InvalidateVoucherCacheAsync() =>
            _cache != null ? _cache.RemoveByPrefixAsync("vouchers:") : Task.CompletedTask;

        public async Task<ResponseObject<List<DTO_Voucher>>> GetVouchersAsync(string? discountType = null, string? keyword = null)
        {
            var cacheKey = $"vouchers:list:{discountType?.Trim().ToLowerInvariant() ?? "all"}:{keyword?.Trim().ToLowerInvariant() ?? "_"}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<List<DTO_Voucher>>(cacheKey);
                if (cached != null)
                {
                    return new ResponseObject<List<DTO_Voucher>>(
                        StatusCodes.Status200OK,
                        "Lấy danh sách mã ưu đãi thành công.",
                        cached);
                }
            }

            await EnsureSeedVouchersAsync();

            var query = _context.Vouchers.AsNoTracking();

            if (!string.IsNullOrWhiteSpace(discountType) && !discountType.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(v => v.DiscountType.ToLower() == discountType.Trim().ToLower());
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(v => v.Code.ToLower().Contains(kw));
            }

            var items = await query
                .OrderBy(v => v.IsExpired)
                .ThenByDescending(v => v.DiscountValue)
                .ToListAsync();

            var dtos = items.Select(MapToDto).ToList();
            if (_cache != null) await _cache.SetAsync(cacheKey, dtos, TimeSpan.FromMinutes(5));

            return new ResponseObject<List<DTO_Voucher>>(
                StatusCodes.Status200OK,
                "Lấy danh sách mã ưu đãi thành công.",
                dtos);
        }

        public async Task<ResponseObject<DTO_Voucher>> GetVoucherByCodeAsync(string code)
        {
            await EnsureSeedVouchersAsync();

            if (string.IsNullOrWhiteSpace(code))
            {
                return new ResponseObject<DTO_Voucher>(
                    StatusCodes.Status400BadRequest,
                    "Vui lòng nhập mã giảm giá cần tra cứu.",
                    null);
            }

            var normalizedCode = code.Trim().ToLowerInvariant();
            var cacheKey = $"vouchers:code:{normalizedCode}";
            if (_cache != null)
            {
                var cached = await _cache.GetAsync<DTO_Voucher>(cacheKey);
                if (cached != null)
                {
                    return new ResponseObject<DTO_Voucher>(
                        StatusCodes.Status200OK,
                        "Tra cứu mã giảm giá thành công.",
                        cached);
                }
            }

            var voucher = await _context.Vouchers
                .AsNoTracking()
                .FirstOrDefaultAsync(v => v.Code.ToLower() == normalizedCode);

            if (voucher == null)
            {
                return new ResponseObject<DTO_Voucher>(
                    StatusCodes.Status404NotFound,
                    "Mã giảm giá không tồn tại trong hệ thống.",
                    null);
            }

            var dto = MapToDto(voucher);
            if (_cache != null) await _cache.SetAsync(cacheKey, dto, TimeSpan.FromMinutes(5));

            return new ResponseObject<DTO_Voucher>(
                StatusCodes.Status200OK,
                "Tra cứu mã giảm giá thành công.",
                dto);
        }

        private static DTO_Voucher MapToDto(Voucher v)
        {
            var (title, desc, badge) = v.Code.ToUpperInvariant() switch
            {
                "GARDEN10" => (
                    "Giảm 10% Đơn Hàng Hạt Giống & Vật Tư",
                    "Áp dụng cho toàn bộ hạt giống F1, đất sạch Namix và phân bón hữu cơ.",
                    "Ưu đãi thành viên"
                ),
                "FREESHIP30" => (
                    "Miễn Phí Vận Chuyển Tối Đa 30.000đ",
                    "Hỗ trợ phí giao hàng toàn quốc cho đơn hàng từ 199.000đ.",
                    "Freeship Xtra"
                ),
                "NAMIX50K" => (
                    "Giảm 50.000đ Combo Đất & Phân Vi Sinh",
                    "Dành cho đơn hàng mua combo giá thể đất sạch, mụn dừa và phân trùn quế.",
                    "Combo Nhà Vườn"
                ),
                "NEWGARDEN20" => (
                    "Giảm 20% Đơn Đầu Tiên Khách Hàng Mới",
                    "Chào mừng nông gia mới gia nhập hệ sinh thái Gardeners Vietnam.",
                    "Độc quyền"
                ),
                "HARVEST100K" => (
                    "Giảm Ngay 100.000đ Đơn Vật Tư Lớn",
                    "Áp dụng cho đơn hàng thiết kế giàn sân thượng hoặc chậu thông minh từ 800.000đ.",
                    "Siêu Sale"
                ),
                _ => (
                    v.DiscountType == "Percent"
                        ? $"Giảm {v.DiscountValue:0}% Giá Trị Đơn Hàng"
                        : $"Giảm {v.DiscountValue:N0}đ Trực Tiếp",
                    $"Áp dụng cho đơn hàng từ {v.MinOrderValue:N0}đ tại cửa hàng Gardeners.",
                    "Voucher"
                )
            };

            return new DTO_Voucher
            {
                Id = v.Id,
                Code = v.Code,
                Title = title,
                Description = desc,
                DiscountType = v.DiscountType,
                DiscountValue = v.DiscountValue,
                MinOrderValue = v.MinOrderValue,
                MaxDiscountValue = v.MaxDiscountValue,
                StartDate = v.StartDate,
                EndDate = v.EndDate,
                IsExpired = v.IsExpired || v.EndDate < DateTime.UtcNow,
                BadgeText = badge
            };
        }

        private async Task EnsureSeedVouchersAsync()
        {
            if (await _context.Vouchers.AnyAsync()) return;

            var now = DateTime.UtcNow;
            var seedVouchers = new List<Voucher>
            {
                new Voucher
                {
                    Id = Guid.CreateVersion7(),
                    Code = "GARDEN10",
                    DiscountType = "Percent",
                    DiscountValue = 10m,
                    MinOrderValue = 150000m,
                    MaxDiscountValue = 50000m,
                    StartDate = now.AddDays(-10),
                    EndDate = now.AddDays(30),
                    IsExpired = false
                },
                new Voucher
                {
                    Id = Guid.CreateVersion7(),
                    Code = "FREESHIP30",
                    DiscountType = "FreeShip",
                    DiscountValue = 30000m,
                    MinOrderValue = 199000m,
                    MaxDiscountValue = 30000m,
                    StartDate = now.AddDays(-5),
                    EndDate = now.AddDays(25),
                    IsExpired = false
                },
                new Voucher
                {
                    Id = Guid.CreateVersion7(),
                    Code = "NAMIX50K",
                    DiscountType = "FixedAmount",
                    DiscountValue = 50000m,
                    MinOrderValue = 350000m,
                    MaxDiscountValue = 50000m,
                    StartDate = now.AddDays(-7),
                    EndDate = now.AddDays(20),
                    IsExpired = false
                },
                new Voucher
                {
                    Id = Guid.CreateVersion7(),
                    Code = "NEWGARDEN20",
                    DiscountType = "Percent",
                    DiscountValue = 20m,
                    MinOrderValue = 200000m,
                    MaxDiscountValue = 80000m,
                    StartDate = now.AddDays(-3),
                    EndDate = now.AddDays(45),
                    IsExpired = false
                },
                new Voucher
                {
                    Id = Guid.CreateVersion7(),
                    Code = "HARVEST100K",
                    DiscountType = "FixedAmount",
                    DiscountValue = 100000m,
                    MinOrderValue = 800000m,
                    MaxDiscountValue = 100000m,
                    StartDate = now.AddDays(-2),
                    EndDate = now.AddDays(15),
                    IsExpired = false
                }
            };

            await _context.Vouchers.AddRangeAsync(seedVouchers);
            await _context.SaveChangesAsync();
        }

        // =========================================================================
        // ADMIN: QUẢN LÝ VOUCHER
        // =========================================================================

        public async Task<AdminServiceResult> GetAllVouchersAdminAsync()
        {
            var vouchers = await _context.Vouchers
                .AsNoTracking()
                .OrderByDescending(v => v.StartDate)
                .Select(v => new
                {
                    id = v.Id.ToString(),
                    code = v.Code,
                    title = $"Giảm {v.DiscountValue}" + (v.DiscountType == "Percent" ? "%" : "đ"),
                    description = $"Áp dụng đơn từ {v.MinOrderValue:N0}đ (tối đa {v.MaxDiscountValue:N0}đ)",
                    discountType = v.DiscountType,
                    discountValue = v.DiscountValue,
                    minOrderValue = v.MinOrderValue,
                    maxDiscountValue = v.MaxDiscountValue,
                    startDate = v.StartDate.ToString("yyyy-MM-dd"),
                    endDate = v.EndDate.ToString("yyyy-MM-dd"),
                    isExpired = v.IsExpired || v.EndDate < DateTime.UtcNow,
                    usedCount = v.Orders.Count,
                    badgeText = (v.IsExpired || v.EndDate < DateTime.UtcNow) ? "Hết hạn" : "Đang chạy"
                })
                .ToListAsync();

            return AdminResponseHelper.Ok(vouchers);
        }

        public async Task<AdminServiceResult> CreateVoucherAsync(VoucherUpsertDto dto)
        {
            if (string.IsNullOrWhiteSpace(dto.Code))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Mã voucher không được để trống."));

            var codeUpper = dto.Code.Trim().ToUpper();
            if (await _context.Vouchers.AnyAsync(v => v.Code.ToUpper() == codeUpper))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError($"Mã voucher \"{codeUpper}\" đã tồn tại trên hệ thống."));

            var voucher = new Voucher
            {
                Code = codeUpper,
                DiscountType = dto.DiscountType ?? "Percent",
                DiscountValue = Math.Max(0, dto.DiscountValue),
                MinOrderValue = Math.Max(0, dto.MinOrderValue),
                MaxDiscountValue = Math.Max(0, dto.MaxDiscountValue),
                StartDate = dto.StartDate,
                EndDate = dto.EndDate,
                IsExpired = dto.IsExpired
            };

            _context.Vouchers.Add(voucher);
            await _context.SaveChangesAsync();
            await InvalidateVoucherCacheAsync();

            return AdminResponseHelper.Ok(new { success = true, data = voucher });
        }

        public async Task<AdminServiceResult> UpdateVoucherAsync(Guid id, VoucherUpsertDto dto)
        {
            var voucher = await _context.Vouchers.FirstOrDefaultAsync(v => v.Id == id);
            if (voucher == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("voucher"));

            if (string.IsNullOrWhiteSpace(dto.Code))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError("Mã voucher không được để trống."));

            var codeUpper = dto.Code.Trim().ToUpper();
            if (await _context.Vouchers.AnyAsync(v => v.Id != id && v.Code.ToUpper() == codeUpper))
                return AdminResponseHelper.Bad(AdminResponseHelper.ValidationError($"Mã voucher \"{codeUpper}\" đã được sử dụng."));

            voucher.Code = codeUpper;
            voucher.DiscountType = dto.DiscountType ?? "Percent";
            voucher.DiscountValue = Math.Max(0, dto.DiscountValue);
            voucher.MinOrderValue = Math.Max(0, dto.MinOrderValue);
            voucher.MaxDiscountValue = Math.Max(0, dto.MaxDiscountValue);
            voucher.StartDate = dto.StartDate;
            voucher.EndDate = dto.EndDate;
            voucher.IsExpired = dto.IsExpired;

            await _context.SaveChangesAsync();
            await InvalidateVoucherCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, data = voucher });
        }

        public async Task<AdminServiceResult> DeleteVoucherAsync(Guid id)
        {
            var voucher = await _context.Vouchers.FirstOrDefaultAsync(v => v.Id == id);
            if (voucher == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("voucher"));

            var orderCount = await _context.Orders.CountAsync(o => o.VoucherId == id);
            if (orderCount > 0)
            {
                return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                    $"Không thể xóa voucher \"{voucher.Code}\" vì đang được áp dụng trong {orderCount} đơn hàng. Bạn có thể chuyển voucher sang trạng thái 'Hết hạn' thay vì xóa.",
                    "Vouchers", "FK_Orders_Vouchers"));
            }

            _context.Vouchers.Remove(voucher);
            await _context.SaveChangesAsync();
            await InvalidateVoucherCacheAsync();
            return AdminResponseHelper.Ok(new { success = true, message = $"Đã xóa voucher \"{voucher.Code}\"." });
        }
    }
}

