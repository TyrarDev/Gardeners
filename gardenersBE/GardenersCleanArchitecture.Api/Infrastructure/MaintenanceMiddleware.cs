using System.Text.Json;
using GardenersCleanArchitecture.Domain.Constants;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Http;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Middleware kiểm tra chế độ bảo trì hệ thống (MAINTENANCE_MODE).
    /// Cho phép Admin, API đăng nhập, API cấu hình công khai và Swagger hoạt động bình thường.
    /// Chặn các yêu cầu mua hàng / thanh toán / thay đổi dữ liệu từ khách hàng khi bảo trì đang bật.
    /// </summary>
    public class MaintenanceMiddleware
    {
        private readonly RequestDelegate _next;

        public MaintenanceMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context, AppDbContext db, SystemSettingsProvider provider)
        {
            var path = context.Request.Path.Value ?? string.Empty;

            // Bỏ qua các endpoint thiết yếu (pre-flight, auth, settings, admin, swagger, hubs)
            if (HttpMethods.IsOptions(context.Request.Method)
                || path.StartsWith("/swagger", StringComparison.OrdinalIgnoreCase)
                || path.StartsWith("/hubs", StringComparison.OrdinalIgnoreCase)
                || path.StartsWith("/api/system-settings", StringComparison.OrdinalIgnoreCase)
                || path.StartsWith("/api/auth", StringComparison.OrdinalIgnoreCase)
                || path.StartsWith("/api/admin", StringComparison.OrdinalIgnoreCase))
            {
                await _next(context);
                return;
            }

            // Nếu user đã đăng nhập với vai trò Admin thì luôn cho phép
            if (context.User?.Identity?.IsAuthenticated == true && context.User.IsInRole("Admin"))
            {
                await _next(context);
                return;
            }

            // Kiểm tra cờ bảo trì từ provider
            Dictionary<string, string> settings;
            try
            {
                settings = await provider.GetAllAsync(db);
            }
            catch
            {
                await _next(context);
                return;
            }

            var isMaintenance = SystemSettingsProvider.GetBool(settings, SystemSettingKeys.MaintenanceMode, false);
            if (isMaintenance)
            {
                // Nếu là thao tác đặt hàng, thanh toán hoặc gửi form trong lúc bảo trì -> trả về 503
                if (!HttpMethods.IsGet(context.Request.Method) && !HttpMethods.IsHead(context.Request.Method))
                {
                    context.Response.StatusCode = StatusCodes.Status503ServiceUnavailable;
                    context.Response.ContentType = "application/json";
                    var response = new
                    {
                        success = false,
                        maintenance = true,
                        errorCode = "ERR_SYSTEM_MAINTENANCE",
                        errorName = "Hệ thống đang bảo trì",
                        message = "Hệ thống Gardeners đang tiến hành nâng cấp & bảo trì định kỳ. Quý khách vui lòng thử lại sau ít phút."
                    };
                    await context.Response.WriteAsync(JsonSerializer.Serialize(response));
                    return;
                }
            }

            await _next(context);
        }
    }
}

