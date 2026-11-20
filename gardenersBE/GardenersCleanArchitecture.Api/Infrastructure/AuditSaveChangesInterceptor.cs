using System.Security.Claims;
using System.Text.Json;
using GardenersCleanArchitecture.Domain.Constants;
using GardenersCleanArchitecture.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.ChangeTracking;
using Microsoft.EntityFrameworkCore.Diagnostics;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Tự động ghi AuditLog (CREATE/UPDATE/DELETE) mỗi khi dữ liệu thay đổi qua EF Core.
    /// </summary>
    public class AuditSaveChangesInterceptor : SaveChangesInterceptor
    {
        private static readonly string[] SkippedEntityMarkers = { "Token", "Session", "Otp", "Passkey" };
        private static readonly string[] SensitiveProps = { "Password", "Hash", "Secret", "Token" };
        private readonly IHttpContextAccessor _http;

        public AuditSaveChangesInterceptor(IHttpContextAccessor http)
        {
            _http = http;
        }

        public override InterceptionResult<int> SavingChanges(DbContextEventData eventData, InterceptionResult<int> result)
        {
            AddAuditEntries(eventData.Context);
            return base.SavingChanges(eventData, result);
        }

        public override ValueTask<InterceptionResult<int>> SavingChangesAsync(
            DbContextEventData eventData, InterceptionResult<int> result, CancellationToken cancellationToken = default)
        {
            AddAuditEntries(eventData.Context);
            return base.SavingChangesAsync(eventData, result, cancellationToken);
        }

        private void AddAuditEntries(DbContext? db)
        {
            if (db == null) return;

            var entries = db.ChangeTracker.Entries()
                .Where(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted)
                .Where(e => e.Entity is not AuditLog && !IsSkipped(e.Metadata.ClrType.Name))
                .ToList();
            if (entries.Count == 0) return;

            var httpCtx = _http.HttpContext;
            Guid? userId = null;
            var claim = httpCtx?.User?.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            if (Guid.TryParse(claim, out var uid)) userId = uid;
            var ip = httpCtx?.Connection.RemoteIpAddress?.ToString();

            foreach (var entry in entries)
            {
                var action = entry.State switch
                {
                    EntityState.Added => "CREATE",
                    EntityState.Deleted => "DELETE",
                    _ => "UPDATE"
                };

                var log = new AuditLog
                {
                    TableName = entry.Metadata.GetTableName() ?? entry.Metadata.ClrType.Name,
                    Action = action,
                    PrimaryKey = string.Join(",", entry.Properties.Where(p => p.Metadata.IsPrimaryKey()).Select(p => p.CurrentValue?.ToString())),
                    UserId = userId,
                    IpAddress = ip,
                    Reason = $"{action} {entry.Metadata.ClrType.Name}"
                };

                var isSecretSetting = entry.Entity is SystemSetting ss && ss.Key != null && SystemSettingKeys.IsSecret(ss.Key);

                if (action != "CREATE") log.OldValues = Serialize(entry, original: true, isSecretSetting);
                if (action != "DELETE")
                {
                    log.NewValues = Serialize(entry, original: false, isSecretSetting, onlyChanged: action == "UPDATE");
                    if (action == "UPDATE" && log.NewValues == "{}") continue; // không có thay đổi thực sự
                }

                db.Set<AuditLog>().Add(log);
            }
        }

        private static bool IsSkipped(string typeName) =>
            SkippedEntityMarkers.Any(m => typeName.Contains(m, StringComparison.OrdinalIgnoreCase));

        private static string Serialize(EntityEntry entry, bool original, bool maskValue, bool onlyChanged = false)
        {
            var dict = new Dictionary<string, object?>();
            foreach (var p in entry.Properties)
            {
                if (SensitiveProps.Any(s => p.Metadata.Name.Contains(s, StringComparison.OrdinalIgnoreCase))) continue;
                if (onlyChanged && !p.IsModified) continue;

                var v = original ? p.OriginalValue : p.CurrentValue;
                if (maskValue && p.Metadata.Name == "Value") v = "********";
                dict[p.Metadata.Name] = v;
            }
            return JsonSerializer.Serialize(dict);
        }
    }
}

