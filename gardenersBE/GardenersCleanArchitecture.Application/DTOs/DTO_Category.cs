using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_Category
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public Guid? ParentId { get; set; }
        public List<DTO_Category> SubCategories { get; set; } = new();
    }
}
