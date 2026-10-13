using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.Requests;
using GardenersCleanArchitecture.Application.Responses;
using System;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Garden
    {
        Task<ResponseKeysetPagination<GardenCropDto>> GetGardenCropsKeysetAsync(Guid? userId, KeysetPaginationRequest request);
    }
}
