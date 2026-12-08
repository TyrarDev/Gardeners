using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Infrastructure.Helper;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Order : IService_Order
    {
        private readonly AppDbContext _context;
        private readonly IConfiguration _configuration;
        private readonly ILogger<Service_Order> _logger;
        private readonly IOrderRealtimeNotifier? _orderNotifier;
        private readonly ICacheService? _cache;

        public Service_Order(
            AppDbContext context,
            IConfiguration configuration,
            ILogger<Service_Order> logger,
            IOrderRealtimeNotifier? orderNotifier = null,
            ICacheService? cache = null)
        {
            _context = context;
            _configuration = configuration;
            _logger = logger;
            _orderNotifier = orderNotifier;
            _cache = cache;
        }

        public async Task<ResponseKeysetPagination<OrderHistoryDto>> GetOrderHistoryKeysetAsync(
            Guid? userId,
            KeysetPaginationRequest request,
            string? status = null,
            string? keyword = null)
        {
            await EnsureSeedOrdersAsync(userId);

            var pageSize = Math.Clamp(request.PageSize, 1, 50);
            var cursorData = KeysetCursorHelper.ParseCursor(request.Cursor);

            var query = _context.Orders
                .AsNoTracking()
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.Product!)
                        .ThenInclude(p => p.ProductImages)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductVariant)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductPriceHistory)
                .AsQueryable();

            if (userId.HasValue)
            {
                var userOrdersCount = await _context.Orders.CountAsync(o => o.UserId == userId.Value);
                if (userOrdersCount > 0)
                {
                    query = query.Where(o => o.UserId == userId.Value);
                }
            }

            if (!string.IsNullOrWhiteSpace(status) && !status.Equals("all", StringComparison.OrdinalIgnoreCase))
            {
                query = query.Where(o => o.OrderStatus.ToLower() == status.Trim().ToLower());
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(o =>
                    o.OrderCode.ToLower().Contains(kw) ||
                    o.OrderNote.ToLower().Contains(kw) ||
                    o.ShipAddress.ToLower().Contains(kw));
            }

            var totalCount = await query.CountAsync();

            List<Order> rawItems;

            if (cursorData.HasValue)
            {
                var (cursorTime, cursorId) = cursorData.Value;

                if (request.Backward)
                {
                    rawItems = await query
                        .Where(o => o.CreateOrder > cursorTime || (o.CreateOrder == cursorTime && o.Id.CompareTo(cursorId) > 0))
                        .OrderBy(o => o.CreateOrder)
                        .ThenBy(o => o.Id)
                        .Take(pageSize + 1)
                        .ToListAsync();
                }
                else
                {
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

        public async Task<ResponseObject<OrderHistoryDto>> GetOrderByIdAsync(Guid id)
        {
            await EnsureSeedOrdersAsync(null);

            var order = await _context.Orders
                .AsNoTracking()
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.Product!)
                        .ThenInclude(p => p.ProductImages)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductVariant)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductPriceHistory)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return new ResponseObject<OrderHistoryDto>(
                    StatusCodes.Status404NotFound,
                    "Không tìm thấy đơn hàng yêu cầu.",
                    null);
            }

            return new ResponseObject<OrderHistoryDto>(
                StatusCodes.Status200OK,
                "Lấy thông tin chi tiết đơn hàng thành công.",
                MapToDto(order));
        }

        public async Task<ResponseObject<OrderHistoryDto>> UpdateOrderStatusAsync(Guid id, UpdateOrderStatusDto dto)
        {
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                    .ThenInclude(od => od.Product!)
                        .ThenInclude(p => p.ProductImages)
                .Include(o => o.OrderDetails)
                    .ThenInclude(od => od.ProductVariant)
                .Include(o => o.OrderDetails)
                    .ThenInclude(od => od.ProductPriceHistory)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null)
            {
                return new ResponseObject<OrderHistoryDto>(
                    StatusCodes.Status404NotFound,
                    "Không tìm thấy đơn hàng để cập nhật.",
                    null);
            }

            if (string.IsNullOrWhiteSpace(dto.OrderStatus))
            {
                return new ResponseObject<OrderHistoryDto>(
                    StatusCodes.Status400BadRequest,
                    "Trạng thái đơn hàng không hợp lệ.",
                    null);
            }

            var oldStatus = order.OrderStatus;
            order.OrderStatus = dto.OrderStatus.Trim();

            if (!string.IsNullOrWhiteSpace(dto.Reason))
            {
                var reasonLabel = order.OrderStatus.Equals("Đã hủy", StringComparison.OrdinalIgnoreCase)
                    ? "Lý do hủy đơn"
                    : "Lý do cập nhật";
                var noteEntry = $"[{reasonLabel}: {dto.Reason.Trim()}]";
                order.OrderNote = string.IsNullOrWhiteSpace(order.OrderNote)
                    ? noteEntry
                    : $"{order.OrderNote} | {noteEntry}";
            }

            // Nếu đơn hàng bị hủy: Hoàn lại số lượng tồn kho (Restock)
            if (order.OrderStatus.Equals("Đã hủy", StringComparison.OrdinalIgnoreCase) &&
                !oldStatus.Equals("Đã hủy", StringComparison.OrdinalIgnoreCase))
            {
                order.PaymentStatus = order.PaymentStatus == "Đã thanh toán" ? "Hoàn tiền" : "Đã hủy";

                foreach (var detail in order.OrderDetails)
                {
                    if (detail.ProductVariant != null)
                    {
                        detail.ProductVariant.StockQuantity += detail.Quantity;
                    }
                }
            }
            else if (order.OrderStatus.Equals("Hoàn thành", StringComparison.OrdinalIgnoreCase))
            {
                order.PaymentStatus = "Đã thanh toán";
                order.PaidAt ??= DateTime.UtcNow;
            }
            else if (order.OrderStatus.Contains("Trả hàng", StringComparison.OrdinalIgnoreCase) ||
                     order.OrderStatus.Contains("Hoàn tiền", StringComparison.OrdinalIgnoreCase))
            {
                order.PaymentStatus = "Chờ hoàn tiền";
            }

            await _context.SaveChangesAsync();
            if (_cache != null) await _cache.RemoveByPrefixAsync("products:");

            return new ResponseObject<OrderHistoryDto>(
                StatusCodes.Status200OK,
                $"Đã cập nhật trạng thái đơn hàng {order.OrderCode} sang '{order.OrderStatus}'.",
                MapToDto(order));
        }

        public async Task<ResponseObject<OrderHistoryDto>> CreateOrderAsync(Guid? userId, CreateOrderRequest request)
        {
            if (request == null || request.TotalAmount <= 0)
            {
                return new ResponseObject<OrderHistoryDto>(
                    StatusCodes.Status400BadRequest,
                    "Thông tin đơn hàng không hợp lệ.",
                    null);
            }

            var actualUserId = userId;
            if (!actualUserId.HasValue)
            {
                var existingUser = await _context.Users.FirstOrDefaultAsync();
                actualUserId = existingUser?.Id ?? Guid.NewGuid();
            }

            var orderCode = !string.IsNullOrWhiteSpace(request.OrderCode)
                ? request.OrderCode.Trim()
                : "GDN" + (DateTimeOffset.UtcNow.ToUnixTimeSeconds() % 1000000);

            var summary = request.Items.Count > 0
                ? string.Join(" + ", request.Items.Select(i => $"{i.ProductName} x{i.Quantity}"))
                : (request.OrderNote ?? "Đơn hàng Gardeners");

            var isPayOS = (request.PaymentMethod?.ToLower() == "payos");
            var paymentMethod = isPayOS ? "payOS VietQR" : "COD Tiền mặt";
            var paymentStatus = isPayOS ? "Chờ thanh toán" : "Thanh toán khi nhận hàng";
            var orderStatus = "Chờ xác nhận";

            // Lưu kèm thông tin người nhận vào OrderNote để khi thanh toán PayOS thành công vẫn lấy được chính xác email
            var contactPrefix = $"[Khách hàng: {request.RecipientName ?? "Quý khách"} | SĐT: {request.Phone ?? ""} | Email: {request.CustomerEmail ?? ""}]";
            var fullNote = $"{contactPrefix} {summary}";

            var order = new Order
            {
                UserId = actualUserId.Value,
                OrderCode = orderCode,
                OrderNote = fullNote,
                ShipAddress = string.IsNullOrWhiteSpace(request.ShipAddress) ? "Chưa cung cấp" : request.ShipAddress,
                ShipFee = request.ShipFee,
                Discount = request.Discount,
                TotalAmount = request.TotalAmount,
                PaymentMethod = paymentMethod,
                PaymentStatus = paymentStatus,
                OrderStatus = orderStatus,
                CreateOrder = DateTime.UtcNow,
                TransactionRef = string.Empty
            };

            // 1. Kiểm tra hợp lệ số lượng & kiểm tra đủ tồn kho cho TOÀN BỘ mặt hàng trước khi tạo đơn (chống bán lố / overselling)
            var resolvedItems = new List<(ProductVariant? Variant, int Quantity)>();
            var requestedByVariantId = new Dictionary<Guid, int>();

            foreach (var item in request.Items)
            {
                if (item.Quantity <= 0)
                {
                    return new ResponseObject<OrderHistoryDto>(
                        StatusCodes.Status400BadRequest,
                        $"Số lượng đặt mua của '{item.ProductName ?? "sản phẩm"}' phải lớn hơn 0.",
                        null);
                }

                ProductVariant? variant = null;

                if (item.ProductId.HasValue)
                {
                    variant = await _context.ProductVariants
                        .Include(v => v.Product!)
                            .ThenInclude(p => p.ProductImages)
                        .FirstOrDefaultAsync(v => v.ProductId == item.ProductId.Value &&
                            (string.IsNullOrEmpty(item.VariantName) || v.VariantName.ToLower() == item.VariantName.ToLower()));

                    variant ??= await _context.ProductVariants
                        .Include(v => v.Product!)
                            .ThenInclude(p => p.ProductImages)
                        .FirstOrDefaultAsync(v => v.ProductId == item.ProductId.Value);
                }

                if (variant == null && !string.IsNullOrWhiteSpace(item.ProductName))
                {
                    var pName = item.ProductName.Trim().ToLower();
                    variant = await _context.ProductVariants
                        .Include(v => v.Product!)
                            .ThenInclude(p => p.ProductImages)
                        .FirstOrDefaultAsync(v => v.Product != null && v.Product.Name.ToLower() == pName);
                }

                if (variant != null)
                {
                    var cumulativeQty = requestedByVariantId.GetValueOrDefault(variant.Id, 0) + item.Quantity;
                    requestedByVariantId[variant.Id] = cumulativeQty;

                    var displayName = variant.Product?.Name ?? item.ProductName ?? "Sản phẩm";
                    var variantLabel = !string.IsNullOrWhiteSpace(variant.VariantName) ? $" ({variant.VariantName})" : "";

                    if (variant.StockQuantity <= 0)
                    {
                        return new ResponseObject<OrderHistoryDto>(
                            StatusCodes.Status400BadRequest,
                            $"Sản phẩm '{displayName}'{variantLabel} hiện đã hết hàng.",
                            null);
                    }

                    if (variant.StockQuantity < cumulativeQty)
                    {
                        return new ResponseObject<OrderHistoryDto>(
                            StatusCodes.Status400BadRequest,
                            $"Sản phẩm '{displayName}'{variantLabel} chỉ còn {variant.StockQuantity} sản phẩm trong kho (bạn đang đặt {cumulativeQty}).",
                            null);
                    }
                }

                resolvedItems.Add((variant, item.Quantity));
            }

            // 2. Tất cả mặt hàng đều đủ tồn kho -> Tạo Order, OrderDetail và trừ kho thực tế (Inventory Deduction)
            await _context.Orders.AddAsync(order);

            foreach (var (variant, qtyToDeduct) in resolvedItems)
            {
                if (variant != null)
                {
                    variant.StockQuantity -= qtyToDeduct;

                    var currentPriceHistory = await _context.ProductPriceHistories
                        .Where(ph => ph.ProductVariantId == variant.Id && ph.EndDate == null)
                        .OrderByDescending(ph => ph.StartDate)
                        .FirstOrDefaultAsync();

                    var orderDetail = new OrderDetail
                    {
                        OrderId = order.Id,
                        ProductId = variant.ProductId,
                        ProductVariantId = variant.Id,
                        Quantity = qtyToDeduct,
                        ProductPriceHistoryId = currentPriceHistory?.Id,
                        Product = variant.Product,
                        ProductVariant = variant,
                        ProductPriceHistory = currentPriceHistory
                    };
                    order.OrderDetails.Add(orderDetail);
                    await _context.OrderDetails.AddAsync(orderDetail);
                }
            }

            await _context.SaveChangesAsync();
            if (_cache != null) await _cache.RemoveByPrefixAsync("products:");

            // Tự động gửi email xác nhận đặt hàng thành công tới khách hàng
            // LƯU Ý QUAN TRỌNG:
            // - Đơn COD: Gửi email ngay vì khách đã hoàn tất đặt hàng thành công.
            // - Đơn PayOS: TUYỆT ĐỐI KHÔNG GỬI Ở ĐÂY vì khách mới chỉ chuyển sang trang thanh toán, CHƯA quét mã và CHƯA thanh toán!
            //   Đơn PayOS chỉ gửi email khi PayOS xác nhận đã thanh toán tại Service_PayOS.MarkOrderAsPaidAsync.
            if (!isPayOS)
            {
                try
                {
                    var customerEmail = !string.IsNullOrWhiteSpace(request.CustomerEmail)
                        ? request.CustomerEmail.Trim()
                        : (await _context.Users.Where(u => u.Id == actualUserId.Value).Select(u => u.Email).FirstOrDefaultAsync());

                    if (!string.IsNullOrWhiteSpace(customerEmail) && customerEmail.Contains('@'))
                    {
                        var recipientName = !string.IsNullOrWhiteSpace(request.RecipientName)
                            ? request.RecipientName.Trim()
                            : "Quý khách hàng";

                        OrderEmailHelper.SendOrderConfirmationEmailInBackground(
                            _configuration,
                            _logger,
                            customerEmail,
                            recipientName,
                            order.OrderCode,
                            order.TotalAmount,
                            order.PaymentMethod,
                            order.PaymentStatus,
                            order.ShipAddress,
                            request.Phone ?? string.Empty,
                            request.Items);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Lỗi kích hoạt gửi email cho đơn hàng COD {OrderCode}", order.OrderCode);
                }
            }

            return new ResponseObject<OrderHistoryDto>(
                StatusCodes.Status201Created,
                $"Tạo đơn hàng {order.OrderCode} thành công.",
                MapToDto(order));
        }

        private static string StripContactPrefix(string? note)
        {
            if (string.IsNullOrWhiteSpace(note)) return string.Empty;
            return Regex.Replace(note, @"^\s*\[Khách hàng:[^\]]*\]\s*", string.Empty, RegexOptions.IgnoreCase).Trim();
        }

        private static OrderHistoryDto MapToDto(Order o)
        {
            var cleanedNote = StripContactPrefix(o.OrderNote);
            var summary = string.IsNullOrWhiteSpace(cleanedNote)
                ? "Sản phẩm vật tư nông nghiệp & hạt giống F1"
                : cleanedNote;

            List<OrderItemDto> mappedItems;

            if (o.OrderDetails != null && o.OrderDetails.Count > 0)
            {
                mappedItems = o.OrderDetails.Select((d, idx) =>
                {
                    var mainImage = d.Product?.ProductImages?
                        .OrderByDescending(img => img.IsMain)
                        .ThenBy(img => img.SortOrder)
                        .Select(img => img.ImageUrl)
                        .FirstOrDefault(url => !string.IsNullOrWhiteSpace(url));

                    var unitPrice = d.ProductPriceHistory?.Price
                        ?? d.ProductVariant?.Price
                        ?? 0m;

                    return new OrderItemDto
                    {
                        ProductName = d.Product?.Name ?? "Vật tư nông nghiệp",
                        VariantName = !string.IsNullOrWhiteSpace(d.ProductVariant?.VariantName)
                            ? d.ProductVariant!.VariantName
                            : "Tiêu chuẩn",
                        Quantity = Math.Max(1, d.Quantity),
                        UnitPrice = unitPrice,
                        ImageUrl = !string.IsNullOrWhiteSpace(mainImage)
                            ? mainImage!
                            : (idx % 2 == 0
                                ? "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80"
                                : "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&auto=format&fit=crop&q=80")
                    };
                }).ToList();

                summary = string.Join(" + ", mappedItems.Select(i => $"{i.ProductName} x{i.Quantity}"));
            }
            else
            {
                var parts = summary.Split('+', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
                mappedItems = parts.Select((part, idx) =>
                {
                    var qty = 1;
                    var cleanPartName = part;
                    var qtyMatch = Regex.Match(part, @"\s+x(\d+)\s*$", RegexOptions.IgnoreCase);
                    if (qtyMatch.Success && int.TryParse(qtyMatch.Groups[1].Value, out var parsedQty) && parsedQty > 0)
                    {
                        qty = parsedQty;
                        cleanPartName = part.Substring(0, qtyMatch.Index).Trim();
                    }

                    return new OrderItemDto
                    {
                        ProductName = cleanPartName,
                        VariantName = idx == 0 ? "Tiêu chuẩn nhà vườn" : "Gói tiết kiệm",
                        Quantity = qty,
                        UnitPrice = parts.Length == 1
                            ? Math.Max(0, (o.TotalAmount - o.ShipFee + o.Discount) / qty)
                            : (idx == 0 ? Math.Max(0, o.TotalAmount * 0.65m / qty) : Math.Max(0, o.TotalAmount * 0.35m / qty)),
                        ImageUrl = idx % 2 == 0
                            ? "https://images.unsplash.com/photo-1592841200221-a6898f307baa?w=400&auto=format&fit=crop&q=80"
                            : "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=400&auto=format&fit=crop&q=80"
                    };
                }).ToList();
            }

            return new OrderHistoryDto
            {
                Id = o.Id,
                OrderCode = o.OrderCode,
                CreateOrder = o.CreateOrder,
                PaidAt = o.PaidAt,
                ShipFee = o.ShipFee,
                Discount = o.Discount,
                TotalAmount = o.TotalAmount,
                ShipAddress = string.IsNullOrWhiteSpace(o.ShipAddress) ? "Ninh Kiều, TP. Cần Thơ" : o.ShipAddress,
                ItemsSummary = summary,
                PaymentMethod = o.PaymentMethod,
                PaymentStatus = o.PaymentStatus,
                TransactionRef = o.TransactionRef,
                OrderStatus = o.OrderStatus,
                Items = mappedItems
            };
        }

        private async Task EnsureSeedOrdersAsync(Guid? targetUserId)
        {
            if (await _context.Orders.AnyAsync()) return;

            var defaultUserId = targetUserId ?? GardenersCleanArchitecture.Domain.Common.UuidV7.CreateDeterministic("User_CustomerA");

            var sampleOrders = new List<Order>
            {
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0912",
                    OrderNote = "Combo Hạt giống Cà chua bi Cherry F1 + Chậu nhựa thông minh tự dưỡng",
                    ShipAddress = "123 Đường Nông Nghiệp Xanh, Quận 7, TP. Hồ Chí Minh",
                    ShipFee = 0m,
                    Discount = 30000m,
                    TotalAmount = 385000m,
                    PaymentMethod = "VNPay QR",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "VNP99201824",
                    OrderStatus = "Đang giao",
                    CreateOrder = DateTime.UtcNow.AddHours(-8),
                    PaidAt = DateTime.UtcNow.AddHours(-8)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0905",
                    OrderNote = "Đất sạch hữu cơ Namix 20L + Dịch chuối Humic kích rễ hoa hồng",
                    ShipAddress = "Số 45 Nguyễn Văn Cừ, Ninh Kiều, Cần Thơ",
                    ShipFee = 30000m,
                    Discount = 0m,
                    TotalAmount = 265000m,
                    PaymentMethod = "COD Tiền mặt",
                    PaymentStatus = "Chờ thanh toán",
                    TransactionRef = "COD77482910",
                    OrderStatus = "Chờ xác nhận",
                    CreateOrder = DateTime.UtcNow.AddDays(-1)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0891",
                    OrderNote = "Bộ 5 gói Hạt Giống Ớt Chỉ Thiên F1 + Phân Bón Hữu Cơ Trùn Quế",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    ShipFee = 0m,
                    Discount = 45000m,
                    TotalAmount = 450000m,
                    PaymentMethod = "VNPay QR",
                    PaymentStatus = "Đã thanh toán",
                    TransactionRef = "VNP14892019",
                    OrderStatus = "Hoàn thành",
                    CreateOrder = DateTime.UtcNow.AddDays(-3),
                    PaidAt = DateTime.UtcNow.AddDays(-3)
                },
                new Order
                {
                    Id = Guid.CreateVersion7(),
                    UserId = defaultUserId,
                    OrderCode = "INV-2026-0850",
                    OrderNote = "Combo 3 Chậu Nhựa Thông Minh Chống Ngập + Đĩa Lót 30cm",
                    ShipAddress = "Ninh Kiều, Cần Thơ",
                    ShipFee = 0m,
                    Discount = 20000m,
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
                    ShipFee = 0m,
                    Discount = 100000m,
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
                    ShipFee = 0m,
                    Discount = 0m,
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
                    ShipFee = 30000m,
                    Discount = 0m,
                    TotalAmount = 320000m,
                    PaymentMethod = "COD Tiền mặt",
                    PaymentStatus = "Đã hủy",
                    TransactionRef = "COD81920384",
                    OrderStatus = "Đã hủy",
                    CreateOrder = DateTime.UtcNow.AddDays(-32)
                }
            };

            await _context.Orders.AddRangeAsync(sampleOrders);
            await _context.SaveChangesAsync();
            if (_cache != null) await _cache.RemoveByPrefixAsync("products:");
        }

        // =========================================================================
        // ADMIN: QUẢN LÝ ĐƠN HÀNG TOÀN DIỆN
        // =========================================================================

        public async Task<AdminServiceResult> GetAllOrdersAdminAsync(string? status = null, string? keyword = null, int page = 1, int pageSize = 50)
        {
            page = Math.Max(1, page);
            pageSize = Math.Clamp(pageSize, 1, 200);

            var query = _context.Orders
                .AsNoTracking()
                .Include(o => o.User)
                .Include(o => o.Voucher)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.Product)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductVariant)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductPriceHistory)
                .AsQueryable();

            if (!string.IsNullOrWhiteSpace(status))
            {
                var s = status.Trim();
                query = query.Where(o => o.OrderStatus.ToLower() == s.ToLower() || o.PaymentStatus.ToLower() == s.ToLower());
            }

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(o => o.OrderCode.ToLower().Contains(kw)
                    || (o.User != null && ((o.User.FullName != null && o.User.FullName.ToLower().Contains(kw))
                        || (o.User.Email != null && o.User.Email.ToLower().Contains(kw))
                        || (o.User.Phone != null && o.User.Phone.Contains(kw)))));
            }

            var total = await query.CountAsync();
            var orders = await query
                .OrderByDescending(o => o.CreateOrder)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(o => new
                {
                    id = o.Id.ToString(),
                    orderCode = o.OrderCode,
                    customer = o.User != null ? (o.User.FullName ?? o.User.Email ?? "Khách vãng lai") : "Khách vãng lai",
                    customerEmail = o.User != null ? o.User.Email : "",
                    customerPhone = o.User != null ? o.User.Phone : "",
                    shippingAddress = o.ShipAddress,
                    totalAmount = o.TotalAmount,
                    shipFee = o.ShipFee,
                    discount = o.Discount,
                    voucherCode = o.Voucher != null ? o.Voucher.Code : null,
                    paymentMethod = o.PaymentMethod,
                    paymentStatus = o.PaymentStatus,
                    status = o.OrderStatus,
                    createdAt = o.CreateOrder.ToString("yyyy-MM-dd HH:mm:ss"),
                    paidAt = o.PaidAt.HasValue ? o.PaidAt.Value.ToString("yyyy-MM-dd HH:mm:ss") : null,
                    itemCount = o.OrderDetails.Count,
                    items = o.OrderDetails.Select(d => new
                    {
                        productId = d.ProductId.ToString(),
                        productName = d.Product != null ? d.Product.Name : "Vật tư nông nghiệp",
                        variantName = d.ProductVariant != null ? d.ProductVariant.VariantName : "Mặc định",
                        quantity = d.Quantity,
                        unitPrice = d.ProductPriceHistory != null
                            ? d.ProductPriceHistory.Price
                            : (d.ProductVariant != null ? d.ProductVariant.Price : 0m),
                        totalPrice = (d.ProductPriceHistory != null
                            ? d.ProductPriceHistory.Price
                            : (d.ProductVariant != null ? d.ProductVariant.Price : 0m)) * d.Quantity
                    }).ToList()
                })
                .ToListAsync();

            return AdminResponseHelper.Ok(new { total, page, pageSize, items = orders });
        }

        public async Task<AdminServiceResult> UpdateOrderStatusAdminAsync(Guid id, OrderStatusUpdateDto dto)
        {
            var order = await _context.Orders.FirstOrDefaultAsync(o => o.Id == id);
            if (order == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("đơn hàng"));

            if (!string.IsNullOrWhiteSpace(dto.OrderStatus))
            {
                order.OrderStatus = dto.OrderStatus.Trim();
            }

            if (!string.IsNullOrWhiteSpace(dto.PaymentStatus))
            {
                order.PaymentStatus = dto.PaymentStatus.Trim();
                if (order.PaymentStatus.Equals("Paid", StringComparison.OrdinalIgnoreCase) && !order.PaidAt.HasValue)
                {
                    order.PaidAt = DateTime.UtcNow;
                }
            }

            await _context.SaveChangesAsync();
            if (_cache != null) await _cache.RemoveByPrefixAsync("products:");

            if (order.UserId != Guid.Empty && _orderNotifier != null)
            {
                try
                {
                    await _orderNotifier.NotifyOrderStatusChangedAsync(
                        order.UserId,
                        order.Id,
                        order.OrderCode,
                        order.OrderStatus,
                        order.PaymentStatus);
                }
                catch (Exception ex)
                {
                    _logger.LogWarning(ex, "Không thể phát thông báo realtime trạng thái đơn hàng {OrderCode}", order.OrderCode);
                }
            }

            return AdminResponseHelper.Ok(new { success = true, message = $"Đã cập nhật trạng thái đơn hàng {order.OrderCode}." });
        }

        public async Task<AdminServiceResult> DeleteOrderAdminAsync(Guid id)
        {
            var order = await _context.Orders
                .Include(o => o.OrderDetails)
                .FirstOrDefaultAsync(o => o.Id == id);

            if (order == null) return AdminResponseHelper.NotFound(AdminResponseHelper.NotFoundBody("đơn hàng"));

            if (order.OrderStatus.Equals("Completed", StringComparison.OrdinalIgnoreCase) ||
                order.OrderStatus.Equals("Delivered", StringComparison.OrdinalIgnoreCase))
            {
                return AdminResponseHelper.Bad(AdminResponseHelper.FkBody(
                    $"Không thể xóa đơn hàng \"{order.OrderCode}\" vì đơn hàng này đã được giao thành công và hoàn tất giao dịch tài chính. Hãy chọn trạng thái Hủy đơn thay vì xóa bản ghi.",
                    "Orders", "CK_Orders_Completed"));
            }

            _context.OrderDetails.RemoveRange(order.OrderDetails);
            _context.Orders.Remove(order);
            await _context.SaveChangesAsync();
            if (_cache != null) await _cache.RemoveByPrefixAsync("products:");

            return AdminResponseHelper.Ok(new { success = true, message = $"Đã xóa đơn hàng {order.OrderCode}." });
        }
    }
}
