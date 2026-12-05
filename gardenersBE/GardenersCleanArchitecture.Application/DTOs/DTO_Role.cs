using System;
using System.Collections.Generic;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_RoleItem
    {
        public Guid Id { get; set; }
        public string RoleName { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string BadgeColor { get; set; } = "emerald";
        public bool CanAccessAdmin { get; set; }
        public bool IsSystem { get; set; }
        public int UserCount { get; set; }
        public List<string> Permissions { get; set; } = new();
        public DateTime UpdatedAt { get; set; }
    }

    public class DTO_RoleUpsert
    {
        public string RoleName { get; set; } = string.Empty;
        public string DisplayName { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public string BadgeColor { get; set; } = "emerald";
        public bool CanAccessAdmin { get; set; } = true;
        public List<string> Permissions { get; set; } = new();
    }

    public class DTO_UserAccessSnapshot
    {
        public string RoleName { get; set; } = "Customer";
        public string DisplayName { get; set; } = "Khách hàng";
        public bool CanAccessAdmin { get; set; }
        public List<string> Permissions { get; set; } = new();
    }
}
