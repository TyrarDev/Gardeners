using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Http;

namespace GardenersCleanArchitecture.Api.Infrastructure
{
    /// <summary>
    /// Middleware chuyển đổi dữ liệu JSON của Public GET API sang CSV, TSV hoặc NDJSON
    /// khi client truyền query ?format=csv|tsv|ndjson hoặc header Accept tương ứng.
    /// </summary>
    public class PublicApiFormatMiddleware
    {
        private readonly RequestDelegate _next;

        public PublicApiFormatMiddleware(RequestDelegate next)
        {
            _next = next;
        }

        public async Task InvokeAsync(HttpContext context)
        {
            var format = ResolveFormat(context.Request);
            if (format == null || !HttpMethods.IsGet(context.Request.Method))
            {
                await _next(context);
                return;
            }

            var originalBody = context.Response.Body;
            using var buffer = new MemoryStream();
            context.Response.Body = buffer;

            try
            {
                await _next(context);

                buffer.Position = 0;
                var contentType = context.Response.ContentType ?? string.Empty;
                var isJson = contentType.Contains("application/json", StringComparison.OrdinalIgnoreCase);

                if (context.Response.StatusCode == StatusCodes.Status200OK && isJson && buffer.Length > 0)
                {
                    var jsonText = await new StreamReader(buffer, Encoding.UTF8).ReadToEndAsync();
                    var converted = ConvertJson(jsonText, format, out var outContentType);

                    var outBytes = Encoding.UTF8.GetBytes(converted);
                    context.Response.Body = originalBody;
                    context.Response.ContentType = outContentType;
                    context.Response.ContentLength = outBytes.Length;
                    await context.Response.Body.WriteAsync(outBytes);
                    return;
                }

                context.Response.Body = originalBody;
                buffer.Position = 0;
                await buffer.CopyToAsync(originalBody);
            }
            finally
            {
                context.Response.Body = originalBody;
            }
        }

        private static string? ResolveFormat(HttpRequest request)
        {
            var q = request.Query["format"].ToString().Trim().ToLowerInvariant();
            if (q is "csv" or "tsv" or "ndjson") return q;
            if (q == "json") return null;

            var accept = request.Headers.Accept.ToString().ToLowerInvariant();
            if (accept.Contains("text/csv")) return "csv";
            if (accept.Contains("text/tab-separated-values")) return "tsv";
            if (accept.Contains("application/x-ndjson")) return "ndjson";

            return null;
        }

        private static string ConvertJson(string jsonText, string format, out string contentType)
        {
            using var doc = JsonDocument.Parse(jsonText);
            var root = UnwrapDataElement(doc.RootElement);

            if (format == "ndjson")
            {
                contentType = "application/x-ndjson; charset=utf-8";
                if (root.ValueKind == JsonValueKind.Array)
                {
                    var sb = new StringBuilder();
                    foreach (var item in root.EnumerateArray())
                    {
                        sb.AppendLine(item.GetRawText());
                    }
                    return sb.ToString();
                }
                return root.GetRawText() + "\n";
            }

            var delimiter = format == "tsv" ? '\t' : ',';
            contentType = format == "tsv"
                ? "text/tab-separated-values; charset=utf-8"
                : "text/csv; charset=utf-8";

            var rows = ToObjectList(root);
            if (rows.Count == 0)
            {
                return format == "csv" ? "\uFEFF" : string.Empty;
            }

            var headers = new List<string>();
            var headerSet = new HashSet<string>(StringComparer.Ordinal);
            foreach (var row in rows)
            {
                foreach (var prop in row.EnumerateObject())
                {
                    if (headerSet.Add(prop.Name)) headers.Add(prop.Name);
                }
            }

            var csv = new StringBuilder();
            if (format == "csv") csv.Append('\uFEFF'); // UTF-8 BOM cho Excel tiếng Việt

            csv.AppendLine(string.Join(delimiter, headers.Select(h => EscapeCell(h, delimiter))));
            foreach (var row in rows)
            {
                var values = headers.Select(h =>
                {
                    if (!row.TryGetProperty(h, out var val)) return string.Empty;
                    return EscapeCell(ElementToString(val), delimiter);
                });
                csv.AppendLine(string.Join(delimiter, values));
            }

            return csv.ToString();
        }

        private static JsonElement UnwrapDataElement(JsonElement root)
        {
            if (root.ValueKind == JsonValueKind.Object &&
                root.TryGetProperty("data", out var dataElem) &&
                dataElem.ValueKind is JsonValueKind.Array or JsonValueKind.Object)
            {
                return dataElem;
            }
            return root;
        }

        private static List<JsonElement> ToObjectList(JsonElement root)
        {
            var list = new List<JsonElement>();
            if (root.ValueKind == JsonValueKind.Array)
            {
                foreach (var el in root.EnumerateArray())
                {
                    if (el.ValueKind == JsonValueKind.Object) list.Add(el);
                }
            }
            else if (root.ValueKind == JsonValueKind.Object)
            {
                list.Add(root);
            }
            return list;
        }

        private static string ElementToString(JsonElement val) => val.ValueKind switch
        {
            JsonValueKind.Null or JsonValueKind.Undefined => string.Empty,
            JsonValueKind.String => val.GetString() ?? string.Empty,
            JsonValueKind.True => "true",
            JsonValueKind.False => "false",
            JsonValueKind.Number => val.GetRawText(),
            _ => val.GetRawText(),
        };

        private static string EscapeCell(string cell, char delimiter)
        {
            if (delimiter == '\t')
            {
                return cell.Replace("\t", " ").Replace("\r\n", " ").Replace("\n", " ");
            }
            if (cell.Contains('"') || cell.Contains(',') || cell.Contains('\n') || cell.Contains('\r'))
            {
                return $"\"{cell.Replace("\"", "\"\"")}\"";
            }
            return cell;
        }
    }
}
