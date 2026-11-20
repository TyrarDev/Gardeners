using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.Responses;
using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Guide
    {
        Task<ResponseObject<List<DTO_Guide>>> GetGuidesAsync(string? category = null, string? keyword = null);
        Task<ResponseObject<DTO_Guide>> GetGuideByIdAsync(Guid id);

        // Admin
        Task<AdminServiceResult> GetAllGuidesAdminAsync();
        Task<AdminServiceResult> CreateGuideAsync(GuideUpsertDto dto);
        Task<AdminServiceResult> UpdateGuideAsync(Guid id, GuideUpsertDto dto);
        Task<AdminServiceResult> DeleteGuideAsync(Guid id);
    }
}

