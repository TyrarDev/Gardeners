using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Infrastructure.Helper;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Order : IService_Order
    {
        private readonly AppDbContext _context;

        public Service_Order(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ResponseKeysetPagination<OrderHistoryDto>> GetOrderHistoryKeysetAsync(Guid? userId, KeysetPaginationRequest request)
        {
            // Tự động kiểm tra và tạo dữ liệu mẫu phong phú nếu bảng Orders chưa có dữ liệu
            await EnsureSeedOrdersAsync(userId);

            var pageSize = Math.Clamp(request.PageSize, 1, 50);
            var cursorData = KeysetCursorHelper.ParseCursor(request.Cursor);

            var query = _context.Orders.AsNoTracking();

            if (userId.HasValue)
            {
                var userOrdersCount = await _context.Orders.CountAsync(o => o.UserId == userId.Value);
                if (userOrdersCount > 0)
                {
                    query = query.Where(o => o.UserId == userId.Value);
                }
            }

            var totalCount = await query.CountAsync();

            List<Order> rawItems;

            if (cursorData.HasValue)
            {
                var (cursorTime, cursorId) = cursorData.Value;

                if (request.Backward)
                {
                    // Lùi về trang trước (những hóa đơn mới hơn cursor):
                    // CreateOrder > cursorTime HOẶC (CreateOrder == cursorTime VÀ Id > cursorId)
                    rawItems = await query
                        .Where(o => o.CreateOrder > cursorTime || (o.CreateOrder == cursorTime && o.Id.CompareTo(cursorId) > 0))
                        .OrderBy(o => o.CreateOrder)
                        .ThenBy(o => o.Id)
                        .Take(pageSize + 1)
                        .ToListAsync();
                }
                else
                {
                    // Tiến tới trang sau (những hóa đơn cũ hơn cursor):
                    // CreateOrder < cursorTime HOẶC (CreateOrder == cursorTime VÀ Id < cursorId)
                    rawItems = await query
                        .Where(o => o.CreateOrder < cursorTime || (o.CreateOrder == cursorTime && o.Id.CompareTo(cursorId) < 0))
                        .OrderByDescending(o => o.CreateOrder)
                        .ThenByDescending(o => o.Id)
                        .Take(pageSize + 1)
                        .ToListAsync();
                }
            }
            else
            {
                // Trang đầu tiên: Lấy các đơn mới nhất
                rawItems = await query
                    .OrderByDescending(o => o.CreateOrder)
                    .ThenByDescending(o => o.Id)
                    .Take(pageSize + 1)
                    .ToListAsync();
            }

            bool hasMore = rawItems.Count > pageSize;
            var pageItems = rawItems.Take(pageSize).ToList();

            if (request.Backward)
            {
                // Đảo ngược lại để danh sách luôn hiển thị theo thứ tự mới nhất -> cũ nhất
                pageItems.Reverse();
            }

            string? nextCursor = null;
            string? prevCursor = null;
            bool hasNext = false;
            bool hasPrev = false;

            if (pageItems.Count > 0)
            {
                var firstItem = pageItems.First();
                var lastItem = pageItems.Last();

                if (cursorData.HasValue)
                {
                    if (request.Backward)
                    {
                        hasPrev = hasMore;
                        hasNext = true;
                    }
                    else
                    {
                        hasPrev = true;
                        hasNext = hasMore;
                    }
                }
                else
                {
                    hasPrev = false;
                    hasNext = hasMore;
                }

                if (hasNext)
                {
                    nextCursor = KeysetCursorHelper.CreateCursor(lastItem.CreateOrder, lastItem.Id);
                }

                if (hasPrev)
                {
                    prevCursor = KeysetCursorHelper.CreateCursor(firstItem.CreateOrder, firstItem.Id);
                }
            }

            return new ResponseKeysetPagination<OrderHistoryDto>
            {
                Items = pageItems.Select(MapToDto).ToList(),
                PageSize = pageSize,
                HasNextPage = hasNext,
                HasPreviousPage = hasPrev,
                NextCursor = nextCursor,
                PreviousCursor = prevCursor,
                TotalCount = totalCount
            };
        }

        private static OrderHistoryDto MapToDto(Order o)
        {
            return new OrderHistoryDto
            {
                Id = o.Id,
                OrderCode = o.OrderCode,
                CreateOrder = o.CreateOrder,
                TotalAmount = o.TotalAmount,
                ItemsSummary = string.IsNullOrWhiteSpace(o.OrderNote) ? "Sản phẩm vật tư nông nghiệp & hạt giống F1" : o.OrderNote,
                PaymentMethod = o.PaymentMethod,
                PaymentStatus = o.PaymentStatus,
                OrderStatus = o.OrderStatus
            };
        }

        private async Task EnsureSeedOrdersAsync(Guid? targetUserId)
        {
            if (await _context.Orders.AnyAsync()) return;

            var defaultUserId = targetUserId ?? Guid.Parse("33333333-0000-0000-0000-000000000002");

            var sampleOrders = new List<Order>
            {
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0891",
                    OrderNote = "Bộ 5 gói Hạt Giống Ớt Chỉ Thiên F1 + Phân Bón Hữu Cơ Trùn Quế",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 450000m,
                    PaymentMethod = "VNPay QR",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "VNP14892019",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-2),
                    PaidAt = DateTime.UtcNow.AddDays(-2)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0850",
                    OrderNote = "Combo 3 Chậu Nhựa Thông Minh Chống Ngập + Đĩa Lót 30cm",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 390000m,
                    PaymentMethod = "Ví MoMo",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "MOMO8910283",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-6),
                    PaidAt = DateTime.UtcNow.AddDays(-6)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0742",
                    OrderNote = "Hệ thống Van tưới thông minh Wi-Fi điều khiển qua Smartphone",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 1250000m,
                    PaymentMethod = "Thẻ ATM Nội địa",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "ATM91028471",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-14),
                    PaidAt = DateTime.UtcNow.AddDays(-14)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0690",
                    OrderNote = "Dịch chuối Humic ủ vi sinh đậm đặc 1L (2 chai) + Kéo tỉa cành Sk5 Nhật",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 580000m,
                    PaymentMethod = "VNPay QR",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "VNP81920491",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-21),
                    PaidAt = DateTime.UtcNow.AddDays(-21)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0511",
                    OrderNote = "Đất sạch hữu cơ vi sinh Tribat 20dm3 (3 bao) + Phân trùn quế",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 320000m,
                    PaymentMethod = "COD Tiền mặt",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "COD81920384",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-32),
                    PaidAt = DateTime.UtcNow.AddDays(-32)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0428",
                    OrderNote = "Bình xịt tưới cây áp lực cao 2L + Gói hạt giống Xà lách xoăn Lollo Bionda",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 195000m,
                    PaymentMethod = "Ví MoMo",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "MOMO4819203",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-45),
                    PaidAt = DateTime.UtcNow.AddDays(-45)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0355",
                    OrderNote = "Đất Akadama Nhật Bản nhập khẩu 14L + Đá Perlite trộn giá thể",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 670000m,
                    PaymentMethod = "Thẻ Quốc tế Visa/Master",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "VISA8192837",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-60),
                    PaidAt = DateTime.UtcNow.AddDays(-60)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0210",
                    OrderNote = "Hạt giống Cà chua bi Cherry F1 (3 gói) + Viên nén xơ dừa ươm hạt",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    TotalAmount = 145000m,
                    PaymentMethod = "VNPay QR",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "VNP39182741",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-80),
                    PaidAt = DateTime.UtcNow.AddDays(-80)
                }
            };

            await _context.Orders.AddRangeAsync(sampleOrders);
            await _context.SaveChangesAsync();
        }
    }
}
