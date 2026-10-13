using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Application.Converters;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Persistence.DBContext;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_Category : IService_Category
    {
        private readonly AppDbContext _context;

        public Service_Category(AppDbContext context)
        {
            _context = context;
        }

        public async Task<List<DTO_Category>> GetCategoriesAsync(string? keyword = null)
        {
            var query = _context.Categories
                .AsNoTracking()
                .Include(c => c.SubCategories)
                .Where(c => c.ParentId == null);

            if (!string.IsNullOrWhiteSpace(keyword))
            {
                var kw = keyword.Trim().ToLower();
                query = query.Where(c => c.Name.ToLower().Contains(kw));
            }

            var categories = await query.ToListAsync();
            return categories.ToDtoList();
        }

        public async Task<DTO_Category?> GetCategoryByIdAsync(Guid id)
        {
            var category = await _context.Categories
                .AsNoTracking()
                .Include(c => c.SubCategories)
                .FirstOrDefaultAsync(c => c.Id == id);

            return category?.ToDto();
        }
    }
}
