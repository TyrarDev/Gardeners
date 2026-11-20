using GardenersCleanArchitecture.Application.DTOs;
using GardenersCleanArchitecture.Application.interfaces;
using GardenersCleanArchitecture.Application.Responses;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Infrastructure.Helper;
using GardenersCleanArchitecture.Persistence.DBContext;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.implements
{
    public class Service_PayOS : IService_PayOS
    {
        private readonly IConfiguration _configuration;
        private readonly IHttpClientFactory _httpClientFactory;
        private readonly AppDbContext _context;
        private readonly ILogger<Service_PayOS> _logger;

        public Service_PayOS(
            IConfiguration configuration,
            IHttpClientFactory httpClientFactory,
            AppDbContext context,
            ILogger<Service_PayOS> logger)
        {
            _configuration = configuration;
            _httpClientFactory = httpClientFactory;
            _context = context;
            _logger = logger;
        }

        private async Task<PayOSSettings> GetSettingsAsync()
        {
            var settings = new PayOSSettings
            {
                ClientId = _configuration["PayOS:ClientId"] ?? string.Empty,
                ApiKey = _configuration["PayOS:ApiKey"] ?? string.Empty,
                ChecksumKey = _configuration["PayOS:ChecksumKey"] ?? string.Empty,
                Endpoint = _configuration["PayOS:Endpoint"] ?? "https://api-merchant.payos.vn",
                ReturnUrl = _configuration["PayOS:ReturnUrl"] ?? "http://localhost:3000/checkout/success",
                CancelUrl = _configuration["PayOS:CancelUrl"] ?? "http://localhost:3000/checkout/failed"
            };

            // Nếu appsettings chưa điền (hoặc là placeholder), thử kiểm tra trong bảng SystemSettings
            if (string.IsNullOrWhiteSpace(settings.ClientId) || settings.ClientId.Contains("YOUR_PAYOS"))
            {
                var dbSettings = await _context.SystemSettings
                    .Where(s => s.Key.StartsWith("PAYOS_"))
                    .ToDictionaryAsync(s => s.Key, s => s.Value);

                if (dbSettings.TryGetValue("PAYOS_CLIENT_ID", out var clientId) && !string.IsNullOrWhiteSpace(clientId))
                    settings.ClientId = clientId;

                if (dbSettings.TryGetValue("PAYOS_API_KEY", out var apiKey) && !string.IsNullOrWhiteSpace(apiKey))
                    settings.ApiKey = apiKey;

                if (dbSettings.TryGetValue("PAYOS_CHECKSUM_KEY", out var checksumKey) && !string.IsNullOrWhiteSpace(checksumKey))
                    settings.ChecksumKey = checksumKey;

                if (dbSettings.TryGetValue("PAYOS_API_URL", out var apiUrl) && !string.IsNullOrWhiteSpace(apiUrl))
                    settings.Endpoint = apiUrl;

                if (dbSettings.TryGetValue("PAYOS_RETURN_URL", out var returnUrl) && !string.IsNullOrWhiteSpace(returnUrl))
                    settings.ReturnUrl = returnUrl;

                if (dbSettings.TryGetValue("PAYOS_CANCEL_URL", out var cancelUrl) && !string.IsNullOrWhiteSpace(cancelUrl))
                    settings.CancelUrl = cancelUrl;
            }

            return settings;
        }

        private static bool IsConfigured(PayOSSettings s)
        {
            return !string.IsNullOrWhiteSpace(s.ClientId) &&
                   !string.IsNullOrWhiteSpace(s.ApiKey) &&
                   !string.IsNullOrWhiteSpace(s.ChecksumKey) &&
                   !s.ClientId.Contains("YOUR_PAYOS");
        }

        public static string ComputeHmacSha256(string data, string key)
        {
            using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(key));
            var hashBytes = hmac.ComputeHash(Encoding.UTF8.GetBytes(data));
            return BitConverter.ToString(hashBytes).Replace("-", "").ToLowerInvariant();
        }

        private static string SanitizeDescription(string? desc, long orderCode)
        {
            if (string.IsNullOrWhiteSpace(desc))
                return $"GDN{orderCode % 1000000}";

            // PayOS cho phép tối đa 25 ký tự, không dấu để hiển thị chuẩn trên VietQR
            var nonAccented = RemoveDiacritics(desc);
            var sanitized = Regex.Replace(nonAccented, @"[^a-zA-Z0-9\s]", "");
            sanitized = Regex.Replace(sanitized, @"\s+", " ").Trim();

            if (sanitized.Length > 25)
                sanitized = sanitized.Substring(0, 25).Trim();

            return string.IsNullOrWhiteSpace(sanitized) ? $"GDN{orderCode % 1000000}" : sanitized;
        }

        private static string RemoveDiacritics(string text)
        {
            if (string.IsNullOrWhiteSpace(text)) return string.Empty;
            var normalizedString = text.Normalize(NormalizationForm.FormD);
            var stringBuilder = new StringBuilder();

            foreach (var c in normalizedString)
            {
                var unicodeCategory = System.Globalization.CharUnicodeInfo.GetUnicodeCategory(c);
                if (unicodeCategory != System.Globalization.UnicodeCategory.NonSpacingMark)
                {
                    stringBuilder.Append(c);
                }
            }

            return stringBuilder.ToString().Normalize(NormalizationForm.FormC)
                .Replace("đ", "d").Replace("Đ", "D");
        }

        public async Task<ResponseObject<PayOSPaymentData>> CreatePaymentLinkAsync(CreatePayOSPaymentRequest request)
        {
            var settings = await GetSettingsAsync();

            if (request.OrderCode <= 0)
            {
                request.OrderCode = DateTimeOffset.UtcNow.ToUnixTimeSeconds() % 900000000 + 100000000;
            }

            if (string.IsNullOrWhiteSpace(request.ReturnUrl))
                request.ReturnUrl = settings.ReturnUrl;

            if (string.IsNullOrWhiteSpace(request.CancelUrl))
                request.CancelUrl = settings.CancelUrl;

            request.Description = SanitizeDescription(request.Description, request.OrderCode);

            // 1. Nếu đã cấu hình PayOS Key thật -> Gọi thẳng API PayOS
            if (IsConfigured(settings))
            {
                try
                {
                    // Chuỗi tạo chữ ký PayOS v2: sắp xếp alphabet các thuộc tính
                    // amount={amount}&cancelUrl={cancelUrl}&description={description}&orderCode={orderCode}&returnUrl={returnUrl}
                    var signatureData = $"amount={request.Amount}&cancelUrl={request.CancelUrl}&description={request.Description}&orderCode={request.OrderCode}&returnUrl={request.ReturnUrl}";
                    var signature = ComputeHmacSha256(signatureData, settings.ChecksumKey);
                    request.Signature = signature;

                    var client = _httpClientFactory.CreateClient();
                    client.DefaultRequestHeaders.Clear();
                    client.DefaultRequestHeaders.Add("x-client-id", settings.ClientId);
                    client.DefaultRequestHeaders.Add("x-api-key", settings.ApiKey);

                    var jsonPayload = JsonSerializer.Serialize(request);
                    var httpContent = new StringContent(jsonPayload, Encoding.UTF8, "application/json");

                    var response = await client.PostAsync($"{settings.Endpoint.TrimEnd('/')}/v2/payment-requests", httpContent);
                    var responseString = await response.Content.ReadAsStringAsync();

                    var payOsResult = JsonSerializer.Deserialize<PayOSApiResponse<PayOSPaymentData>>(responseString);

                    if (payOsResult != null && payOsResult.Code == "00" && payOsResult.Data != null)
                    {
                        return new ResponseObject<PayOSPaymentData>(
                            StatusCodes.Status200OK,
                            "Tạo liên kết thanh toán payOS thành công.",
                            payOsResult.Data);
                    }

                    _logger.LogWarning("PayOS API error: {Response}", responseString);
                    return new ResponseObject<PayOSPaymentData>(
                        StatusCodes.Status400BadRequest,
                        $"PayOS phản hồi lỗi: {payOsResult?.Desc ?? responseString}",
                        payOsResult?.Data);
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Lỗi khi gọi API PayOS");
                    return new ResponseObject<PayOSPaymentData>(
                        StatusCodes.Status500InternalServerError,
                        $"Lỗi kết nối cổng thanh toán PayOS: {ex.Message}",
                        null);
                }
            }

            // 2. Chế độ Sandbox / Thử nghiệm (khi người dùng chưa điền Key vào appsettings.json)
            _logger.LogInformation("PayOS keys chưa được cấu hình đầy đủ trong appsettings.json. Trả về cấu hình VietQR thanh toán thử nghiệm.");

            var mockOrderCode = request.OrderCode;
            var mockAmount = request.Amount;
            var mockDesc = request.Description;

            var mockData = new PayOSPaymentData
            {
                Bin = "970422",
                AccountNumber = "0388686868",
                AccountName = "CONG TY CP GARDENERS",
                Amount = mockAmount,
                Description = mockDesc,
                OrderCode = mockOrderCode,
                Currency = "VND",
                PaymentLinkId = $"sim_{mockOrderCode}",
                Status = "PENDING",
                CheckoutUrl = $"http://localhost:3000/checkout/payment?orderCode={mockOrderCode}&amount={mockAmount}",
                QrCode = $"https://img.vietqr.io/image/MB-0388686868-compact2.png?amount={mockAmount}&addInfo={mockDesc}&accountName=CONG%20TY%20CP%20GARDENERS"
            };

            return new ResponseObject<PayOSPaymentData>(
                StatusCodes.Status200OK,
                "Đã tạo mã thanh toán VietQR payOS (Chế độ thử nghiệm - Vui lòng điền ClientId, ApiKey, ChecksumKey trong appsettings.json để kích hoạt cổng thật).",
                mockData);
        }

        public async Task<ResponseObject<PayOSPaymentData>> GetPaymentLinkInfoAsync(long orderCode)
        {
            var settings = await GetSettingsAsync();

            if (IsConfigured(settings))
            {
                try
                {
                    var client = _httpClientFactory.CreateClient();
                    client.DefaultRequestHeaders.Clear();
                    client.DefaultRequestHeaders.Add("x-client-id", settings.ClientId);
                    client.DefaultRequestHeaders.Add("x-api-key", settings.ApiKey);

                    var response = await client.GetAsync($"{settings.Endpoint.TrimEnd('/')}/v2/payment-requests/{orderCode}");
                    var responseString = await response.Content.ReadAsStringAsync();

                    var payOsResult = JsonSerializer.Deserialize<PayOSApiResponse<PayOSPaymentData>>(responseString);

                    if (payOsResult != null && payOsResult.Code == "00" && payOsResult.Data != null)
                    {
                        // Nếu PayOS xác nhận đã thanh toán -> Đồng bộ vào đơn hàng trong DB
                        if (payOsResult.Data.Status == "PAID")
                        {
                            await MarkOrderAsPaidAsync(orderCode, payOsResult.Data.PaymentLinkId);
                        }

                        return new ResponseObject<PayOSPaymentData>(
                            StatusCodes.Status200OK,
                            "Lấy thông tin thanh toán thành công.",
                            payOsResult.Data);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Lỗi kiểm tra thông tin thanh toán PayOS {OrderCode}", orderCode);
                }
            }

            // Fallback kiểm tra trạng thái đơn hàng trong DB
            var codeStr = orderCode.ToString();
            var order = await _context.Orders
                .FirstOrDefaultAsync(o => o.OrderCode == codeStr || o.OrderCode == $"GDN{codeStr}" || o.OrderCode.EndsWith(codeStr));

            var fallbackData = new PayOSPaymentData
            {
                OrderCode = orderCode,
                Amount = order != null ? (int)order.TotalAmount : 0,
                Status = order?.PaymentStatus == "Đã thanh toán" ? "PAID" : "PENDING",
                Description = order?.OrderCode ?? $"GDN{orderCode}"
            };

            return new ResponseObject<PayOSPaymentData>(
                StatusCodes.Status200OK,
                "Kiểm tra trạng thái đơn hàng.",
                fallbackData);
        }

        public async Task<ResponseObject<bool>> CancelPaymentLinkAsync(long orderCode, string? reason = null)
        {
            var settings = await GetSettingsAsync();

            if (IsConfigured(settings))
            {
                try
                {
                    var client = _httpClientFactory.CreateClient();
                    client.DefaultRequestHeaders.Clear();
                    client.DefaultRequestHeaders.Add("x-client-id", settings.ClientId);
                    client.DefaultRequestHeaders.Add("x-api-key", settings.ApiKey);

                    var body = new { cancellationReason = reason ?? "Khách hàng hủy giao dịch" };
                    var content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

                    var response = await client.PostAsync($"{settings.Endpoint.TrimEnd('/')}/v2/payment-requests/{orderCode}/cancel", content);
                    var responseString = await response.Content.ReadAsStringAsync();

                    var result = JsonSerializer.Deserialize<PayOSApiResponse<object>>(responseString);
                    if (result != null && result.Code == "00")
                    {
                        return new ResponseObject<bool>(StatusCodes.Status200OK, "Đã hủy liên kết thanh toán payOS.", true);
                    }
                }
                catch (Exception ex)
                {
                    _logger.LogError(ex, "Lỗi hủy liên kết thanh toán PayOS {OrderCode}", orderCode);
                }
            }

            return new ResponseObject<bool>(StatusCodes.Status200OK, "Đã ghi nhận hủy giao dịch.", true);
        }

        public async Task<ResponseObject<bool>> ProcessWebhookAsync(PayOSWebhookPayload webhook)
        {
            if (webhook?.Data == null)
            {
                return new ResponseObject<bool>(StatusCodes.Status400BadRequest, "Dữ liệu webhook rỗng.", false);
            }

            var settings = await GetSettingsAsync();

            // Nếu có cấu hình ChecksumKey, kiểm tra chữ ký PayOS
            if (!string.IsNullOrWhiteSpace(settings.ChecksumKey) && !settings.ChecksumKey.Contains("YOUR_PAYOS"))
            {
                var isValid = VerifyWebhookSignature(webhook.Data, webhook.Signature, settings.ChecksumKey);
                if (!isValid)
                {
                    _logger.LogWarning("Chữ ký Webhook PayOS không hợp lệ! OrderCode: {OrderCode}", webhook.Data.OrderCode);
                    return new ResponseObject<bool>(StatusCodes.Status400BadRequest, "Chữ ký webhook không hợp lệ.", false);
                }
            }

            if (webhook.Code == "00" && webhook.Data.Code == "00")
            {
                await MarkOrderAsPaidAsync(webhook.Data.OrderCode, webhook.Data.Reference ?? webhook.Data.PaymentLinkId);
                _logger.LogInformation("Đã xử lý Webhook PayOS thành công cho đơn hàng: {OrderCode}", webhook.Data.OrderCode);
                return new ResponseObject<bool>(StatusCodes.Status200OK, "Xử lý webhook thành công.", true);
            }

            return new ResponseObject<bool>(StatusCodes.Status200OK, "Đã nhận webhook nhưng giao dịch chưa thành công.", false);
        }

        private static bool VerifyWebhookSignature(PayOSWebhookData data, string signature, string checksumKey)
        {
            if (string.IsNullOrWhiteSpace(signature) || string.IsNullOrWhiteSpace(checksumKey))
                return false;

            // PayOS Webhook signature: sắp xếp các key alphabet của data object
            var dict = new SortedDictionary<string, string>();
            if (data.Amount > 0) dict["amount"] = data.Amount.ToString();
            if (!string.IsNullOrEmpty(data.AccountNumber)) dict["accountNumber"] = data.AccountNumber;
            if (!string.IsNullOrEmpty(data.Code)) dict["code"] = data.Code;
            if (!string.IsNullOrEmpty(data.Currency)) dict["currency"] = data.Currency;
            if (!string.IsNullOrEmpty(data.Description)) dict["description"] = data.Description;
            if (data.OrderCode > 0) dict["orderCode"] = data.OrderCode.ToString();
            if (!string.IsNullOrEmpty(data.PaymentLinkId)) dict["paymentLinkId"] = data.PaymentLinkId;
            if (!string.IsNullOrEmpty(data.Reference)) dict["reference"] = data.Reference;
            if (!string.IsNullOrEmpty(data.TransactionDateTime)) dict["transactionDateTime"] = data.TransactionDateTime;

            var dataString = string.Join("&", dict.Select(kv => $"{kv.Key}={kv.Value}"));
            var computedSignature = ComputeHmacSha256(dataString, checksumKey);

            return string.Equals(computedSignature, signature, StringComparison.OrdinalIgnoreCase);
        }

        public async Task<ResponseObject<string>> ConfirmWebhookAsync(string webhookUrl)
        {
            var settings = await GetSettingsAsync();

            if (!IsConfigured(settings))
            {
                return new ResponseObject<string>(
                    StatusCodes.Status400BadRequest,
                    "Cần cấu hình ClientId, ApiKey, ChecksumKey trong appsettings.json trước khi xác thực Webhook.",
                    null);
            }

            try
            {
                var client = _httpClientFactory.CreateClient();
                client.DefaultRequestHeaders.Clear();
                client.DefaultRequestHeaders.Add("x-client-id", settings.ClientId);
                client.DefaultRequestHeaders.Add("x-api-key", settings.ApiKey);

                var body = new { webhookUrl = webhookUrl };
                var content = new StringContent(JsonSerializer.Serialize(body), Encoding.UTF8, "application/json");

                var response = await client.PostAsync($"{settings.Endpoint.TrimEnd('/')}/v2/payment-requests/confirm-webhook", content);
                var responseString = await response.Content.ReadAsStringAsync();

                return new ResponseObject<string>(
                    StatusCodes.Status200OK,
                    "Đã gửi yêu cầu xác nhận webhook tới PayOS.",
                    responseString);
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Lỗi xác thực webhook URL");
                return new ResponseObject<string>(
                    StatusCodes.Status500InternalServerError,
                    $"Lỗi: {ex.Message}",
                    null);
            }
        }

        private async Task MarkOrderAsPaidAsync(long orderCode, string? reference)
        {
            var codeStr = orderCode.ToString();
            var order = await _context.Orders
                .Include(o => o.User)
                .Include(o => o.OrderDetails)
                    .ThenInclude(d => d.ProductVariant)
                        .ThenInclude(v => v.Product)
                .FirstOrDefaultAsync(o => o.OrderCode == codeStr || o.OrderCode == $"GDN{codeStr}" || o.OrderCode.EndsWith(codeStr));

            if (order != null)
            {
                // Kiểm tra xem đơn hàng đã từng được đánh dấu là "Đã thanh toán" chưa để tránh gửi email trùng lặp nhiều lần
                bool wasAlreadyPaid = order.PaymentStatus == "Đã thanh toán";

                order.PaymentStatus = "Đã thanh toán";
                order.PaidAt = DateTime.UtcNow;
                if (!string.IsNullOrWhiteSpace(reference))
                {
                    order.TransactionRef = reference;
                }
                if (order.OrderStatus == "Chờ xác nhận" || order.OrderStatus == "Chờ thanh toán")
                {
                    order.OrderStatus = "Đang xử lý";
                }
                await _context.SaveChangesAsync();

                // Chỉ gửi email khi lần đầu tiên chuyển sang trạng thái "Đã thanh toán" (thanh toán thành công)
                if (!wasAlreadyPaid)
                {
                    try
                    {
                        string? customerEmail = null;
                        string recipientName = order.User?.FullName ?? "Quý khách hàng";
                        string phone = order.User?.Phone ?? string.Empty;

                        // Trích xuất thông tin khách từ tag [Khách hàng:... | SĐT:... | Email:...] trong OrderNote nếu có
                        if (!string.IsNullOrWhiteSpace(order.OrderNote))
                        {
                            var matchEmail = Regex.Match(order.OrderNote, @"Email:\s*([^\s\]\|]+)");
                            if (matchEmail.Success && matchEmail.Groups[1].Value.Contains('@'))
                            {
                                customerEmail = matchEmail.Groups[1].Value.Trim();
                            }

                            var matchName = Regex.Match(order.OrderNote, @"Khách hàng:\s*([^\|\]]+)");
                            if (matchName.Success)
                            {
                                recipientName = matchName.Groups[1].Value.Trim();
                            }

                            var matchPhone = Regex.Match(order.OrderNote, @"SĐT:\s*([^\|\]]+)");
                            if (matchPhone.Success)
                            {
                                phone = matchPhone.Groups[1].Value.Trim();
                            }
                        }

                        if (string.IsNullOrWhiteSpace(customerEmail))
                        {
                            customerEmail = order.User?.Email;
                        }

                        if (!string.IsNullOrWhiteSpace(customerEmail) && customerEmail.Contains('@'))
                        {
                            var orderItems = order.OrderDetails?.Select(d => new CreateOrderItemRequest
                            {
                                ProductName = d.ProductVariant?.Product?.Name ?? "Sản phẩm Gardeners",
                                VariantName = d.ProductVariant?.VariantName ?? "",
                                Quantity = d.Quantity,
                                UnitPrice = d.ProductVariant?.Price ?? 0
                            }).ToList() ?? new List<CreateOrderItemRequest>();

                            OrderEmailHelper.SendOrderConfirmationEmailInBackground(
                                _configuration,
                                _logger,
                                customerEmail,
                                recipientName,
                                order.OrderCode,
                                order.TotalAmount,
                                "Chuyển khoản payOS VietQR",
                                "Đã thanh toán",
                                order.ShipAddress,
                                phone,
                                orderItems);
                        }
                    }
                    catch (Exception ex)
                    {
                        _logger.LogWarning(ex, "Lỗi gửi email xác nhận thanh toán PayOS đơn hàng {OrderCode}", order.OrderCode);
                    }
                }
            }
        }
    }
}

