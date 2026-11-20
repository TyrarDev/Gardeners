using GardenersCleanArchitecture.Application.DTOs;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Logging;
using System;
using System.Collections.Generic;
using System.Globalization;
using System.IO;
using System.Net;
using System.Net.Mail;
using System.Text;
using System.Threading.Tasks;

namespace GardenersCleanArchitecture.Infrastructure.Helper
{
    public static class OrderEmailHelper
    {
        public static void SendOrderConfirmationEmailInBackground(
            IConfiguration configuration,
            ILogger? logger,
            string toEmail,
            string recipientName,
            string orderCode,
            decimal totalAmount,
            string paymentMethod,
            string paymentStatus,
            string shipAddress,
            string phone,
            List<CreateOrderItemRequest> items)
        {
            if (string.IsNullOrWhiteSpace(toEmail) || !toEmail.Contains('@'))
            {
                return;
            }

            // Run in background task so API responses return immediately without delay
            _ = Task.Run(async () =>
            {
                try
                {
                    await SendOrderConfirmationEmailAsync(
                        configuration,
                        logger,
                        toEmail.Trim(),
                        recipientName,
                        orderCode,
                        totalAmount,
                        paymentMethod,
                        paymentStatus,
                        shipAddress,
                        phone,
                        items);
                }
                catch (Exception ex)
                {
                    logger?.LogWarning(ex, "Không thể gửi email xác nhận đơn hàng {OrderCode} tới {Email}", orderCode, toEmail);
                }
            });
        }

        public static async Task<bool> SendOrderConfirmationEmailAsync(
            IConfiguration configuration,
            ILogger? logger,
            string toEmail,
            string recipientName,
            string orderCode,
            decimal totalAmount,
            string paymentMethod,
            string paymentStatus,
            string shipAddress,
            string phone,
            List<CreateOrderItemRequest> items)
        {
            var smtpHost = configuration["EmailSettings:SmtpHost"] ?? "smtp.gmail.com";
            var smtpPortStr = configuration["EmailSettings:SmtpPort"] ?? "587";
            var senderEmail = configuration["EmailSettings:SenderEmail"] ?? "phangialac062002@gmail.com";
            var senderPassword = configuration["EmailSettings:SenderPassword"] ?? "rthz kqgy uxqd jgpb";
            var senderName = configuration["EmailSettings:SenderName"] ?? "Gardeners Store Support";

            if (string.IsNullOrWhiteSpace(senderEmail) || string.IsNullOrWhiteSpace(senderPassword))
            {
                logger?.LogWarning("EmailSettings chưa được cấu hình đầy đủ trong appsettings.json.");
                return false;
            }

            int port = 587;
            if (int.TryParse(smtpPortStr, out var parsedPort))
            {
                port = parsedPort;
            }

            var culture = new CultureInfo("vi-VN");
            var formattedTotal = totalAmount.ToString("N0", culture) + " ₫";
            var orderTime = DateTime.UtcNow.AddHours(7).ToString("HH:mm - dd/MM/yyyy");

            // Build items HTML table rows
            var itemsHtml = new StringBuilder();
            if (items != null && items.Count > 0)
            {
                foreach (var item in items)
                {
                    var price = item.UnitPrice > 0 ? item.UnitPrice.ToString("N0", culture) + " ₫" : "-";
                    var lineTotal = (item.UnitPrice * item.Quantity).ToString("N0", culture) + " ₫";
                    var variant = !string.IsNullOrWhiteSpace(item.VariantName) ? $"<br/><span style=\"color: #71717a; font-size: 11px;\">Phân loại: {item.VariantName}</span>" : "";

                    itemsHtml.Append($@"
                    <tr style=""border-bottom: 1px solid #f4f4f5;"">
                        <td style=""padding: 10px 8px; font-size: 13px; color: #18181b;"">
                            <strong>{item.ProductName}</strong>{variant}
                        </td>
                        <td style=""padding: 10px 8px; text-align: center; font-size: 13px; color: #3f3f46;"">
                            x{item.Quantity}
                        </td>
                        <td style=""padding: 10px 8px; text-align: right; font-size: 13px; color: #3f3f46;"">
                            {price}
                        </td>
                        <td style=""padding: 10px 8px; text-align: right; font-size: 13px; font-weight: bold; color: #059669;"">
                            {lineTotal}
                        </td>
                    </tr>");
                }
            }
            else
            {
                itemsHtml.Append($@"
                <tr>
                    <td colspan=""4"" style=""padding: 12px 8px; text-align: center; color: #71717a; font-size: 13px;"">
                        Vật tư nông nghiệp &amp; hạt giống F1 chính hãng
                    </td>
                </tr>");
            }

            var isPaid = paymentStatus.Equals("Đã thanh toán", StringComparison.OrdinalIgnoreCase)
                || paymentStatus.Contains("Thành công")
                || (paymentMethod.Contains("payOS", StringComparison.OrdinalIgnoreCase) && paymentStatus.Contains("Đã thanh toán"));

            var statusBadgeBg = isPaid ? "#ecfdf5" : "#fefce8";
            var statusBadgeColor = isPaid ? "#047857" : "#a16207";
            var statusBadgeBorder = isPaid ? "#a7f3d0" : "#fde047";
            var badgeText = isPaid ? "✓ Thanh toán payOS thành công (Đã nhận tiền)" : "✓ Đặt hàng COD thành công (Giao hàng tận nơi)";
            var titleText = isPaid ? "Cảm ơn bạn đã hoàn tất thanh toán!" : "Cảm ơn bạn đã đặt hàng tại Gardeners!";
            var descText = isPaid
                ? $"Chào <strong>{recipientName}</strong>, giao dịch thanh toán cho đơn hàng <strong>#{orderCode}</strong> qua payOS VietQR đã được xác nhận thành công trên hệ thống. Đội ngũ Gardeners đang chuẩn bị đóng gói những mầm xanh tươi tốt nhất để trao tận tay bạn."
                : $"Chào <strong>{recipientName}</strong>, đơn hàng <strong>#{orderCode}</strong> của bạn đã được ghi nhận thành công trên hệ thống và sẽ được thanh toán bằng tiền mặt khi nhận hàng.";
            var subjectText = isPaid
                ? $"[Gardeners] Xác nhận thanh toán thành công đơn hàng #{orderCode} 🌱"
                : $"[Gardeners] Xác nhận đặt hàng #{orderCode} - Thanh toán COD 🌱";

            var htmlBody = $@"
<!DOCTYPE html>
<html lang=""vi"">
<head>
    <meta charset=""UTF-8"" />
    <meta name=""viewport"" content=""width=device-width, initial-scale=1.0"" />
    <title>Xác nhận đơn hàng #{orderCode}</title>
</head>
<body style=""margin: 0; padding: 0; background-color: #f4f4f5; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;"">
    <div style=""max-width: 600px; margin: 24px auto; background-color: #ffffff; border-radius: 20px; overflow: hidden; border: 1px solid #e4e4e7; box-shadow: 0 10px 25px rgba(0,0,0,0.05);"">
        <!-- Header Brand -->
        <div style=""background: linear-gradient(135deg, #059669 0%, #0d9488 100%); padding: 28px 24px; text-align: center; color: #ffffff;"">
            <h1 style=""margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;"">🌱 Gardeners Vietnam</h1>
            <p style=""margin: 6px 0 0; font-size: 13px; color: #d1fae5;"">Nâng niu mầm xanh – Đồng hành cùng mọi khu vườn Việt Nam</p>
        </div>

        <!-- Order Status Title Banner -->
        <div style=""padding: 24px 24px 16px; text-align: center;"">
            <div style=""display: inline-block; padding: 6px 16px; border-radius: 9999px; background-color: {statusBadgeBg}; border: 1px solid {statusBadgeBorder}; color: {statusBadgeColor}; font-size: 12px; font-weight: bold; margin-bottom: 12px;"">
                {badgeText}
            </div>
            <h2 style=""margin: 0; font-size: 20px; color: #18181b;"">{titleText}</h2>
            <p style=""margin: 8px 0 0; color: #71717a; font-size: 13px; line-height: 1.5;"">
                {descText}
            </p>
        </div>

        <!-- Order Meta Details -->
        <div style=""margin: 0 24px 16px; padding: 16px; background-color: #fcfcfc; border-radius: 14px; border: 1px solid #f0f0f0;"">
            <table style=""width: 100%; border-collapse: collapse; font-size: 13px;"">
                <tr>
                    <td style=""padding: 4px 0; color: #71717a; width: 45%;"">Mã đơn hàng:</td>
                    <td style=""padding: 4px 0; font-weight: bold; color: #059669; text-align: right;"">#{orderCode}</td>
                </tr>
                <tr>
                    <td style=""padding: 4px 0; color: #71717a;"">Thời gian đặt hàng:</td>
                    <td style=""padding: 4px 0; color: #18181b; text-align: right;"">{orderTime}</td>
                </tr>
                <tr>
                    <td style=""padding: 4px 0; color: #71717a;"">Phương thức thanh toán:</td>
                    <td style=""padding: 4px 0; font-weight: 600; color: #18181b; text-align: right;"">{paymentMethod}</td>
                </tr>
                <tr>
                    <td style=""padding: 4px 0; color: #71717a;"">Trạng thái thanh toán:</td>
                    <td style=""padding: 4px 0; font-weight: bold; color: {statusBadgeColor}; text-align: right;"">{paymentStatus}</td>
                </tr>
            </table>
        </div>

        <!-- Recipient & Shipping Address -->
        <div style=""margin: 0 24px 20px; padding: 16px; background-color: #f8fafc; border-radius: 14px; border: 1px solid #e2e8f0;"">
            <h3 style=""margin: 0 0 8px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; color: #475569;"">📍 Thông tin nhận hàng</h3>
            <div style=""font-size: 13px; color: #1e293b; line-height: 1.6;"">
                <strong>{recipientName}</strong> {(string.IsNullOrWhiteSpace(phone) ? "" : $"• {phone}")}<br />
                {shipAddress}
            </div>
        </div>

        <!-- Items Table -->
        <div style=""margin: 0 24px 20px;"">
            <h3 style=""margin: 0 0 10px; font-size: 13px; text-transform: uppercase; letter-spacing: 0.5px; color: #475569;"">📦 Chi tiết sản phẩm</h3>
            <table style=""width: 100%; border-collapse: collapse;"">
                <thead>
                    <tr style=""background-color: #f4f4f5; border-bottom: 2px solid #e4e4e7;"">
                        <th style=""padding: 8px; text-align: left; font-size: 11px; text-transform: uppercase; color: #52525b;"">Sản phẩm</th>
                        <th style=""padding: 8px; text-align: center; font-size: 11px; text-transform: uppercase; color: #52525b;"">SL</th>
                        <th style=""padding: 8px; text-align: right; font-size: 11px; text-transform: uppercase; color: #52525b;"">Đơn giá</th>
                        <th style=""padding: 8px; text-align: right; font-size: 11px; text-transform: uppercase; color: #52525b;"">Thành tiền</th>
                    </tr>
                </thead>
                <tbody>
                    {itemsHtml}
                </tbody>
            </table>
        </div>

        <!-- Total Calculation -->
        <div style=""margin: 0 24px 24px; padding: 16px; background: #fdfdfd; border-radius: 14px; border: 1px solid #e4e4e7;"">
            <table style=""width: 100%; border-collapse: collapse; font-size: 14px;"">
                <tr>
                    <td style=""padding: 4px 0; font-size: 15px; font-weight: bold; color: #18181b;"">Tổng thanh toán:</td>
                    <td style=""padding: 4px 0; font-size: 18px; font-weight: 800; color: #059669; text-align: right;"">{formattedTotal}</td>
                </tr>
            </table>
        </div>

        <!-- Footer & Support Contact -->
        <div style=""background-color: #fafafa; border-top: 1px solid #f0f0f0; padding: 20px 24px; text-align: center; color: #71717a; font-size: 12px; line-height: 1.6;"">
            <p style=""margin: 0 0 4px;"">Cần hỗ trợ đơn hàng hoặc hướng dẫn kỹ thuật trồng cây? Đội ngũ Gardeners luôn sẵn sàng đồng hành cùng bạn.</p>
            <p style=""margin: 0;"">
                Hotline hỗ trợ: <strong style=""color: #059669;"">1900 8888</strong> • Email: <a href=""mailto:support@gardeners.vn"" style=""color: #059669; text-decoration: none;"">support@gardeners.vn</a>
            </p>
            <p style=""margin: 12px 0 0; font-size: 11px; color: #a1a1aa;"">
                © 2026 Gardeners Vietnam. Bản quyền được bảo hộ.
            </p>
        </div>
    </div>
</body>
</html>";

            using var client = new SmtpClient(smtpHost, port)
            {
                EnableSsl = true,
                Credentials = new NetworkCredential(senderEmail, senderPassword),
                Timeout = 10000
            };

            var message = new MailMessage
            {
                From = new MailAddress(senderEmail, senderName),
                Subject = subjectText,
                IsBodyHtml = true,
                Body = htmlBody
            };

            message.To.Add(new MailAddress(toEmail, recipientName));

            await client.SendMailAsync(message);
            logger?.LogInformation("Đã gửi email xác nhận đơn hàng {OrderCode} thành công tới {Email}", orderCode, toEmail);
            return true;
        }
    }
}

