using System;
using System.Text;

namespace GardenersCleanArchitecture.Infrastructure.Helper
{
    public static class KeysetCursorHelper
    {
        public static string CreateCursor(DateTime timestamp, Guid id)
        {
            var raw = $"{timestamp.ToUniversalTime().Ticks}_{id}";
            return Convert.ToBase64String(Encoding.UTF8.GetBytes(raw));
        }

        public static (DateTime Timestamp, Guid Id)? ParseCursor(string? cursor)
        {
            if (string.IsNullOrWhiteSpace(cursor)) return null;

            try
            {
                var raw = Encoding.UTF8.GetString(Convert.FromBase64String(cursor));
                var parts = raw.Split('_');
                if (parts.Length == 2 &&
                    long.TryParse(parts[0], out var ticks) &&
                    Guid.TryParse(parts[1], out var id))
                {
                    return (new DateTime(ticks, DateTimeKind.Utc), id);
                }
            }
            catch
            {
                // Cursor không hợp lệ
            }

            return null;
        }
    }
}
