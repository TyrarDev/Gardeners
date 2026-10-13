using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using System;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Order
    {
        Task<ResponseKeysetPagination<OrderHistoryDto>> GetOrderHistoryKeysetAsync(Guid? userId, KeysetPaginationRequest request);
    }
}
