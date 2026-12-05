import * as XLSX from "xlsx";

export interface DictionaryPhraseItem {
  module: string;
  vi: string;
  sampleEn: string;
}

export interface LanguagePack {
  code: string;
  name: string;
  flag: string;
  enabled: boolean;
  updatedAt: string;
  translations: Record<string, string>;
}

/**
 * Danh sách toàn bộ cụm từ giao diện gốc Tiếng Việt của Website Gardeners
 * (dùng để xuất file mẫu cho Quản trị viên điền bản dịch ngôn ngữ mới).
 */
export const MASTER_DICTIONARY_ITEMS: DictionaryPhraseItem[] = [
  // 1. Thanh điều hướng & Header
  { module: "Header & Điều hướng", vi: "Nâng niu mầm xanh", sampleEn: "Nurturing Green Sprouts" },
  { module: "Header & Điều hướng", vi: "Nông Nghiệp Xanh", sampleEn: "Green Urban Farming" },
  { module: "Header & Điều hướng", vi: "Trang chủ", sampleEn: "Home" },
  { module: "Header & Điều hướng", vi: "Cửa hàng", sampleEn: "Shop" },
  { module: "Header & Điều hướng", vi: "Gian hàng vật tư", sampleEn: "Garden Supplies" },
  { module: "Header & Điều hướng", vi: "Cẩm nang", sampleEn: "Guides" },
  { module: "Header & Điều hướng", vi: "Cẩm nang gieo trồng", sampleEn: "Planting Guides" },
  { module: "Header & Điều hướng", vi: "Ưu đãi", sampleEn: "Vouchers" },
  { module: "Header & Điều hướng", vi: "Kho Voucher & Ưu đãi", sampleEn: "Vouchers & Deals" },
  { module: "Header & Điều hướng", vi: "Đơn hàng", sampleEn: "Orders" },
  { module: "Header & Điều hướng", vi: "Giỏ hàng", sampleEn: "Cart" },
  { module: "Header & Điều hướng", vi: "Yêu thích", sampleEn: "Wishlist" },
  { module: "Header & Điều hướng", vi: "Sản phẩm yêu thích", sampleEn: "Wishlist" },
  { module: "Header & Điều hướng", vi: "Tài khoản", sampleEn: "Account" },
  { module: "Header & Điều hướng", vi: "Đăng nhập", sampleEn: "Sign In" },
  { module: "Header & Điều hướng", vi: "Đăng nhập ngay", sampleEn: "Sign In Now" },
  { module: "Header & Điều hướng", vi: "Đăng nhập tài khoản", sampleEn: "Account Sign In" },
  { module: "Header & Điều hướng", vi: "Đang đăng nhập...", sampleEn: "Signing in..." },
  { module: "Header & Điều hướng", vi: "Đăng ký miễn phí", sampleEn: "Sign Up Free" },
  { module: "Header & Điều hướng", vi: "Đăng xuất", sampleEn: "Sign Out" },
  { module: "Header & Điều hướng", vi: "Đăng xuất tài khoản", sampleEn: "Sign Out" },
  { module: "Header & Điều hướng", vi: "Tìm kiếm", sampleEn: "Search" },
  { module: "Header & Điều hướng", vi: "Tìm kiếm (Ctrl + K)", sampleEn: "Search (Ctrl + K)" },
  { module: "Header & Điều hướng", vi: "Tìm cây cảnh, hạt giống, phân bón, dụng cụ làm vườn...", sampleEn: "Search plants, seeds, fertilizers, garden tools..." },
  { module: "Header & Điều hướng", vi: "Cửa hàng nông nghiệp xanh – Phân bón, hạt giống & cây cảnh chất lượng cao", sampleEn: "Green Urban Agriculture – Premium Seeds, Fertilizers & Ornamental Plants" },
  { module: "Header & Điều hướng", vi: "Miễn phí vận chuyển toàn quốc cho đơn hàng từ 300.000đ", sampleEn: "Free nationwide shipping on orders over 300,000₫" },
  { module: "Header & Điều hướng", vi: "100% Nguồn gốc chính hãng – Cam kết hạt giống F1 nảy mầm khỏe", sampleEn: "100% Authentic Origin – High-Germination F1 Seeds Guaranteed" },
  { module: "Header & Điều hướng", vi: "Hotline tư vấn kỹ thuật gieo trồng 24/7: 1900 8888", sampleEn: "24/7 Planting Support Hotline: 1900 8888" },

  // 2. Menu Tài khoản bên phải (UserRightNav)
  { module: "Menu Tài khoản", vi: "Tài khoản Gardeners", sampleEn: "Gardeners Account" },
  { module: "Menu Tài khoản", vi: "Đã xác thực", sampleEn: "Verified" },
  { module: "Menu Tài khoản", vi: "Chưa đăng nhập", sampleEn: "Not signed in" },
  { module: "Menu Tài khoản", vi: "Đăng nhập để xem tiến độ giao hàng, voucher và điểm thưởng", sampleEn: "Sign in to track deliveries, vouchers, and loyalty points" },
  { module: "Menu Tài khoản", vi: "Tài khoản & Đơn hàng", sampleEn: "Account & Orders" },
  { module: "Menu Tài khoản", vi: "Hồ sơ cá nhân", sampleEn: "My Profile" },
  { module: "Menu Tài khoản", vi: "Xem & cập nhật thông tin cá nhân", sampleEn: "View & edit personal profile" },
  { module: "Menu Tài khoản", vi: "Đơn mua của tôi", sampleEn: "My Orders" },
  { module: "Menu Tài khoản", vi: "Đơn Mua Của Tôi", sampleEn: "My Orders" },
  { module: "Menu Tài khoản", vi: "Theo dõi trạng thái giao & lịch sử", sampleEn: "Track delivery status & order history" },
  { module: "Menu Tài khoản", vi: "Sản phẩm đang chọn & thanh toán", sampleEn: "Selected items & checkout" },
  { module: "Menu Tài khoản", vi: "Bộ sưu tập lưu để mua sau", sampleEn: "Saved items for later" },
  { module: "Menu Tài khoản", vi: "Cài đặt & Dữ liệu web", sampleEn: "Web Settings & Preferences" },
  { module: "Menu Tài khoản", vi: "Giao diện Darkmode, xóa giỏ hàng & lịch sử", sampleEn: "Theme, language, currency & browser cache" },
  { module: "Menu Tài khoản", vi: "Tiện ích & Ưu đãi Gardeners", sampleEn: "Gardeners Utilities & Perks" },
  { module: "Menu Tài khoản", vi: "Hạt giống F1, đất sạch, phân bón hữu cơ", sampleEn: "F1 seeds, organic soil & bio-fertilizers" },
  { module: "Menu Tài khoản", vi: "Săn mã giảm giá & Freeship đơn hàng", sampleEn: "Claim discount codes & free shipping" },
  { module: "Menu Tài khoản", vi: "Kỹ thuật ươm hạt, phối đất & trị sâu bệnh", sampleEn: "Seedling, soil mixing & pest care guides" },
  { module: "Menu Tài khoản", vi: "Bảng điều khiển & Cấu hình", sampleEn: "Admin Dashboard & Settings" },
  { module: "Menu Tài khoản", vi: "Tư vấn kỹ thuật gieo trồng 24/7", sampleEn: "24/7 Agricultural Tech Support" },

  // 3. Trang chủ (Home)
  { module: "Trang chủ", vi: "Thông báo", sampleEn: "Announcement" },
  { module: "Trang chủ", vi: "Xem ưu đãi", sampleEn: "View Deals" },
  { module: "Trang chủ", vi: "Nông nghiệp Đô thị thông minh & Hữu cơ trọn gói", sampleEn: "Smart & All-in-One Organic Urban Gardening" },
  { module: "Trang chủ", vi: "Xanh Ngát & Dồi Dào", sampleEn: "Lush & Abundant" },
  { module: "Trang chủ", vi: "🌱 Tất cả sản phẩm", sampleEn: "🌱 All Products" },
  { module: "Trang chủ", vi: "Tất cả sản phẩm", sampleEn: "All Products" },
  { module: "Trang chủ", vi: "Vật tư & Hạt giống tuyển chọn", sampleEn: "Curated Seeds & Supplies" },
  { module: "Trang chủ", vi: "Tất Cả Sản Phẩm Nông Nghiệp", sampleEn: "All Gardening Supplies" },
  { module: "Trang chủ", vi: "Sản Phẩm Bán Chạy Nhất", sampleEn: "Best-Selling Products" },
  { module: "Trang chủ", vi: "Được nhiều nhà vườn và gia đình tin dùng nhất trong mùa vụ này", sampleEn: "Most trusted by home gardeners and urban growers this season" },
  { module: "Trang chủ", vi: "Tuyển chọn hàng đầu", sampleEn: "Top Picks" },
  { module: "Trang chủ", vi: "Xem tất cả", sampleEn: "View All" },
  { module: "Trang chủ", vi: "Xem tất cả danh mục", sampleEn: "View All Categories" },
  { module: "Trang chủ", vi: "Xem lại tất cả sản phẩm", sampleEn: "Reset & View All Products" },
  { module: "Trang chủ", vi: "Xem nhanh", sampleEn: "Quick View" },
  { module: "Trang chủ", vi: "Tìm nhanh: Cà chua bi, Đất Namix, Trùn quế, Chậu nhựa, Bình xịt...", sampleEn: "Quick search: Cherry tomato, Namix soil, Vermicompost, Planters..." },
  { module: "Trang chủ", vi: "Hạt giống", sampleEn: "Seeds" },
  { module: "Trang chủ", vi: "Đất trồng & Giá thể", sampleEn: "Soil & Growing Media" },
  { module: "Trang chủ", vi: "Phân bón & Thuốc", sampleEn: "Fertilizers & Bio-Care" },
  { module: "Trang chủ", vi: "Chậu & Dụng cụ", sampleEn: "Pots & Garden Tools" },
  { module: "Trang chủ", vi: "Gợi ý theo diện tích nhà bạn", sampleEn: "Tailored by Your Living Space" },
  { module: "Trang chủ", vi: "Giải Pháp Quy Hoạch Vườn Đô Thị", sampleEn: "Urban Garden Planning Solutions" },
  { module: "Trang chủ", vi: "Ban công chung cư", sampleEn: "Apartment Balcony" },
  { module: "Trang chủ", vi: "Sân thượng đón nắng", sampleEn: "Sunny Rooftop" },
  { module: "Trang chủ", vi: "Bàn làm việc & Trong nhà", sampleEn: "Desk & Indoor Corner" },
  { module: "Trang chủ", vi: "Nguyên tắc bố trí & Kỹ thuật canh tác:", sampleEn: "Layout Principles & Cultivation Tips:" },
  { module: "Trang chủ", vi: "Thời gian cho thu hoạch:", sampleEn: "Estimated Harvest Time:" },
  { module: "Trang chủ", vi: "Bắt đầu với vật tư phù hợp", sampleEn: "Start with Matching Supplies" },
  { module: "Trang chủ", vi: "Xem sản phẩm trong Carousel", sampleEn: "Browse Matching Products" },
  { module: "Trang chủ", vi: "Thời tiết & Thời vụ nông nghiệp", sampleEn: "Weather & Planting Calendar" },
  { module: "Trang chủ", vi: "Cảnh Báo Tưới Cây & Lịch Mùa Vụ Thực Tế", sampleEn: "Live Watering Advisory & Seasonal Crop Guide" },
  { module: "Trang chủ", vi: "Quy cách đóng gói:", sampleEn: "Packaging Option:" },
  { module: "Trang chủ", vi: "Số lượng:", sampleEn: "Quantity:" },
  { module: "Trang chủ", vi: "Hướng dẫn gieo trồng & Sử dụng chuẩn kỹ thuật:", sampleEn: "Technical Planting & Usage Instructions:" },
  { module: "Trang chủ", vi: "Đóng", sampleEn: "Close" },

  // 4. Cửa hàng, Sản phẩm & Bộ lọc
  { module: "Cửa hàng & Bộ lọc", vi: "Cửa hàng Nông Nghiệp", sampleEn: "Garden Store" },
  { module: "Cửa hàng & Bộ lọc", vi: "Danh Mục Sản Phẩm Chính Hãng", sampleEn: "Authentic Product Catalog" },
  { module: "Cửa hàng & Bộ lọc", vi: "Nông Nghiệp Đô Thị & Vật Tư Làm Vườn", sampleEn: "Urban Agriculture & Gardening Supplies" },
  { module: "Cửa hàng & Bộ lọc", vi: "Sẵn có trong kho", sampleEn: "In Stock" },
  { module: "Cửa hàng & Bộ lọc", vi: "Cam kết chất lượng", sampleEn: "Quality Guaranteed" },
  { module: "Cửa hàng & Bộ lọc", vi: "100% Nảy mầm", sampleEn: "100% Germination" },
  { module: "Cửa hàng & Bộ lọc", vi: "Bộ lọc nâng cao", sampleEn: "Advanced Filters" },
  { module: "Cửa hàng & Bộ lọc", vi: "Bộ lọc sản phẩm", sampleEn: "Product Filters" },
  { module: "Cửa hàng & Bộ lọc", vi: "Áp dụng bộ lọc", sampleEn: "Apply Filters" },
  { module: "Cửa hàng & Bộ lọc", vi: "Xóa tất cả", sampleEn: "Clear All" },
  { module: "Cửa hàng & Bộ lọc", vi: "Xóa toàn bộ bộ lọc", sampleEn: "Reset All Filters" },
  { module: "Cửa hàng & Bộ lọc", vi: "Danh mục nông nghiệp", sampleEn: "Product Categories" },
  { module: "Cửa hàng & Bộ lọc", vi: "🌾 Tất cả danh mục", sampleEn: "🌾 All Categories" },
  { module: "Cửa hàng & Bộ lọc", vi: "Tất cả danh mục", sampleEn: "All Categories" },
  { module: "Cửa hàng & Bộ lọc", vi: "Khoảng giá (VNĐ)", sampleEn: "Price Range (VND)" },
  { module: "Cửa hàng & Bộ lọc", vi: "Khoảng giá (USD)", sampleEn: "Price Range (USD)" },
  { module: "Cửa hàng & Bộ lọc", vi: "Tất cả mức giá", sampleEn: "All Prices" },
  { module: "Cửa hàng & Bộ lọc", vi: "Đánh giá tối thiểu", sampleEn: "Minimum Rating" },
  { module: "Cửa hàng & Bộ lọc", vi: "Từ 4.5 sao trở lên", sampleEn: "4.5 stars & up" },
  { module: "Cửa hàng & Bộ lọc", vi: "Từ 4.0 sao trở lên", sampleEn: "4.0 stars & up" },
  { module: "Cửa hàng & Bộ lọc", vi: "Tất cả đánh giá", sampleEn: "All Ratings" },
  { module: "Cửa hàng & Bộ lọc", vi: "Tình trạng hàng & Tùy chọn", sampleEn: "Availability & Options" },
  { module: "Cửa hàng & Bộ lọc", vi: "Chỉ còn hàng", sampleEn: "In Stock Only" },
  { module: "Cửa hàng & Bộ lọc", vi: "Chỉ hiện sản phẩm còn hàng", sampleEn: "In-stock items only" },
  { module: "Cửa hàng & Bộ lọc", vi: "Combo làm vườn", sampleEn: "Garden Combos" },
  { module: "Cửa hàng & Bộ lọc", vi: "Chỉ Wishlist", sampleEn: "Wishlist Only" },
  { module: "Cửa hàng & Bộ lọc", vi: "Giao Hỏa Tốc Đô Thị", sampleEn: "2H Express Urban Delivery" },
  { module: "Cửa hàng & Bộ lọc", vi: "Đang lọc theo:", sampleEn: "Active filters:" },
  { module: "Cửa hàng & Bộ lọc", vi: "Tìm kiếm gần đây", sampleEn: "Recent Searches" },
  { module: "Cửa hàng & Bộ lọc", vi: "Thêm giỏ", sampleEn: "Add" },
  { module: "Cửa hàng & Bộ lọc", vi: "Thêm vào giỏ", sampleEn: "Add to Cart" },
  { module: "Cửa hàng & Bộ lọc", vi: "Thêm vào giỏ hàng", sampleEn: "Add to Cart" },
  { module: "Cửa hàng & Bộ lọc", vi: "Mua ngay", sampleEn: "Buy Now" },
  { module: "Cửa hàng & Bộ lọc", vi: "Chia sẻ", sampleEn: "Share" },
  { module: "Cửa hàng & Bộ lọc", vi: "100% Chính hãng", sampleEn: "100% Authentic" },
  { module: "Cửa hàng & Bộ lọc", vi: "Bảo đảm nguồn gốc", sampleEn: "Verified Origin" },
  { module: "Cửa hàng & Bộ lọc", vi: "Giao hỏa tốc 2h", sampleEn: "2-Hour Express" },
  { module: "Cửa hàng & Bộ lọc", vi: "Đóng gói chuẩn vườn", sampleEn: "Nursery-Safe Packing" },
  { module: "Cửa hàng & Bộ lọc", vi: "Đổi trả 7 ngày", sampleEn: "7-Day Return" },
  { module: "Cửa hàng & Bộ lọc", vi: "Nếu lỗi nảy mầm / bể vỡ", sampleEn: "For damaged or non-viable seeds" },
  { module: "Cửa hàng & Bộ lọc", vi: "Tư vấn kỹ thuật", sampleEn: "Expert Advice" },
  { module: "Cửa hàng & Bộ lọc", vi: "Kỹ sư nông nghiệp 24/7", sampleEn: "24/7 Agronomist Support" },
  { module: "Cửa hàng & Bộ lọc", vi: "Không tìm thấy sản phẩm phù hợp", sampleEn: "No matching products found" },
  { module: "Cửa hàng & Bộ lọc", vi: "Không tìm thấy sản phẩm nào phù hợp", sampleEn: "No matching products found" },

  // 5. Giỏ hàng, Yêu thích & Thanh toán
  { module: "Giỏ hàng & Thanh toán", vi: "Giỏ hàng & Đặt hàng", sampleEn: "Shopping Cart & Checkout" },
  { module: "Giỏ hàng & Thanh toán", vi: "Giỏ hàng của bạn", sampleEn: "Your Shopping Cart" },
  { module: "Giỏ hàng & Thanh toán", vi: "Giỏ hàng của bạn đang trống", sampleEn: "Your cart is currently empty" },
  { module: "Giỏ hàng & Thanh toán", vi: "Tiếp tục chọn cây & vật tư", sampleEn: "Continue Shopping" },
  { module: "Giỏ hàng & Thanh toán", vi: "Tiếp tục mua hàng", sampleEn: "Continue Shopping" },
  { module: "Giỏ hàng & Thanh toán", vi: "Khám phá sản phẩm ngay", sampleEn: "Explore Products Now" },
  { module: "Giỏ hàng & Thanh toán", vi: "Khám phá cửa hàng ngay", sampleEn: "Explore Store Now" },
  { module: "Giỏ hàng & Thanh toán", vi: "Về trang chủ", sampleEn: "Back to Home" },
  { module: "Giỏ hàng & Thanh toán", vi: "Kiểm tra số lượng trước khi đặt", sampleEn: "Review quantities before placing order" },
  { module: "Giỏ hàng & Thanh toán", vi: "Thông tin nhận hàng", sampleEn: "Delivery Information" },
  { module: "Giỏ hàng & Thanh toán", vi: "Địa chỉ để nhân viên giao cây giống và vật tư tận nhà", sampleEn: "Shipping address for plants and gardening supplies" },
  { module: "Giỏ hàng & Thanh toán", vi: "Lấy thông tin từ tài khoản của tôi", sampleEn: "Fill from my account profile" },
  { module: "Giỏ hàng & Thanh toán", vi: "Lấy thông tin đã đặt", sampleEn: "Use saved address" },
  { module: "Giỏ hàng & Thanh toán", vi: "Họ và tên người nhận", sampleEn: "Recipient Full Name" },
  { module: "Giỏ hàng & Thanh toán", vi: "Số điện thoại liên hệ", sampleEn: "Phone Number" },
  { module: "Giỏ hàng & Thanh toán", vi: "Email nhận hóa đơn & hướng dẫn gieo trồng", sampleEn: "Email for e-invoice & care guide" },
  { module: "Giỏ hàng & Thanh toán", vi: "Ghi chú thêm cho người vận chuyển (tùy chọn)", sampleEn: "Delivery notes (optional)" },
  { module: "Giỏ hàng & Thanh toán", vi: "Hình thức vận chuyển", sampleEn: "Shipping Method" },
  { module: "Giỏ hàng & Thanh toán", vi: "Giao hàng tiêu chuẩn", sampleEn: "Standard Shipping" },
  { module: "Giỏ hàng & Thanh toán", vi: "Giao hỏa tốc cây tươi", sampleEn: "Express Live-Plant Delivery" },
  { module: "Giỏ hàng & Thanh toán", vi: "Giao nhanh toàn quốc", sampleEn: "Nationwide Fast Delivery" },
  { module: "Giỏ hàng & Thanh toán", vi: "Tóm tắt đơn hàng", sampleEn: "Order Summary" },
  { module: "Giỏ hàng & Thanh toán", vi: "Áp dụng", sampleEn: "Apply" },
  { module: "Giỏ hàng & Thanh toán", vi: "Phương thức thanh toán", sampleEn: "Payment Method" },
  { module: "Giỏ hàng & Thanh toán", vi: "Phương thức thanh toán:", sampleEn: "Payment Method:" },
  { module: "Giỏ hàng & Thanh toán", vi: "Tiền mặt khi nhận (COD)", sampleEn: "Cash on Delivery (COD)" },
  { module: "Giỏ hàng & Thanh toán", vi: "Chuyển khoản qua payOS", sampleEn: "Online Bank QR via PayOS" },
  { module: "Giỏ hàng & Thanh toán", vi: "Miễn phí", sampleEn: "Free" },
  { module: "Giỏ hàng & Thanh toán", vi: "Tổng thanh toán:", sampleEn: "Total Payment:" },
  { module: "Giỏ hàng & Thanh toán", vi: "Thanh toán ngay qua payOS", sampleEn: "Pay Now via PayOS QR" },
  { module: "Giỏ hàng & Thanh toán", vi: "Xác nhận đặt hàng (COD)", sampleEn: "Place Order (COD)" },
  { module: "Giỏ hàng & Thanh toán", vi: "Đang xử lý đơn hàng...", sampleEn: "Processing your order..." },
  { module: "Giỏ hàng & Thanh toán", vi: "Đặt hàng thành công!", sampleEn: "Order Placed Successfully!" },
  { module: "Giỏ hàng & Thanh toán", vi: "Sản phẩm yêu thích của bạn", sampleEn: "Your Saved Wishlist" },
  { module: "Giỏ hàng & Thanh toán", vi: "Danh sách yêu thích đang trống", sampleEn: "Your wishlist is empty" },
  { module: "Giỏ hàng & Thanh toán", vi: "Thêm tất cả vào giỏ", sampleEn: "Add All to Cart" },

  // 6. Đơn hàng, Voucher & Cẩm nang
  { module: "Đơn hàng & Ưu đãi", vi: "Quản Lý Lịch Sử & Tiến Độ Giao Vận", sampleEn: "Order History & Delivery Tracking" },
  { module: "Đơn hàng & Ưu đãi", vi: "Tất cả đơn", sampleEn: "All Orders" },
  { module: "Đơn hàng & Ưu đãi", vi: "Chờ xác nhận", sampleEn: "Pending" },
  { module: "Đơn hàng & Ưu đãi", vi: "Đang giao", sampleEn: "Shipping" },
  { module: "Đơn hàng & Ưu đãi", vi: "Đang vận chuyển", sampleEn: "In Transit" },
  { module: "Đơn hàng & Ưu đãi", vi: "Hoàn thành", sampleEn: "Completed" },
  { module: "Đơn hàng & Ưu đãi", vi: "Đã hủy", sampleEn: "Cancelled" },
  { module: "Đơn hàng & Ưu đãi", vi: "Mua lại", sampleEn: "Buy Again" },
  { module: "Đơn hàng & Ưu đãi", vi: "Trả hàng / Hoàn tiền", sampleEn: "Return / Refund" },
  { module: "Đơn hàng & Ưu đãi", vi: "Yêu cầu Trả hàng / Hoàn tiền", sampleEn: "Request Return / Refund" },
  { module: "Đơn hàng & Ưu đãi", vi: "Xem chi tiết", sampleEn: "View Details" },
  { module: "Đơn hàng & Ưu đãi", vi: "Hủy đơn hàng", sampleEn: "Cancel Order" },
  { module: "Đơn hàng & Ưu đãi", vi: "Chưa có đơn hàng nào khớp bộ lọc", sampleEn: "No orders match the selected filter" },
  { module: "Đơn hàng & Ưu đãi", vi: "Xem tất cả đơn", sampleEn: "View All Orders" },
  { module: "Đơn hàng & Ưu đãi", vi: "Khám phá Gian hàng", sampleEn: "Browse Store" },
  { module: "Đơn hàng & Ưu đãi", vi: "Mã giảm giá", sampleEn: "Discount Voucher" },
  { module: "Đơn hàng & Ưu đãi", vi: "Đơn tối thiểu:", sampleEn: "Min. order:" },
  { module: "Đơn hàng & Ưu đãi", vi: "Lưu mã ngay", sampleEn: "Save Code" },
  { module: "Đơn hàng & Ưu đãi", vi: "Kiểm tra", sampleEn: "Verify" },
  { module: "Đơn hàng & Ưu đãi", vi: "Xem tất cả Voucher", sampleEn: "View All Vouchers" },
  { module: "Đơn hàng & Ưu đãi", vi: "Xem tất cả Cẩm nang", sampleEn: "View All Guides" },
  { module: "Đơn hàng & Ưu đãi", vi: "Lịch sử thanh toán & Hóa đơn", sampleEn: "Payment & Invoice History" },

  // 7. Cài đặt giao diện khách hàng (UserSettingsModal)
  { module: "Cài đặt người dùng", vi: "Cài đặt", sampleEn: "Settings" },
  { module: "Cài đặt người dùng", vi: "Cài đặt ứng dụng", sampleEn: "Application Settings" },
  { module: "Cài đặt người dùng", vi: "Tất cả", sampleEn: "All" },
  { module: "Cài đặt người dùng", vi: "Giao diện & Trợ năng", sampleEn: "Appearance & Accessibility" },
  { module: "Cài đặt người dùng", vi: "Mua sắm", sampleEn: "Shopping" },
  { module: "Cài đặt người dùng", vi: "Tìm kiếm & Tương tác", sampleEn: "Search & Interaction" },
  { module: "Cài đặt người dùng", vi: "Tìm kiếm & Phản hồi tương tác", sampleEn: "Search & Feedback" },
  { module: "Cài đặt người dùng", vi: "Bộ nhớ & Dữ liệu", sampleEn: "Storage & Data" },
  { module: "Cài đặt người dùng", vi: "Giao diện sáng", sampleEn: "Light" },
  { module: "Cài đặt người dùng", vi: "Giao diện tối", sampleEn: "Dark" },
  { module: "Cài đặt người dùng", vi: "Theo thiết bị", sampleEn: "System" },
  { module: "Cài đặt người dùng", vi: "Ngôn ngữ hiển thị", sampleEn: "Display Language" },
  { module: "Cài đặt người dùng", vi: "Cỡ chữ hiển thị", sampleEn: "Font Size" },
  { module: "Cài đặt người dùng", vi: "Giảm hiệu ứng động", sampleEn: "Reduce Motion" },
  { module: "Cài đặt người dùng", vi: "Đơn vị tiền tệ tham khảo", sampleEn: "Reference Currency" },
  { module: "Cài đặt người dùng", vi: "Tự động gợi ý và áp dụng mã giảm giá tốt nhất", sampleEn: "Auto-suggest & apply best voucher" },
  { module: "Cài đặt người dùng", vi: "Ghi nhớ địa chỉ và thông tin nhận hàng", sampleEn: "Remember shipping address & contact" },
  { module: "Cài đặt người dùng", vi: "Lưu danh sách cây cảnh và vật tư đã xem", sampleEn: "Save recently viewed plants & supplies" },
  { module: "Cài đặt người dùng", vi: "Hiệu ứng âm thanh khi thao tác", sampleEn: "UI Sound Effects" },
  { module: "Cài đặt người dùng", vi: "Tự động gợi ý từ khóa khi gõ tìm kiếm", sampleEn: "Search keyword autocomplete" },
  { module: "Cài đặt người dùng", vi: "Lưu lịch sử tìm kiếm gần đây", sampleEn: "Save recent search history" },
  { module: "Cài đặt người dùng", vi: "Đặt lại tất cả dữ liệu web", sampleEn: "Reset All Browser Data" },
  { module: "Cài đặt người dùng", vi: "Hủy bỏ", sampleEn: "Cancel" },

  // 8. Chân trang & Chatbot AI
  { module: "Chân trang & Chatbot AI", vi: "Giao hàng toàn quốc", sampleEn: "Nationwide Shipping" },
  { module: "Chân trang & Chatbot AI", vi: "Miễn phí vận chuyển từ 300.000đ", sampleEn: "Free shipping from 300,000₫" },
  { module: "Chân trang & Chatbot AI", vi: "100% Nguồn gốc F1", sampleEn: "100% Authentic F1" },
  { module: "Chân trang & Chatbot AI", vi: "Cam kết tỷ lệ nảy mầm trên 85%", sampleEn: "Over 85% germination rate guaranteed" },
  { module: "Chân trang & Chatbot AI", vi: "Đổi trả trong 7 ngày", sampleEn: "7-Day Easy Return" },
  { module: "Chân trang & Chatbot AI", vi: "Hoàn tiền 100% nếu sản phẩm lỗi", sampleEn: "100% refund on defective items" },
  { module: "Chân trang & Chatbot AI", vi: "Tư vấn kỹ thuật 24/7", sampleEn: "24/7 Plant Care Support" },
  { module: "Chân trang & Chatbot AI", vi: "Danh mục sản phẩm", sampleEn: "Product Categories" },
  { module: "Chân trang & Chatbot AI", vi: "Hạt giống rau củ F1", sampleEn: "F1 Vegetable Seeds" },
  { module: "Chân trang & Chatbot AI", vi: "Hạt giống hoa & cỏ cảnh", sampleEn: "Flower & Ornamental Seeds" },
  { module: "Chân trang & Chatbot AI", vi: "Đất sạch & Giá thể Namix", sampleEn: "Organic Soil & Growing Media" },
  { module: "Chân trang & Chatbot AI", vi: "Phân trùn quế & hữu cơ", sampleEn: "Vermicompost & Bio-Fertilizers" },
  { module: "Chân trang & Chatbot AI", vi: "Chậu nhựa thông minh", sampleEn: "Self-Watering Planters" },
  { module: "Chân trang & Chatbot AI", vi: "Dụng cụ & Kéo làm vườn", sampleEn: "Pruning Shears & Garden Tools" },
  { module: "Chân trang & Chatbot AI", vi: "Chế phẩm sinh học vi sinh", sampleEn: "Microbial Bio-Pesticides" },
  { module: "Chân trang & Chatbot AI", vi: "Hỗ trợ khách hàng", sampleEn: "Customer Support" },
  { module: "Chân trang & Chatbot AI", vi: "Hướng dẫn đặt hàng", sampleEn: "How to Order" },
  { module: "Chân trang & Chatbot AI", vi: "Tra cứu tình trạng đơn", sampleEn: "Track Your Order" },
  { module: "Chân trang & Chatbot AI", vi: "Chính sách vận chuyển", sampleEn: "Shipping Policy" },
  { module: "Chân trang & Chatbot AI", vi: "Chính sách đổi trả & hoàn tiền", sampleEn: "Return & Refund Policy" },
  { module: "Chân trang & Chatbot AI", vi: "Câu hỏi thường gặp (FAQ)", sampleEn: "Frequently Asked Questions (FAQ)" },
  { module: "Chân trang & Chatbot AI", vi: "Gửi yêu cầu hỗ trợ", sampleEn: "Submit Support Ticket" },
  { module: "Chân trang & Chatbot AI", vi: "Về Gardeners", sampleEn: "About Gardeners" },
  { module: "Chân trang & Chatbot AI", vi: "Câu chuyện thương hiệu", sampleEn: "Our Story" },
  { module: "Chân trang & Chatbot AI", vi: "Vườn ươm & Showroom", sampleEn: "Nursery & Showroom" },
  { module: "Chân trang & Chatbot AI", vi: "Chương trình Khách hàng thân thiết", sampleEn: "Loyalty Program" },
  { module: "Chân trang & Chatbot AI", vi: "Hợp tác đại lý & Nhà vườn", sampleEn: "Partner & Wholesale" },
  { module: "Chân trang & Chatbot AI", vi: "Tuyển dụng nhân sự", sampleEn: "Careers" },
  { module: "Chân trang & Chatbot AI", vi: "Cổng Nhà phát triển (Public API)", sampleEn: "Developer Portal (Public API)" },
  { module: "Chân trang & Chatbot AI", vi: "Cổng Quản trị viên (Admin)", sampleEn: "Admin Portal" },
  { module: "Chân trang & Chatbot AI", vi: "Ưu đãi & Bản tin", sampleEn: "Newsletter & Offers" },
  { module: "Chân trang & Chatbot AI", vi: "Nhập email của bạn...", sampleEn: "Enter your email..." },
  { module: "Chân trang & Chatbot AI", vi: "Đăng ký nhận tin", sampleEn: "Subscribe" },
  { module: "Chân trang & Chatbot AI", vi: "Kết nối với Gardeners", sampleEn: "Connect with Gardeners" },
  { module: "Chân trang & Chatbot AI", vi: "Chứng nhận nông nghiệp sạch", sampleEn: "Certified Clean Agriculture" },
  { module: "Chân trang & Chatbot AI", vi: "Đã thông báo Bộ Công Thương", sampleEn: "Registered with MOIT" },
  { module: "Chân trang & Chatbot AI", vi: "© 2026 Gardeners Vietnam. Tất cả quyền được bảo lưu.", sampleEn: "© 2026 Gardeners Vietnam. All rights reserved." },
  { module: "Chân trang & Chatbot AI", vi: "Điều khoản dịch vụ", sampleEn: "Terms of Service" },
  { module: "Chân trang & Chatbot AI", vi: "Điều khoản sử dụng", sampleEn: "Terms of Use" },
  { module: "Chân trang & Chatbot AI", vi: "Chính sách bảo mật", sampleEn: "Privacy Policy" },
  { module: "Chân trang & Chatbot AI", vi: "Quy chế hoạt động", sampleEn: "Operating Policy" },
  { module: "Chân trang & Chatbot AI", vi: "Hỏi AI", sampleEn: "Ask AI" },
  { module: "Chân trang & Chatbot AI", vi: "Trợ lý Cây Trồng AI", sampleEn: "AI Plant Care Assistant" },
  { module: "Chân trang & Chatbot AI", vi: "Tài liệu Gardeners", sampleEn: "Gardeners Knowledge Base" },
  { module: "Chân trang & Chatbot AI", vi: "Nguồn tham khảo:", sampleEn: "References:" },
  { module: "Chân trang & Chatbot AI", vi: "Sản phẩm khuyên dùng tại Gardeners:", sampleEn: "Recommended Gardeners Supplies:" },
  { module: "Chân trang & Chatbot AI", vi: "Nhấn Enter để gửi, Shift + Enter xuống dòng", sampleEn: "Press Enter to send, Shift + Enter for new line" },

  // 9. Cụm từ ghép có chứa số động (hỗ trợ dịch mẫu câu có số lượng)
  { module: "Thời tiết & Khu vườn", vi: "Vị trí của tôi", sampleEn: "My Location" },
  { module: "Thời tiết & Khu vườn", vi: "Đang định vị...", sampleEn: "Locating..." },
  { module: "Thời tiết & Khu vườn", vi: "Độ ẩm", sampleEn: "Humidity" },
  { module: "Thời tiết & Khu vườn", vi: "Khả năng mưa", sampleEn: "Rain Chance" },
  { module: "Thời tiết & Khu vườn", vi: "Chỉ số UV", sampleEn: "UV Index" },
  { module: "Thời tiết & Khu vườn", vi: "Sức gió", sampleEn: "Wind Speed" },
  { module: "Thời tiết & Khu vườn", vi: "Hôm nay", sampleEn: "Today" },
  { module: "Thời tiết & Khu vườn", vi: "Ngày mai", sampleEn: "Tomorrow" },
  { module: "Thời tiết & Khu vườn", vi: "Khung giờ tưới khuyến nghị", sampleEn: "Recommended Watering Time" },
  { module: "Thời tiết & Khu vườn", vi: "Hướng dẫn thao tác chăm vườn hôm nay:", sampleEn: "Today's Garden Care Checklist:" },
  { module: "Thời tiết & Khu vườn", vi: "Mở Khu vườn & Lịch tưới của tôi →", sampleEn: "Open My Garden & Watering Schedule →" },
  { module: "Thời tiết & Khu vườn", vi: "Xem hạt giống", sampleEn: "View Seeds" },
  { module: "Thời tiết & Khu vườn", vi: "Lập lịch", sampleEn: "Schedule" },
  { module: "Thời tiết & Khu vườn", vi: "Gieo vào vườn", sampleEn: "Plant in Garden" },
  { module: "Thời tiết & Khu vườn", vi: "Mua hạt", sampleEn: "Buy Seeds" },
  { module: "Mẫu câu động", vi: "Đang phân tích cho {n} cây trong vườn", sampleEn: "Analyzing {n} plants in your garden" },
  { module: "Mẫu câu động", vi: "Nảy mầm {n} ngày", sampleEn: "Sprouts in {n} days" },
  { module: "Mẫu câu động", vi: "Sẵn {n} sản phẩm", sampleEn: "{n} in stock" },
  { module: "Mẫu câu động", vi: "Còn {n} sản phẩm", sampleEn: "{n} left in stock" },
  { module: "Mẫu câu động", vi: "({n} đánh giá)", sampleEn: "({n} reviews)" },
  { module: "Mẫu câu động", vi: "Dưới {price}", sampleEn: "Under {price}" },
  { module: "Mẫu câu động", vi: "Trên {price}", sampleEn: "Over {price}" },
];

export const TOTAL_DICTIONARY_COUNT = MASTER_DICTIONARY_ITEMS.length;

/**
 * Tải xuống tệp mẫu từ điển của toàn bộ Website (.xlsx hoặc .json)
 * để Quản trị viên điền bản dịch và tải lên lại.
 */
export function downloadLanguageTemplate(options: {
  format: "xlsx" | "json";
  prefillSampleEn?: boolean;
  existingPack?: LanguagePack;
}) {
  const { format, prefillSampleEn = false, existingPack } = options;

  const langCode = existingPack?.code || (prefillSampleEn ? "en" : "ja");
  const langName = existingPack?.name || (prefillSampleEn ? "English" : "Tên ngôn ngữ mới (VD: 日本語 / English / 한국어)");
  const langFlag = existingPack?.flag || (prefillSampleEn ? "🇺🇸" : "🌐");

  const mergedPhrases = new Map<string, { module: string; translated: string }>();
  for (const item of MASTER_DICTIONARY_ITEMS) {
    const val = existingPack
      ? existingPack.translations[item.vi] ?? ""
      : prefillSampleEn
      ? item.sampleEn
      : "";
    mergedPhrases.set(item.vi, { module: item.module, translated: val });
  }

  if (existingPack) {
    for (const [k, v] of Object.entries(existingPack.translations)) {
      if (!mergedPhrases.has(k)) {
        mergedPhrases.set(k, { module: "Từ bổ sung", translated: v });
      }
    }
  }

  const fileSuffix = existingPack
    ? existingPack.code
    : prefillSampleEn
    ? "en_sample"
    : "template";

  if (format === "json") {
    const translationsObj: Record<string, string> = {};
    for (const [viText, info] of mergedPhrases.entries()) {
      translationsObj[viText] = info.translated;
    }

    const payload = {
      code: langCode,
      name: existingPack?.name || (prefillSampleEn ? "English" : "English"),
      flag: langFlag,
      instructions:
        "Điền bản dịch tương ứng vào từng khóa Tiếng Việt trong mục 'translations', giữ nguyên khóa gốc bên trái rồi tải tệp này lên mục Quốc gia & Tiền tệ trong Admin.",
      translations: translationsObj,
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json;charset=utf-8",
    });
    triggerDownload(blob, `gardeners_language_${fileSuffix}.json`);
    return;
  }

  // Xuất Excel (.xlsx) 2 Sheet: "TuDienWebsite" và "ThongTinNgonNgu"
  const rows = Array.from(mergedPhrases.entries()).map(([viText, info], idx) => ({
    STT: idx + 1,
    "Phân hệ giao diện": info.module,
    "Từ gốc Tiếng Việt (Không sửa cột này)": viText,
    "Bản dịch ngôn ngữ mới (Điền vào đây)": info.translated,
  }));

  const wsDict = XLSX.utils.json_to_sheet(rows);
  wsDict["!cols"] = [{ wch: 6 }, { wch: 24 }, { wch: 52 }, { wch: 52 }];

  const metaRows = [
    {
      "Trường cấu hình": "code",
      "Giá trị": existingPack?.code || (prefillSampleEn ? "en" : ""),
      "Hướng dẫn": "Mã ngôn ngữ viết tắt 2-5 ký tự (ví dụ: en, ja, ko, zh, fr)",
    },
    {
      "Trường cấu hình": "name",
      "Giá trị": existingPack?.name || (prefillSampleEn ? "English" : ""),
      "Hướng dẫn": "Tên ngôn ngữ hiển thị cho khách hàng (ví dụ: English, 日本語, 한국어)",
    },
    {
      "Trường cấu hình": "flag",
      "Giá trị": langFlag,
      "Hướng dẫn": "Emoji quốc kỳ hiển thị cạnh tên ngôn ngữ (ví dụ: 🇺🇸, 🇯🇵, 🇰🇷, 🇫🇷)",
    },
  ];
  const wsMeta = XLSX.utils.json_to_sheet(metaRows);
  wsMeta["!cols"] = [{ wch: 20 }, { wch: 25 }, { wch: 62 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, wsDict, "TuDienWebsite");
  XLSX.utils.book_append_sheet(wb, wsMeta, "ThongTinNgonNgu");

  const buffer = XLSX.write(wb, { bookType: "xlsx", type: "array" });
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  triggerDownload(blob, `gardeners_language_${fileSuffix}.xlsx`);
}

function triggerDownload(blob: Blob, filename: string) {
  if (typeof window === "undefined") return;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/**
 * Đọc tệp ngôn ngữ (.xlsx / .xls / .json) do Quản trị viên tải lên
 * và trích xuất danh sách bản dịch + thông tin ngôn ngữ.
 */
export async function parseUploadedLanguageFile(file: File): Promise<{
  code?: string;
  name?: string;
  flag?: string;
  translations: Record<string, string>;
  translatedCount: number;
}> {
  const lowerName = file.name.toLowerCase();

  // Đoán mã ngôn ngữ từ tên file nếu có (VD: gardeners_language_en.xlsx -> en)
  const nameMatch = lowerName.match(/(?:language_|lang_|^)([a-z]{2,5})(?:_sample)?\.(?:xlsx|xls|json)$/);
  const guessedCode =
    nameMatch && !["template", "pack", "dict", "file"].includes(nameMatch[1])
      ? nameMatch[1]
      : undefined;

  if (lowerName.endsWith(".json")) {
    const rawText = await file.text();
    const parsed = JSON.parse(rawText);
    const dictSource =
      parsed && typeof parsed === "object" && parsed.translations && typeof parsed.translations === "object"
        ? parsed.translations
        : parsed;

    const translations: Record<string, string> = {};
    if (dictSource && typeof dictSource === "object") {
      for (const [k, v] of Object.entries(dictSource)) {
        if (k === "code" || k === "name" || k === "flag" || k === "instructions") continue;
        const cleanKey = String(k).trim();
        const cleanVal = typeof v === "string" ? v.trim() : "";
        if (cleanKey && cleanVal) {
          translations[cleanKey] = cleanVal;
        }
      }
    }

    return {
      code: typeof parsed?.code === "string" && parsed.code.trim() ? parsed.code.trim().toLowerCase() : guessedCode,
      name: typeof parsed?.name === "string" && parsed.name.trim() ? parsed.name.trim() : undefined,
      flag: typeof parsed?.flag === "string" && parsed.flag.trim() ? parsed.flag.trim() : undefined,
      translations,
      translatedCount: Object.keys(translations).length,
    };
  }

  // Đọc Excel (.xlsx / .xls)
  const arrayBuffer = await file.arrayBuffer();
  const wb = XLSX.read(arrayBuffer, { type: "array" });

  let metaCode: string | undefined = guessedCode;
  let metaName: string | undefined;
  let metaFlag: string | undefined;

  const metaSheetName = wb.SheetNames.find((n) =>
    /thongtin|meta|info|config/i.test(n)
  );
  if (metaSheetName) {
    const metaRows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[metaSheetName], {
      defval: "",
    });
    for (const row of metaRows) {
      const vals = Object.values(row).map((x) => String(x ?? "").trim());
      const fieldKey = vals[0]?.toLowerCase();
      const fieldVal = vals[1];
      if (fieldKey === "code" && fieldVal) metaCode = fieldVal.toLowerCase();
      if (fieldKey === "name" && fieldVal) metaName = fieldVal;
      if (fieldKey === "flag" && fieldVal) metaFlag = fieldVal;
    }
  }

  const dictSheetName = wb.SheetNames[0];
  const rows = XLSX.utils.sheet_to_json<Record<string, unknown>>(wb.Sheets[dictSheetName], {
    defval: "",
  });

  const translations: Record<string, string> = {};
  for (const row of rows) {
    const entries = Object.entries(row);
    let viKey = "";
    let targetVal = "";

    for (const [colName, cellVal] of entries) {
      const normCol = colName.toLowerCase();
      const strVal = String(cellVal ?? "").trim();
      if (normCol.includes("tiếng việt") || normCol.includes("từ gốc") || normCol === "vi" || normCol === "source") {
        viKey = strVal;
      } else if (
        normCol.includes("bản dịch") ||
        normCol.includes("ngôn ngữ mới") ||
        normCol === "translation" ||
        normCol === "translated" ||
        normCol === "target"
      ) {
        targetVal = strVal;
      }
    }

    // Dự phòng nếu Admin xóa tiêu đề cột và chỉ để 2 cột [Từ gốc, Bản dịch]
    if (!viKey && entries.length >= 2) {
      const candidateVi = String(entries[entries.length - 2][1] ?? "").trim();
      const candidateTrans = String(entries[entries.length - 1][1] ?? "").trim();
      if (candidateVi && candidateVi !== "STT") {
        viKey = candidateVi;
        targetVal = candidateTrans;
      }
    }

    if (viKey && targetVal) {
      translations[viKey] = targetVal;
    }
  }

  return {
    code: metaCode,
    name: metaName,
    flag: metaFlag,
    translations,
    translatedCount: Object.keys(translations).length,
  };
}
