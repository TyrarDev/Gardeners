using GardenersCleanArchitecture.Application.interfaces;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    internal static class AdminResponseHelper
    {
        public static AdminServiceResult Ok(object payload) => new(true, 200, payload);
        public static AdminServiceResult Bad(object payload) => new(false, 400, payload);
        public static AdminServiceResult NotFound(object payload) => new(false, 404, payload);

        public static object ValidationError(string message) => new
        {
            success = false,
            statusCode = 400,
            status = "BadRequest",
            errorCode = "ERR_VALIDATION_FAILED",
            errorName = "Dữ liệu không hợp lệ",
            message
        };

        public static object FkBody(string message, string table, string constraint) => new
        {
            success = false,
            statusCode = 400,
            status = "BadRequest",
            errorCode = "ERR_FOREIGN_KEY_VIOLATION",
            errorName = "Lỗi ràng buộc khóa ngoại (Foreign Key Constraint)",
            message,
            table,
            constraint
        };

        public static object NotFoundBody(string what) => new
        {
            success = false,
            statusCode = 404,
            status = "NotFound",
            errorCode = "ERR_NOT_FOUND",
            errorName = "Không tìm thấy dữ liệu",
            message = $"Không tìm thấy {what} yêu cầu."
        };
    }
}

