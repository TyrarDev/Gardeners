using System.Collections.Generic;
using System.Linq;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Domain.Entities;

namespace GardenersCleanArchitecture.Application.Converters
{
    public static class Converter_Category
    {
        public static DTO_Category ToDto(this Category category)
        {
            if (category == null) return null!;

            return new DTO_Category
            {
                Id = category.Id,
                Name = category.Name,
                ParentId = category.ParentId,
                SubCategories = category.SubCategories != null
                    ? category.SubCategories.Select(sc => sc.ToDto()).ToList()
                    : new List<DTO_Category>()
            };
        }

        public static List<DTO_Category> ToDtoList(this IEnumerable<Category> categories)
        {
            if (categories == null) return new List<DTO_Category>();
            return categories.Select(c => c.ToDto()).ToList();
        }
    }
}
