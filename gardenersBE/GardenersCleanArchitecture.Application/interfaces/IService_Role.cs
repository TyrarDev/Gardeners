using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.DTOs;

namespace GardenersCleanArchitecture.Application.interfaces
{
    public interface IService_Role
    {
        Task EnsureInitializedAsync();
        Task<List<DTO_RoleItem>> GetAllRolesAsync();
        Task<(int StatusCode, object Payload)> CreateRoleAsync(DTO_RoleUpsert dto);
        Task<(int StatusCode, object Payload)> UpdateRoleAsync(Guid id, DTO_RoleUpsert dto);
        Task<(int StatusCode, object Payload)> DeleteRoleAsync(Guid id);
        Task<DTO_UserAccessSnapshot> GetAccessByRoleNameAsync(string? roleName);
        Task<DTO_UserAccessSnapshot?> GetAccessByUserIdAsync(Guid userId);
        Task<bool> UserHasAnyPermissionAsync(Guid userId, params string[] requiredPermissions);
    }
}
