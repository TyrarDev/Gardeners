using System;

namespace GardenersCleanArchitecture.Application.DTOs
{
    public class DTO_SystemSetting
    {
        public Guid Id { get; set; }
        public string Key { get; set; } = string.Empty;
        public string Value { get; set; } = string.Empty;
    }

    public class DTO_AuthBannerUpdate
    {
        public string Url { get; set; } = string.Empty;
    }

    public class DTO_CompanyInfo
    {
        public string BrandName { get; set; } = "Gardeners";
        public string BrandTagline { get; set; } = "Nông Nghiệp Xanh";
        public string Description { get; set; } = "Hệ thống bán lẻ vật tư nông nghiệp, hạt giống F1 chọn lọc, đất sạch vi sinh và dụng cụ làm vườn hàng đầu Việt Nam. Nâng niu mầm xanh cùng mọi gia đình.";
        public string Address { get; set; } = "Số 123 Đường Nông Nghiệp Xanh, Phường Tân Quy, Quận 7, TP. Hồ Chí Minh";
        public string Hotline { get; set; } = "1900 8888";
        public string HotlineHours { get; set; } = "08:00 - 21:00";
        public string Email { get; set; } = "hotro@gardeners.vn";
        public string OpeningHours { get; set; } = "08:00 - 21:00 (Cả Thứ 7, Chủ Nhật & Ngày Lễ)";
    }

    public class DTO_ShippingConfig
    {
        public decimal FreeShippingThreshold { get; set; } = 300000;
        public decimal StandardShippingFee { get; set; } = 30000;
        public decimal ExpressShippingSurcharge { get; set; } = 25000;
        public decimal DefaultDiscountPercent { get; set; } = 10;
    }
}
