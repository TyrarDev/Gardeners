using Microsoft.EntityFrameworkCore;
using Npgsql;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Chuyển lỗi DB (khóa ngoại, trùng khóa duy nhất...) thành phản hồi JSON có mã lỗi, tên lỗi và nguyên nhân.
    /// </summary>
    public class GlobalExceptionMiddleware
    {
        private readonly RequestDelegate _next;
        private readonly ILogger<GlobalExceptionMiddleware> _logger;

        public GlobalExceptionMiddleware(RequestDelegate next, ILogger<GlobalExceptionMiddleware> logger)
        {
            _next = next;
            _logger = logger;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            try
            {
                await _next(context);
            }
            catch (DbUpdateException ex) when (ex.InnerException is PostgresException pg)
            {
                _logger.LogWarning(ex, "Database constraint violation: {Sql}", pg.SqlState);

                switch (pg.SqlState)
                {
                    case PostgresErrorCodes.ForeignKeyViolation:
                        var isDelete = context.Request.Method == HttpMethods.Delete;
                        await Write(context, 400, "ERR_FOREIGN_KEY_VIOLATION",
                            "Lỗi ràng buộc khóa ngoại (Foreign Key Constraint)",
                            isDelete
                                ? $"Không thể xóa vì bản ghi này đang được tham chiếu bởi dữ liệu khác trong bảng \"{pg.TableName}\" (ràng buộc {pg.ConstraintName}). Hãy xóa hoặc chuyển các dữ liệu liên quan trước."
                                : $"Dữ liệu tham chiếu không tồn tại hoặc vi phạm ràng buộc {pg.ConstraintName} của bảng \"{pg.TableName}\".",
                            pg);
                        break;
                    case PostgresErrorCodes.UniqueViolation:
                        await Write(context, 400, "ERR_DUPLICATE_VALUE", "Dữ liệu bị trùng lặp",
                            $"Giá trị đã tồn tại, vi phạm ràng buộc duy nhất {pg.ConstraintName} của bảng \"{pg.TableName}\".", pg);
                        break;
                    case PostgresErrorCodes.NotNullViolation:
                        await Write(context, 400, "ERR_REQUIRED_FIELD", "Thiếu dữ liệu bắt buộc",
                            $"Cột \"{pg.ColumnName}\" của bảng \"{pg.TableName}\" không được để trống.", pg);
                        break;
                    default:
                        await Write(context, 400, "ERR_DATABASE", "Lỗi cơ sở dữ liệu", pg.MessageText, pg);
                        break;
                }
            }
        }

        private static async Task Write(HttpContext ctx, int status, string code, string name, string message, PostgresException pg)
        {
            if (ctx.Response.HasStarted) return;
            ctx.Response.Clear();
            ctx.Response.StatusCode = status;
            await ctx.Response.WriteAsJsonAsync(new
            {
                success = false,
                statusCode = status,
                status = "BadRequest",
                errorCode = code,
                errorName = name,
                message,
                table = pg.TableName,
                constraint = pg.ConstraintName
            });
        }
    }
}

