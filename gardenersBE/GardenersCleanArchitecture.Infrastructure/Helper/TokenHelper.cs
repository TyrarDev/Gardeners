using Microsoft.AspNetCore.Http;
using System;
using System.Security.Claims;

namespace GardenersCleanArchitecture.Infrastructure.Helper
{
    public static class TokenHelper
    {
        public static Guid GetUserIdFromToken(HttpContext context)
        {
            if (context?.User == null) return Guid.Empty;

            var userIdString = context.User.FindFirst("Id")?.Value
                               ?? context.User.FindFirst(ClaimTypes.NameIdentifier)?.Value;

            if (!string.IsNullOrEmpty(userIdString) && Guid.TryParse(userIdString, out var userId))
            {
                return userId;
            }

            return Guid.Empty;
        }

        public static string GetRoleFromToken(HttpContext context)
        {
            return context?.User?.FindFirst(ClaimTypes.Role)?.Value ?? "User";
        }
    }
}
