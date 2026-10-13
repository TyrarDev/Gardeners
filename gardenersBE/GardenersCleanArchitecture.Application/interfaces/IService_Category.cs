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
    }
}
