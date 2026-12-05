using System;
using System.Collections.Generic;
using System.Globalization;

namespace GardenersCleanArchitecture.Domain.Constants
{
    public static class SystemSettingKeys
    {
        public const string RateLimitEnabled = "RATE_LIMIT_ENABLED";
        public const string RateLimitGlobalCapacity = "RATE_LIMIT_GLOBAL_CAPACITY";
        public const string RateLimitGlobalRefill = "RATE_LIMIT_GLOBAL_REFILL_PER_SEC";
        public const string RateLimitClientCapacity = "RATE_LIMIT_CLIENT_CAPACITY";
        public const string RateLimitClientRefill = "RATE_LIMIT_CLIENT_REFILL_PER_SEC";
        public const string MaintenanceMode = "MAINTENANCE_MODE";

        public static readonly Dictionary<string, string> Defaults = new()
        {
            [RateLimitEnabled] = "true",
            [RateLimitGlobalCapacity] = "500",
            [RateLimitGlobalRefill] = "100",
            [RateLimitClientCapacity] = "60",
            [RateLimitClientRefill] = "10",
            [MaintenanceMode] = "false",
            ["ALLOW_REGISTRATION"] = "true",
            ["CHATBOT_ENABLED"] = "true",
            ["DEVELOPER_MODE_ENABLED"] = "false",
            ["DEVELOPER_API_KEYS_JSON"] = "[]",
            ["ANNOUNCEMENTS_ENABLED"] = "true",
            ["AUTO_BACKUP"] = "false",
            ["THEME_COLOR"] = "emerald",
            ["THEME_MODE"] = "system",
            ["ADMIN_BANNER_URL"] = "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=1600&q=80",
            ["AUTH_BANNER_URL"] = "https://images.unsplash.com/photo-1466692476968-aef1dfb1e735?w=1200&auto=format&fit=crop&q=80",
            ["OAUTH_GOOGLE_ENABLED"] = "true",
            ["OAUTH_FACEBOOK_ENABLED"] = "true",
            ["OAUTH_ZALO_ENABLED"] = "true",
            ["GOOGLE_CLIENT_ID"] = "235391110481-vi6j8qte4hq45l5ef3osum3efp2n6bmr.apps.googleusercontent.com",
            ["GOOGLE_CLIENT_SECRET"] = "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",
            ["GOOGLE_REDIRECT_URI"] = "http://localhost:3000/auth/oauth-callback",
            ["GOOGLE_CALENDAR_API_URL"] = "https://www.googleapis.com/calendar/v3",
            ["FACEBOOK_APP_ID"] = "1049283749201928",
            ["FACEBOOK_APP_SECRET"] = "fb_sec_8492049102948201",
            ["ZALO_APP_ID"] = "4820193849102948",
            ["ZALO_APP_SECRET"] = "zalo_sec_920481029481029",
            ["GEMINI_API_KEY"] = "AIzaSyD-gardeners-gemini-ai-key-prod",
            ["CLOUDINARY_CLOUD_NAME"] = "diydtrqcf",
            ["CLOUDINARY_UPLOAD_PRESET"] = "ml_default",
            ["CLOUDINARY_DEFAULT_FOLDER"] = "gardeners",
            ["CLOUDINARY_API_KEY"] = "",
            ["CLOUDINARY_API_SECRET"] = "",
            ["PAYOS_CLIENT_ID"] = "7c1e5a8f-287a-42be-b1e9-92c101a8947b",
            ["PAYOS_API_KEY"] = "98b42cf8-9273-45f8-98e1-0c198a6c8e31",
            ["PAYOS_CHECKSUM_KEY"] = "a84e27f1837c92a7db68f9e018d4512b8793081e7d23f71cba814092b74051b6",
            ["PAYOS_API_URL"] = "https://api-merchant.payos.vn",
            ["PAYOS_RETURN_URL"] = "http://localhost:3000/orders/success",
            ["PAYOS_CANCEL_URL"] = "http://localhost:3000/orders/cancel",
            ["PAYOS_WEBHOOK_URL"] = "http://localhost:5113/api/payment/payos-webhook",

            // Bán hàng & Quản lý Đơn hàng
            ["AUTO_CONFIRM_ORDERS"] = "true",
            ["ALLOW_COD_PAYMENT"] = "true",
            ["LOW_STOCK_THRESHOLD"] = "10",
            ["MAX_ORDER_QUANTITY"] = "50",
            ["MIN_ORDER_VALUE"] = "0",

            // Đánh giá & Cộng đồng
            ["REQUIRE_REVIEW_APPROVAL"] = "false",
            ["ALLOW_PHOTO_REVIEWS"] = "true",
            ["ALLOW_GUEST_BROWSING"] = "true",

            // Bảo mật & Phiên làm việc
            ["SESSION_TIMEOUT_MINUTES"] = "60",
            ["REQUIRE_EMAIL_VERIFICATION"] = "true",
            ["ENABLE_BRUTEFORCE_PROTECTION"] = "true",
            ["MAX_LOGIN_ATTEMPTS"] = "5",
            ["LOCKOUT_DURATION_MINUTES"] = "15",
            ["MIN_PASSWORD_LENGTH"] = "8",
            ["REQUIRE_STRONG_PASSWORD"] = "true",
            ["REQUIRE_ADMIN_2FA"] = "true",
            ["ENABLE_PASSKEY_LOGIN"] = "true",
            ["SINGLE_SESSION_ADMIN"] = "false",
            ["NOTIFY_NEW_DEVICE_LOGIN"] = "true",
            ["ENABLE_IP_WHITELIST_ADMIN"] = "false",
            ["ADMIN_ALLOWED_IPS"] = "127.0.0.1, ::1",
            ["AUDIT_LOG_RETENTION_DAYS"] = "90",
            ["REFRESH_TOKEN_EXPIRY_DAYS"] = "7",
            ["REVOKE_SESSIONS_ON_PASSWORD_CHANGE"] = "true",
            ["MASK_CUSTOMER_PII"] = "false",
            ["AUTO_HIDE_OUT_OF_STOCK"] = "false",

            // Vận chuyển & Giao hàng thông minh
            ["FREESHIP_THRESHOLD"] = "300000",
            ["DEFAULT_SHIPPING_FEE"] = "30000",
            ["ALLOW_EXPRESS_SHIPPING"] = "true",
            ["EXPRESS_SHIPPING_FEE"] = "50000",
            ["ESTIMATED_DELIVERY_DAYS"] = "2 - 4 ngày",

            // Khuyến mãi & Trải nghiệm Giỏ hàng
            ["AUTO_APPLY_BEST_VOUCHER"] = "true",
            ["ALLOW_CUSTOMER_CANCEL_ORDER"] = "true",
            ["CUSTOMER_CANCEL_TIMEOUT_MINUTES"] = "30",
            ["SHOW_ORGANIC_BADGE"] = "true",
            ["FLASH_SALE_BANNER_ENABLED"] = "true",
            ["FLASH_SALE_TITLE"] = "🌱 Mùa Gieo Trồng: Miễn phí vận chuyển cho đơn từ 300.000₫ & Tặng gói hạt giống F1",

            // Thông báo & Vận hành Quản trị
            ["EMAIL_ORDER_CONFIRMATION"] = "true",
            ["EMAIL_ORDER_STATUS_UPDATE"] = "true",
            ["EMAIL_LOW_STOCK_ALERT"] = "true",
            ["ADMIN_NOTIFICATION_EMAIL"] = "admin@gardeners.vn",

            // Điểm thưởng & Khách hàng thân thiết
            ["ENABLE_LOYALTY_PROGRAM"] = "true",
            ["LOYALTY_POINTS_PERCENT"] = "1",
            ["MIN_POINTS_TO_REDEEM"] = "50",

            // Quốc gia, Tiền tệ & Đa ngôn ngữ
            ["STORE_COUNTRY_CODE"] = "VN",
            ["STORE_TIMEZONE"] = "Asia/Ho_Chi_Minh",
            ["DEFAULT_DISPLAY_CURRENCY"] = "vnd",
            ["ALLOW_CURRENCY_SWITCHER"] = "true",
            ["USD_EXCHANGE_RATE"] = "25500",
            ["DEFAULT_LANGUAGE"] = "vi",
            ["ALLOW_LANGUAGE_SWITCHER"] = "true",
            ["LANGUAGE_PACKS_JSON"] = "[]"
        };

        /// <summary>Các khóa nhạy cảm: không trả giá trị thật về client và không ghi giá trị vào audit log.</summary>
        public static bool IsSecret(string key) =>
            key.Contains("SECRET", StringComparison.OrdinalIgnoreCase)
            || key.Contains("API_KEY", StringComparison.OrdinalIgnoreCase)
            || key.Contains("CHECKSUM", StringComparison.OrdinalIgnoreCase);

        public static double GetNumber(Dictionary<string, string> s, string key, double fallback) =>
            s.TryGetValue(key, out var v) && double.TryParse(v, NumberStyles.Float,
                CultureInfo.InvariantCulture, out var d) && d > 0 ? d : fallback;

        public static int GetInt(Dictionary<string, string> s, string key, int fallback = 0) =>
            s.TryGetValue(key, out var v) && int.TryParse(v, out var n) ? n : fallback;

        public static bool GetBool(Dictionary<string, string> s, string key, bool fallback) =>
            s.TryGetValue(key, out var v) && bool.TryParse(v, out var b) ? b : fallback;
    }
}

