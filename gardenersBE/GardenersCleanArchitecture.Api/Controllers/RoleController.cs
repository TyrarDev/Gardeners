using System;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Api.Infrastructure;
using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using Microsoft.AspNetCore.Mvc;

namespace GardenersCleanArchitecture.Api.Controllers
{
    [Route("api/admin/roles")]
    [ApiController]
    public class RoleController : ControllerBase
    {
        private readonly IService_Role _roleService;

        public RoleController(IService_Role roleService)
        {
            _roleService = roleService;
        }

        [HttpGet]
        [RequirePermission("roles.view", "users.view", "users.manage")]
        public async Task<IActionResult> GetAllRoles()
        {
            var roles = await _roleService.GetAllRolesAsync();
            return Ok(roles);
        }

        [HttpPost]
        [RequirePermission("roles.manage")]
        public async Task<IActionResult> CreateRole([FromBody] DTO_RoleUpsert dto)
        {
            var res = await _roleService.CreateRoleAsync(dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpPut("{id:guid}")]
        [RequirePermission("roles.manage")]
        public async Task<IActionResult> UpdateRole(Guid id, [FromBody] DTO_RoleUpsert dto)
        {
            var res = await _roleService.UpdateRoleAsync(id, dto);
            return StatusCode(res.StatusCode, res.Payload);
        }

        [HttpDelete("{id:guid}")]
        [RequirePermission("roles.manage")]
        public async Task<IActionResult> DeleteRole(Guid id)
        {
            var res = await _roleService.DeleteRoleAsync(id);
            return StatusCode(res.StatusCode, res.Payload);
        }
    }
}
