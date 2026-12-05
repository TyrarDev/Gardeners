using System;
using System.Security.Claims;
using System.Threading.Tasks;
using GardenersCleanArchitecture.Application.interfaces;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using Microsoft.Extensions.DependencyInjection;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    [AttributeUsage(AttributeTargets.Class | AttributeTargets.Method, AllowMultiple = true)]
    public class RequirePermissionAttribute : Attribute, IAsyncAuthorizationFilter
    {
        private readonly string[] _permissions;

        public RequirePermissionAttribute(params string[] permissions)
        {
            _permissions = permissions ?? Array.Empty<string>();
        }

        public async Task OnAuthorizationAsync(AuthorizationFilterContext context)
        {
            var principal = context.HttpContext.User;
            if (principal?.Identity == null || !principal.Identity.IsAuthenticated)
            {
                context.Result = new JsonResult(new
                {
                    success = false,
                    message = "Phiên làm việc đã hết hạn hoặc bạn chưa đăng nhập."
                })
                {
                    StatusCode = StatusCodes.Status401Unauthorized
                };
                return;
            }

            var userIdStr = principal.FindFirstValue(ClaimTypes.NameIdentifier)
                            ?? principal.FindFirstValue("sub");

            if (!Guid.TryParse(userIdStr, out var userId))
            {
                context.Result = new JsonResult(new
                {
                    success = false,
                    message = "Không xác định được danh tính tài khoản."
                })
                {
                    StatusCode = StatusCodes.Status401Unauthorized
                };
                return;
            }

            var roleService = context.HttpContext.RequestServices.GetService<IService_Role>();
            if (roleService == null)
            {
                var roleClaim = principal.FindFirstValue(ClaimTypes.Role) ?? string.Empty;
                if (!roleClaim.Equals("Admin", StringComparison.OrdinalIgnoreCase))
                {
                    context.Result = new JsonResult(new
                    {
                        success = false,
                        message = "Tài khoản không có quyền thực hiện thao tác này."
                    })
                    {
                        StatusCode = StatusCodes.Status403Forbidden
                    };
                }
                return;
            }

            var allowed = await roleService.UserHasAnyPermissionAsync(userId, _permissions);
            if (!allowed)
            {
                context.Result = new JsonResult(new
                {
                    success = false,
                    message = "Vai trò hiện tại của bạn không có quyền thực hiện thao tác này."
                })
                {
                    StatusCode = StatusCodes.Status403Forbidden
                };
            }
        }
    }
}
