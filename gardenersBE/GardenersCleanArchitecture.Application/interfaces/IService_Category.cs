using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Category
    {
        Task<List<DTO_Category>> GetCategoriesAsync(string? keyword = null);
        Task<DTO_Category?> GetCategoryByIdAsync(Guid id);

        // Admin
        Task<AdminServiceResult> CreateCategoryAsync(CategoryUpsertDto dto);
        Task<AdminServiceResult> UpdateCategoryAsync(Guid id, CategoryUpsertDto dto);
        Task<AdminServiceResult> DeleteCategoryAsync(Guid id);
        Task<AdminServiceResult> ValidateCategoriesImportAsync(List<CategoryImportRow>? rows);
        Task<AdminServiceResult> ImportCategoriesAsync(List<CategoryImportRow>? rows);
    }
}
