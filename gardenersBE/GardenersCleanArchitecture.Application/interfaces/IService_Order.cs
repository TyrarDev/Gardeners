using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using System;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IOrderRealtimeNotifier
    {
        Task NotifyOrderStatusChangedAsync(
            Guid userId,
            Guid orderId,
            string orderCode,
            string orderStatus,
            string paymentStatus);
    }

    public interface IService_Order
    {
        Task<ResponseKeysetPagination<OrderHistoryDto>> GetOrderHistoryKeysetAsync(
            Guid? userId,
            KeysetPaginationRequest request,
            string? status = null,
            string? keyword = null);

        Task<ResponseObject<OrderHistoryDto>> GetOrderByIdAsync(Guid id);

        Task<ResponseObject<OrderHistoryDto>> CreateOrderAsync(Guid? userId, CreateOrderRequest request);

        Task<ResponseObject<OrderHistoryDto>> UpdateOrderStatusAsync(Guid id, UpdateOrderStatusDto dto);

        // Admin
        Task<AdminServiceResult> GetAllOrdersAdminAsync(string? status = null, string? keyword = null, int page = 1, int pageSize = 50);
        Task<AdminServiceResult> UpdateOrderStatusAdminAsync(Guid id, OrderStatusUpdateDto dto);
        Task<AdminServiceResult> DeleteOrderAdminAsync(Guid id);
    }
}
