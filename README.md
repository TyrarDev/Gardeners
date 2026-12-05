# 🌱 GARDENERS — Website Cung Cấp Vật Tư Nông Nghiệp Đô Thị & Cây Kiểng Tích Hợp AI Chatbot Tư Vấn Kỹ Thuật Canh Tác (RAG)

> **Đề tài Niên luận ngành Kỹ thuật Phần mềm — Trường Công nghệ Thông tin & Truyền thông, Đại học Cần Thơ (CTU)**
> - **Sinh viên thực hiện:** Phan Gia Lạc — **MSSV:** `DC2296N528` (Khóa K48)
> - **Giảng viên hướng dẫn:** ThS.GVC. Võ Huỳnh Trâm
> - **Kiến trúc chủ đạo:** Clean Architecture (`.NET 9 Web API`) + Next.js 16 App Router (`React 19`, `TypeScript`) + `PostgreSQL 16 (pgvector)` + `Redis 7` + `SignalR Realtime` + `Gemini RAG Multimodal`

---

## 📑 Mục lục

1. [Giới thiệu đề tài & Điểm nổi bật](#-1-giới-thiệu-đề-tài--điểm-nổi-bật)
2. [Công nghệ sử dụng (Tech Stack)](#-2-công-nghệ-sử-dụng-tech-stack)
3. [Kiến trúc hệ thống & Cấu trúc thư mục](#-3-kiến-trúc-hệ-thống--cấu-trúc-thư-mục)
4. [Thiết kế Cơ sở dữ liệu (20 Bảng + pgvector)](#-4-thiết-kế-cơ-sở-dữ-liệu-20-bảng--pgvector)
5. [Chi tiết các Chức năng của Hệ thống](#-5-chi-tiết-các-chức-năng-của-hệ-thống)
6. [Danh mục API Endpoints tiêu biểu](#-6-danh-mục-api-endpoints-tiêu-biểu)
7. [Tài khoản Đăng nhập Kiểm thử (Test Accounts)](#-7-tài-khoản-đăng-nhập-kiểm-thử-test-accounts)
8. [Hướng dẫn Cài đặt & Khởi chạy Hệ thống](#-8-hướng-dẫn-cài-đặt--khởi-chạy-hệ-thống)
9. [Bộ Kịch bản Kiểm thử (Test Cases)](#-9-bộ-kịch-bản-kiểm-thử-test-cases)

---

## 🌿 1. Giới thiệu đề tài & Điểm nổi bật

**Gardeners** là nền tảng thương mại điện tử chuyên biệt cho lĩnh vực **nông nghiệp đô thị (Urban Gardening)** — cung cấp hạt giống F1, đất sạch vi sinh, giá thể bonsai/sen đá, phân bón hữu cơ, chế phẩm sinh học và dụng cụ làm vườn — kết hợp chặt chẽ với **Trợ lý AI Nông học thông minh theo mô hình RAG (Retrieval-Augmented Generation)**.

### Điểm nổi bật về kỹ thuật & nghiệp vụ:
- **AI Chatbot RAG đa phương thức (Text + Vision):** Truy xuất ngữ nghĩa bằng vector nhúng `vector(1536)` trên `pgvector` từ kho tri thức cẩm nang & danh mục vật tư của cửa hàng, hỗ trợ **tải ảnh lá cây bị sâu bệnh** để chẩn đoán triệu chứng và gợi ý trực tiếp sản phẩm đặc trị kèm link mua nhanh.
- **Trợ lý Thời tiết & Lịch tưới Khu vườn cá nhân hóa:** Tích hợp API thời tiết thực tế **Open-Meteo** (nhiệt độ, độ ẩm, khả năng mưa, tia UV, sức gió 4 ngày tới) riêng theo từng tài khoản đăng nhập, phân tích danh sách cây đang trồng của người dùng để cảnh báo tưới nước, gợi ý hạt giống hợp mùa vụ và đồng bộ lịch chăm cây sang **Google Calendar** hoặc tệp `.ics`.
- **Thương mại điện tử trọn quy trình:** Sản phẩm đa biến thể (quy cách đóng gói, SKU, tồn kho riêng), Combo tiết kiệm, lịch sử biến động giá, so sánh tối đa 4 sản phẩm, tự động gợi ý Voucher tối ưu, thanh toán **COD** & **PayOS VietQR** tự động đối soát Webhook, in phiếu giao hàng PDF, luồng **Mua lại** và **Trả hàng / Hoàn tiền**.
- **Đa tiền tệ & Đa ngôn ngữ tức thì (Zero-F5):**
  - Đổi đơn vị tiền tệ hiển thị **VNĐ (₫) ↔ USD ($)** tức thì không cần tải lại trang, với tỷ giá quy đổi động do Admin cấu hình trực tiếp trong Cài đặt hệ thống.
  - Cơ chế **Đa ngôn ngữ qua tệp từ điển (`.xlsx` / `.json`)**: Quản trị viên tải tệp mẫu chứa toàn bộ cụm từ gốc của Website, điền bản dịch ngôn ngữ mới và upload lại để kích hoạt dịch giao diện trực tiếp không cần F5.
- **Bảo mật & Vận hành cấp doanh nghiệp:**
  - Xác thực đa phương thức: Email/Mật khẩu + Email OTP, **Passkey / WebAuthn** (Vân tay / FaceID / Windows Hello), OAuth 2.0 (**Google, Facebook, Zalo**).
  - Quản lý phiên đăng nhập đa thiết bị bằng **Pre-Token (`HttpOnly Cookie`) + SignalR**, cho phép đá/thu hồi thiết bị lạ theo thời gian thực.
  - Phân quyền động **RBAC 3NF** gồm **23 quyền chi tiết** trên 12 phân hệ, kiểm soát đồng thời ở cả giao diện và tầng Middleware/Attribute Backend.
  - Chống spam & DDoS bằng thuật toán **Token Bucket Rate Limiting**, chế độ Bảo trì hệ thống, Nhật ký kiểm toán tự động (**EF Core SaveChanges Interceptor AuditLogs**) và cổng **Public API (`X-API-Key`)** xuất đa định dạng (`JSON`, `CSV`, `TSV`, `NDJSON`).

---

## 🛠 2. Công nghệ sử dụng (Tech Stack)

| Phân tầng | Công nghệ / Thư viện | Vai trò trong dự án |
| :--- | :--- | :--- |
| **Frontend** | **Next.js 16.4 (App Router, Turbopack)**, **React 19.3**, **TypeScript 5** | Xây dựng giao diện khách hàng (SSR/CSR), cổng Quản trị viên và cổng Nhà phát triển |
| **UI & State** | **Tailwind CSS v4**, **Framer Motion**, **Zustand 5**, **TanStack React Query 5**, **Lucide Icons** | Thiết kế giao diện thích ứng (Responsive), hỗ trợ Sáng/Tối & 6 bảng màu chủ đạo, quản lý state tức thì |
| **Biểu đồ & Tệp** | **ApexCharts**, **SheetJS (`xlsx`)** | Trực quan hóa doanh thu/lợi nhuận và nhập/xuất Excel sản phẩm, đơn hàng, từ điển đa ngôn ngữ |
| **Backend** | **ASP.NET Core Web API (.NET 9, C#)** | Xử lý nghiệp vụ theo **Clean Architecture**, RESTful API, Middleware bảo mật & nén Brotli/Gzip |
| **ORM & CSDL** | **Entity Framework Core 9**, **PostgreSQL 16**, **pgvector** | Lưu trữ dữ liệu quan hệ chuẩn 3NF, khóa chính **UUIDv7** tuần tự thời gian, truy vấn tương đồng Cosine Vector `1536` chiều |
| **Cache & Realtime** | **Redis 7 (`StackExchange.Redis`)**, **ASP.NET Core SignalR** | Bộ nhớ đệm tốc độ cao (sản phẩm, cài đặt, phiên) & kênh WebSocket đẩy thông báo đơn hàng, thu hồi thiết bị, giám sát chat trực tiếp |
| **AI & Tích hợp ngoài** | **Google Gemini API (`gemini-2.0-flash`)**, **PayOS API**, **Cloudinary**, **Open-Meteo API**, **Google Calendar API**, **OAuth 2.0**, **WebAuthn** | Chatbot RAG chẩn đoán bệnh cây, cổng thanh toán QR ngân hàng, lưu trữ đám mây, dự báo nông vụ và xác thực không mật khẩu |

---

## 🏗 3. Kiến trúc hệ thống & Cấu trúc thư mục

### 3.1. Sơ đồ Kiến trúc Tổng thể

```mermaid
flowchart TB
    subgraph Client["Giao diện Người dùng (Next.js 16 + React 19)"]
        Storefront["Storefront Khách hàng\n(Mua sắm, Khu vườn, Chatbot, Đa ngôn ngữ)"]
        AdminSPA["Admin Portal (/admin)\n(14 Phân hệ RBAC, Thống kê, Cài đặt)"]
        DevPortal["Developer Portal (/developers)\n(Tài liệu & Sandbox X-API-Key)"]
    end

    subgraph API["Backend ASP.NET Core (.NET 9 Clean Architecture)"]
        MW["Middlewares\nGlobalException • TokenBucketRateLimit • Maintenance • PublicApiFormat"]
        Hubs["SignalR Hubs\n/hubs/devices • /hubs/admin-chat"]
        Controllers["REST Controllers (13 Controllers)"]
        Services["Application & Infrastructure Services\n(Auth, Product, Order, ChatBot RAG, Role, Setting, PayOS...)"]
        Audit["AuditSaveChangesInterceptor"]
    end

    subgraph Data["Tầng Dữ liệu & Bộ nhớ đệm (Docker)"]
        PG[("PostgreSQL 16 + pgvector\n20 Bảng • UUIDv7 • vector(1536)")]
        RD[("Redis 7 Cache\nSettings • Catalog • Sessions")]
    end

    subgraph External["Dịch vụ Tích hợp Bên ngoài"]
        Gemini["Google Gemini AI\n(LLM + Vision + Embeddings)"]
        PayOS["Cổng thanh toán PayOS\n(VietQR + Webhook)"]
        Cloud["Cloudinary CDN"]
        Meteo["Open-Meteo Weather API"]
        OAuth["Google / Facebook / Zalo OAuth\n& Google Calendar"]
    end

    Client <-->|"HTTPS REST + HttpOnly Cookie"| MW
    Client <-->|"WebSocket Realtime"| Hubs
    MW --> Controllers --> Services
    Services --> Audit --> PG
    Services <--> RD
    Services <--> Gemini
    Services <--> PayOS
    Client <--> Cloud
    Client <--> Meteo
    Client <--> OAuth
```

### 3.2. Cấu trúc thư mục mã nguồn

```text
gardeners/
├── docker-compose.yml                          # Khởi chạy PostgreSQL 16 (pgvector) & Redis 7
├── README.md                                   # Tài liệu tổng hợp toàn dự án
│
├── gardenersBE/                                # BACKEND (.NET 9 — CLEAN ARCHITECTURE)
│   ├── GardenersCleanArchitecture.Domain/      # Tầng 1: Thực thể nghiệp vụ cốt lõi ( không phụ thuộc ngoài )
│   │   ├── Common/UuidV7.cs                    # Sinh khóa chính UUIDv7 theo mốc thời gian
│   │   ├── Constants/SystemSettingKeys.cs      # Toàn bộ khóa cấu hình hệ thống & giá trị mặc định
│   │   ├── Entities/                           # 20 Thực thể CSDL (User, Product, Order, KnowledgeBase...)
│   │   └── Enum/                               # Trạng thái đơn hàng, thanh toán, loại giảm giá...
│   │
│   ├── GardenersCleanArchitecture.Application/ # Tầng 2: Hợp đồng giao tiếp & DTOs
│   │   ├── DTOs/                               # Các đối tượng truyền tải dữ liệu Request/Response
│   │   ├── interfaces/                         # Interfaces cho Services, Realtime Notifiers & Cache
│   │   └── Responses/                          # Chuẩn hóa cấu trúc phản hồi API
│   │
│   ├── GardenersCleanArchitecture.Persistence/ # Tầng 3: Truy cập dữ liệu & EF Core Migrations
│   │   ├── DBContext/AppDbContext.cs           # Cấu hình DbSet, pgvector(1536), Index & Seed Data(48 SP)
│   │   └── Migrations/                         # Lịch sử khởi tạo lược đồ & dữ liệu mẫu
│   │
│   ├── GardenersCleanArchitecture.Infrastructure/ # Tầng 4: Hiện thực hóa nghiệp vụ & Tích hợp ngoài
│   │   └── implements/                         # Service_Auth, Service_Product, Service_Order,
│   │                                           # Service_ChatBot (RAG), Service_PayOS, Service_Role,
│   │                                           # Service_SystemSetting, RedisCacheService...
│   │
│   └── GardenersCleanArchitecture.Api/         # Tầng Presentation: Entrypoint, Controllers, Hubs, Middlewares
│       ├── Controllers/                        # 13 API Controllers
│       ├── Hubs/                               # DeviceHub & AdminChatHub (SignalR)
│       ├── Infrastructure/                     # RateLimit, Maintenance, PublicApiFormat, AuditInterceptor
│       └── Program.cs                          # Cấu hình DI, JWT Cookie/PreToken, CORS, Auto-Migrate
│
└── gardenersUI/                                # FRONTEND (NEXT.JS 16 + REACT 19 + TAILWIND V4)
    ├── app/                                    # App Router Pages (/, /products, /cart, /orders, /guides,
    │                                           # /vouchers, /wishlist, /profile, /auth, /admin, /developers)
    ├── modules/website/                        # Các module giao diện chính (Home, Products, Orders, Auth...)
    ├── components/
    │   ├── admin/                              # Hệ thống quản trị 14 phân hệ (Views, Modals, System Settings)
    │   ├── chatbot/GardenersAIChatbot.tsx      # Khung chat AI RAG nổi hỗ trợ gửi ảnh & gợi ý sản phẩm
    │   ├── garden/WeatherSeasonalAdvisor.tsx   # Trợ lý thời tiết Open-Meteo & lịch gieo trồng cá nhân
    │   ├── layouts/                            # Header, Footer, TreeNavigator, UserRightNav, MobileBottomNav
    │   ├── orders/, products/, product-detail/ # Các thành phần thương mại điện tử chuyên sâu
    │   ├── profile/                            # Hồ sơ, Lịch sử đơn, Bảo mật Passkey/Thiết bị, Khu vườn của tôi
    │   ├── settings/UserSettingsModal.tsx      # Tùy chỉnh Theme, Cỡ chữ, Tiền tệ VNĐ/USD & Đa ngôn ngữ
    │   ├── ThemeApplier.tsx                    # Đồng bộ màu sắc & cấu hình công khai thời gian thực
    │   └── LanguageApplier.tsx                 # Bộ dịch giao diện trực tiếp toàn trang (Zero-F5)
    ├── stores/                                 # Zustand Stores (Auth, Cart, Wishlist, Currency, Language, Chat)
    ├── hooks/                                  # React Query Hooks tối ưu bộ nhớ đệm phía Client
    └── lib/                                    # Axios API client, i18n Excel/JSON parser, Weather, Print PDF
```

---

## 🗄 4. Thiết kế Cơ sở dữ liệu (20 Bảng + pgvector)

Toàn bộ các bảng sử dụng khóa chính **`UUIDv7`** (sắp xếp tuần tự theo thời gian giúp chống phân mảnh B-Tree Index trên PostgreSQL) và phần mở rộng **`vector`** (`pgvector`) cho truy vấn tương đồng ngữ nghĩa.

| STT | Tên bảng (`PostgreSQL`) | Nhóm phân hệ | Mô tả vai trò chính |
| :-: | :--- | :--- | :--- |
| 1 | `Roles` | Phân quyền RBAC | Lưu các vai trò (`Admin`, `Sales`, `Staff`, `Customer` và vai trò tùy chỉnh), màu nhãn, cờ `CanAccessAdmin` |
| 2 | `Permissions` | Phân quyền RBAC | Danh mục chuẩn 23 quyền hạn nguyên tử (`products.manage`, `orders.manage`, `settings.manage`...) |
| 3 | `RolePermissions` | Phân quyền RBAC | Bảng trung gian ánh xạ `N-N` chuẩn 3NF giữa `Roles` và `Permissions` |
| 4 | `Users` | Người dùng & Bảo mật | Tài khoản khách hàng & nhân sự, mật khẩu băm `BCrypt`, trạng thái kích hoạt OTP, khóa tài khoản, bậc 2FA |
| 5 | `UserPasskeys` | Người dùng & Bảo mật | Lưu khóa công khai sinh trắc học **WebAuthn / FIDO2** (`CredentialId`, `PublicKey`, `SignCount`) |
| 6 | `Categories` | Danh mục & Sản phẩm | Cây danh mục vật tư đa cấp tự tham chiếu (`ParentId` — 4 danh mục cha & 16 danh mục con mặc định) |
| 7 | `Products` | Danh mục & Sản phẩm | Thông tin vật tư/cây kiểng, hướng dẫn kỹ thuật, cờ `IsCombo` và cột **`Embedding vector(1536)`** phục vụ RAG |
| 8 | `ProductVariants` | Danh mục & Sản phẩm | Biến thể quy cách đóng gói (VD: Gói 50 hạt, Bao 20dm³, Chậu size M), mã `SKU`, tồn kho riêng |
| 9 | `ProductPriceHistories` | Danh mục & Sản phẩm | Lưu lịch sử giá bán & giá gốc theo mốc thời gian (`EffectiveDate`) cho từng biến thể |
| 10 | `ProductImages` | Danh mục & Sản phẩm | Thư viện nhiều hình ảnh cho mỗi sản phẩm (`ImageUrl`, `IsMain`, `SortOrder`) |
| 11 | `ComboItems` | Danh mục & Sản phẩm | Định mức thành phần biến thể con và số lượng bên trong một gói sản phẩm `Combo` |
| 12 | `ProductReviews` | Đánh giá cộng đồng | Điểm sao (`1–5`), nội dung nhận xét, ảnh thực tế khách chụp và trạng thái kiểm duyệt |
| 13 | `Vouchers` | Khuyến mãi & Đơn hàng | Mã giảm giá theo `%`, số tiền cố định hoặc `Freeship`, đơn tối thiểu, giới hạn lượt dùng & hạn sử dụng |
| 14 | `Orders` | Khuyến mãi & Đơn hàng | Đơn đặt hàng (`OrderCode` duy nhất), địa chỉ giao, phí vận chuyển, giảm giá, phương thức & trạng thái thanh toán |
| 15 | `OrderDetails` | Khuyến mãi & Đơn hàng | Chi tiết từng dòng mặt hàng/biến thể, số lượng và đơn giá chốt tại thời điểm đặt mua |
| 16 | `KnowledgeBases` | AI Chatbot RAG | Kho bài viết cẩm nang gieo trồng & chẩn đoán sâu bệnh kèm cột **`Embedding vector(1536)`** |
| 17 | `ChatSessions` | AI Chatbot RAG | Phiên hội thoại giữa khách hàng (hoặc khách vãng lai theo IP) với Trợ lý AI |
| 18 | `ChatMessages` | AI Chatbot RAG | Tin nhắn hỏi/đáp trong phiên chat, lưu nguồn trích dẫn RAG và danh sách vật tư AI đã đề xuất |
| 19 | `SystemSettings` | Hệ thống & Kiểm toán | Cấu hình động toàn hệ thống dạng `Key-Value` (Giao diện, Vận chuyển, Bảo mật, Tỷ giá USD, Gói đa ngôn ngữ, API Keys) |
| 20 | `AuditLogs` | Hệ thống & Kiểm toán | Nhật ký truy vết tự động mọi thao tác `INSERT / UPDATE / DELETE` (người thực hiện, IP, giá trị cũ → mới) |

---

## ✨ 5. Chi tiết các Chức năng của Hệ thống

### 5.1. Phân hệ Khách hàng (Storefront)
1. **Đăng ký, Đăng nhập & Bảo mật đa lớp (`/auth`, `/profile`):**
   - Đăng ký tài khoản có kiểm tra độ mạnh mật khẩu động và kích hoạt qua **Email OTP**.
   - Đăng nhập bằng Email/Số điện thoại, **Passkey sinh trắc học (Vân tay/FaceID)**, hoặc mạng xã hội **Google / Facebook / Zalo OAuth 2.0**.
   - Khôi phục mật khẩu 2 bước bằng mã OTP; tự động khóa tạm thời khi đăng nhập sai quá số lần quy định (chống Brute-force).
   - Quản lý danh sách thiết bị đang đăng nhập và **đăng xuất từ xa tức thì** qua SignalR.
2. **Trang chủ Nông nghiệp Đô thị & Giải pháp Không gian xanh (`/`):**
   - Thanh thông báo khuyến mãi tự động cuộn, Carousel sản phẩm bán chạy & danh mục trực quan, bộ điều hướng nhánh cây cảnh bên trái màn hình (`TreeNavigator`).
   - Gợi ý quy hoạch vườn theo diện tích thực tế (*Ban công chung cư < 5m²*, *Sân thượng đón nắng 10–30m²*, *Bàn làm việc & Trong nhà*).
3. **Trợ lý Thời tiết & Khu vườn của tôi (Cá nhân hóa khi đăng nhập — `/profile?tab=my_garden`):**
   - Chỉ hiển thị riêng cho tài khoản đang đăng nhập: tự động khớp tỉnh/thành theo hồ sơ hoặc GPS của người dùng, lấy dữ liệu khí tượng trực tiếp từ **Open-Meteo** và đưa ra khuyến nghị tưới nước / phòng nấm bệnh cho đúng các cây đang trồng.
   - Theo dõi tiến độ sinh trưởng 4 mốc (*Nảy mầm → Sang chậu → Bón thúc → Thu hoạch*), đồng bộ sự kiện nhắc lịch sang **Google Calendar** hoặc xuất tệp lịch `.ics`.
4. **Gian hàng, Bộ lọc nâng cao & So sánh vật tư (`/products`, `/products/[id]`):**
   - Tìm kiếm tức thì (`Ctrl + K`), lọc kết hợp theo cây danh mục cha–con, khoảng giá (tự động quy đổi theo VNĐ/USD), số sao đánh giá, tình trạng còn hàng, gói Combo và danh sách Yêu thích (`Wishlist`).
   - Bảng **So sánh trực quan tối đa 4 sản phẩm** song song; trang chi tiết đầy đủ biến thể, gợi ý mua kèm tiết kiệm (`Buy Together`) và đánh giá có ảnh thực tế.
5. **Giỏ hàng thông minh, Kho Voucher & Thanh toán (`/cart`, `/vouchers`, `/checkout/*`):**
   - Tự động tính ngưỡng **Freeship**, chọn giao tiêu chuẩn hoặc **Giao hỏa tốc 2h–4h**, tự động đề xuất & áp dụng mã Voucher giảm sâu nhất.
   - Thanh toán **Tiền mặt khi nhận hàng (COD)** hoặc quét mã **VietQR qua cổng PayOS** tự động xác nhận trạng thái đơn hàng ngay khi chuyển khoản thành công.
6. **Quản lý Đơn mua, Mua lại & Trả hàng / Hoàn tiền (`/orders`):**
   - Theo dõi tiến độ đơn hàng theo thời gian thực, hủy đơn trong thời gian cho phép.
   - Với đơn **Hoàn thành**: hỗ trợ **Mua lại 1 chạm** (đưa toàn bộ vật tư vào giỏ) và gửi yêu cầu **Trả hàng / Hoàn tiền** kèm lý do chi tiết.
7. **Cẩm nang Gieo trồng & Trợ lý AI Chatbot RAG (`/guides` & Widget toàn trang):**
   - Kho cẩm nang kỹ thuật canh tác phân loại rõ ràng.
   - **Chatbot AI nổi**: trả lời luồng trực tiếp (Streaming), đính kèm ảnh chụp lá cây sâu bệnh để chẩn đoán bằng thị giác máy tính (Gemini Vision), trích dẫn nguồn cẩm nang nội bộ và hiển thị thẻ sản phẩm gợi ý ngay trong khung chat.
8. **Cá nhân hóa Trải nghiệm Tức thì (Zero-F5):**
   - Đổi chế độ Sáng / Tối / Theo thiết bị, 6 bảng màu thương hiệu, tăng cỡ chữ trợ năng (`115%`), giảm chuyển động (`Reduce Motion`), chuyển đổi tiền tệ **VNĐ ↔ USD** và **Đa ngôn ngữ** ngay lập tức không cần tải lại trang.

### 5.2. Phân hệ Quản trị viên & Nhân sự (`/admin` — 14 Module RBAC)
1. **Tổng quan & Phân tích kinh doanh (`dashboard`):** Thống kê doanh thu, lợi nhuận ước tính, giá trị đơn trung bình (AOV), biểu đồ xu hướng và sản phẩm bán chạy.
2. **Quản lý Sản phẩm & Biến thể (`products`):** CRUD sản phẩm, gói Combo, thư viện nhiều ảnh Cloudinary, biến thể SKU, tồn kho và lịch sử giá; tự động tạo lại Vector Embedding khi cập nhật.
3. **Quản lý Danh mục vật tư (`categories`):** Quản lý cây danh mục cha–con, kiểm tra ràng buộc khóa ngoại an toàn trước khi xóa.
4. **Quản lý Đơn hàng & Hóa đơn (`orders`):** Duyệt trạng thái vận đơn, xử lý yêu cầu trả hàng/hoàn tiền, xuất và **in phiếu giao hàng / hóa đơn PDF** chuyên nghiệp (tự tính số tiền COD cần thu).
5. **Quản lý Người dùng (`users`):** Tra cứu hồ sơ, gán vai trò nhân sự, kích hoạt hoặc khóa/mở khóa tài khoản vi phạm.
6. **Vai trò & Phân quyền động (`roles`):** Tạo mới vai trò tùy chỉnh và bật/tắt trực quan ma trận **23 quyền hạn** chuẩn 3NF.
7. **Khuyến mãi & Voucher (`vouchers`):** Phát hành mã giảm giá `%`, tiền mặt, Freeship và kiểm soát lượt sử dụng.
8. **Tài liệu Cẩm nang & Kho tri thức RAG (`guides`):** Biên soạn bài viết kỹ thuật và đồng bộ hóa Vector Embedding `1536` chiều vào `pgvector`.
9. **Giám sát Hội thoại AI trực tiếp (`conversations`):** Theo dõi thời gian thực các cuộc trò chuyện giữa khách hàng và Chatbot AI qua **SignalR (`AdminChatHub`)**.
10. **Nhập / Xuất Dữ liệu hàng loạt (`import-export`):** Xuất báo cáo và nhập nhanh danh sách sản phẩm/đơn hàng qua tệp Excel `.xlsx`.
11. **Nhật ký Kiểm toán Hệ thống (`audit-logs`):** Tra cứu lịch sử thay đổi dữ liệu theo bảng, hành động, người thực hiện, địa chỉ IP và so sánh JSON trước/sau.
12. **Cài đặt Hệ thống toàn diện (`settings` — 14 Tab chuyên sâu):**
    - *Giao diện & Màu sắc*, *Quản lý Banner*, *Thanh thông báo đầu trang*, *Thông tin thương hiệu*.
    - ***Quốc gia, Tiền tệ & Ngôn ngữ***: Chọn quốc gia/múi giờ, cấu hình **tỷ giá quy đổi `1 USD = ... VNĐ` động**, tải tệp mẫu từ vựng toàn Website (`.xlsx` / `.json`) và **upload tệp bản dịch** để thêm ngôn ngữ mới tức thì.
    - *Bán hàng & Đơn hàng*, *Vận chuyển & Phí giao*, *Ưu đãi & Giỏ hàng*, *Email & Thông báo*.
    - *Rate Limit chống spam (Token Bucket)*, *Khóa X-API-Key đối tác*, *Tích hợp API (OAuth, Gemini, Cloudinary, PayOS)*, *Vận hành & Bảo trì (kèm Giám sát & Xóa Redis Cache)*, *Bảo mật nâng cao*.
13. **Cổng Nhà phát triển (`developer` & `/developers`):** Bật/tắt cổng Public API, cấp khóa `X-API-Key` kèm hạn mức Rate Limit riêng và theo dõi thống kê lưu lượng gọi API của đối tác.
14. **Hồ sơ Bảo mật Quản trị viên (`/admin/profile`):** Quản lý thông tin định danh, mật khẩu, phiên thiết bị và Passkey dành riêng cho cấp quản trị.

---

## 🔌 6. Danh mục API Endpoints tiêu biểu

| Nhóm | Phương thức & Đường dẫn | Mô tả chức năng | Quyền truy cập |
| :--- | :--- | :--- | :--- |
| **Auth & Bảo mật** | `POST /api/auth/register` | Đăng ký tài khoản mới & gửi mã OTP kích hoạt | Công khai |
| | `POST /api/auth/login` | Đăng nhập (cấp JWT + Pre-Token `HttpOnly Cookie`) | Công khai |
| | `POST /api/auth/passkey/*` | Đăng ký & Đăng nhập sinh trắc học WebAuthn / FIDO2 | Công khai / User |
| | `GET /api/devices` • `DELETE /api/devices/{id}` | Xem danh sách thiết bị đang mở & thu hồi phiên từ xa | Đã đăng nhập |
| **Sản phẩm & Danh mục** | `GET /api/products` • `GET /api/products/{id}` | Tra cứu vật tư, biến thể, giá bán & lọc đa điều kiện | Công khai |
| | `POST / PUT / DELETE /api/products/*` | Thêm, cập nhật, xóa sản phẩm, biến thể & nhúng Vector | `products.manage` |
| | `GET /api/categories` | Lấy cây danh mục vật tư nông nghiệp cha–con | Công khai |
| **Đơn hàng & PayOS** | `POST /api/orders` | Tạo đơn đặt hàng mới (kiểm tra tồn kho & trừ lượt Voucher) | Công khai / User |
| | `POST /api/payment/create-payos-link` | Khởi tạo mã thanh toán VietQR qua cổng PayOS | Công khai / User |
| | `POST /api/payment/payos-webhook` | Nhận đối soát thanh toán tự động từ máy chủ PayOS | Webhook ký số |
| | `PUT /api/orders/{id}/return-refund` | Khách hàng gửi yêu cầu Trả hàng / Hoàn tiền | Đã đăng nhập |
| **AI Chatbot & RAG** | `POST /api/chatbot/ask` | Tư vấn kỹ thuật canh tác & chẩn đoán ảnh bệnh cây (RAG) | Công khai / User |
| | `GET / POST / PUT /api/guides` | Tra cứu và quản trị kho tri thức cẩm nang gieo trồng | Công khai / `guides.manage` |
| **Hệ thống & Admin** | `GET /api/system-settings/public` | Lấy cấu hình giao diện, bảo trì, tỷ giá USD & gói ngôn ngữ | Công khai |
| | `GET / PUT /api/admin/system/settings` | Đọc và lưu toàn bộ cấu hình hệ thống Admin | `settings.view/manage` |
| | `GET / POST / PUT /api/admin/roles` | Quản lý vai trò & phân quyền RBAC 23 quyền | `roles.view/manage` |
| | `GET /api/admin/system/audit-logs` | Tra cứu nhật ký kiểm toán hệ thống phân trang | `audit_logs.view` |
| **Public Partner API** | `GET /api/public/v1/catalog?format=json\|csv\|tsv\|ndjson` | Xuất danh mục sản phẩm chuẩn hóa cho đối tác tích hợp | Header `X-API-Key` |

---

## 🔐 7. Tài khoản Đăng nhập Kiểm thử (Test Accounts)

Hệ thống đã tự động khởi tạo sẵn (Auto-Seed khi Backend chạy) đầy đủ các nhóm tài khoản theo từng vai trò để phục vụ kiểm thử và chấm điểm đồ án:

| Vai trò | Họ và tên | Email đăng nhập | SĐT đăng nhập thay thế | Mật khẩu | Quyền hạn kiểm thử |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **👑 Quản trị viên (Admin)** | Quản trị viên | `admin@gardeners.vn` *(hoặc gõ tắt `admin`)* | `0901234567` | `Admin@123` *(hoặc `123456`)* | Toàn quyền truy cập `/admin` (đủ 23/23 quyền hệ thống) |
| **📦 Nhân viên Vận đơn & CSKH** | Lê Thanh Thảo | `sales@gardeners.vn` | `0905333444` | `Admin@123` *(hoặc `123456`)* | Vào được `/admin`, xem thống kê/sản phẩm/chat và **xử lý đơn hàng** (`orders.manage`), không sửa cấu hình hệ thống |
| **👁 Nhân viên (Chỉ xem)** | Phạm Minh Khoa | `staff@gardeners.vn` | `0905111222` | `Admin@123` *(hoặc `123456`)* | Vào được `/admin` ở **chế độ Read-Only** (`*.view`), ẩn/khóa các nút Thêm, Sửa, Xóa |
| **🌱 Khách hàng 1** | Nguyễn Văn A | `nguyenvana@gmail.com` | `0987654321` | `123456` *(hoặc `Admin@123`)* | Mua sắm, đặt hàng, đánh giá, Khu vườn cá nhân (Ninh Kiều, Cần Thơ) |
| **🌿 Khách hàng 2** | Trần Thị B | `tranthib@gmail.com` | `0912345678` | `123456` *(hoặc `Admin@123`)* | Mua sắm, kiểm thử tách biệt Khu vườn & lịch sử đơn theo từng user (Bình Thủy, Cần Thơ) |
| **🪴 Khách hàng 3** | Lê Hoàng C | `lehoangc@gmail.com` | `0933334444` | `123456` *(hoặc `Admin@123`)* | Mua sắm, săn Voucher & tương tác AI Chatbot (Cái Răng, Cần Thơ) |

> **💡 Mẹo kiểm thử nhanh mã xác thực OTP trong môi trường Phát triển (Dev/Demo):**
> Ngoài mã OTP thực tế gửi qua Email SMTP, ở môi trường phát triển hệ thống hỗ trợ mã OTP kiểm thử nhanh **`123456`** cho các luồng *Kích hoạt tài khoản mới*, *Quên mật khẩu* và *Xác minh bảo mật hồ sơ* để giảng viên có thể kiểm thử mượt mà ngay cả khi máy chấm bài không kết nối SMTP ngoài.

---

## 🚀 8. Hướng dẫn Cài đặt & Khởi chạy Hệ thống

### 8.1. Yêu cầu môi trường
- **Docker Desktop** (để chạy `PostgreSQL 16 + pgvector` và `Redis 7`).
- **.NET 9.0 SDK** (hoặc Visual Studio 2022 v17.12+).
- **Node.js >= 20.x** và **npm** (để chạy Next.js 16 Frontend).

### 8.2. Bước 1 — Khởi chạy Cơ sở dữ liệu PostgreSQL (`pgvector`) & Redis bằng Docker
Tại thư mục gốc của dự án (`gardeners/`), mở Terminal và chạy:

```powershell
docker compose up -d
```

- **PostgreSQL 16 (`pgvector/pgvector:pg16`):** chạy tại cổng `localhost:5432` (Database: `GardenersDb`, User: `postgres`).
  *(Lưu ý: Nếu chạy lần đầu trên máy mới chưa có external volume cũ trong `docker-compose.yml`, chỉ cần xóa 2 dòng `external: true` và `name: 97e4...` dưới mục `volumes.gardeners_pgvector_data` để Docker tự tạo volume mới).*
- **Redis 7 (`redis:7-alpine`):** chạy tại cổng `localhost:6380` (ánh xạ vào `6379` trong container).

### 8.3. Bước 2 — Cấu hình & Khởi chạy Backend (`gardenersBE`)
1. Kiểm tra chuỗi kết nối trong `gardenersBE/GardenersCleanArchitecture.Api/appsettings.json` (mặc định đã trỏ sẵn tới Docker `localhost:5432` và `localhost:6380`, các khóa tích hợp Gemini / PayOS / Cloudinary / OAuth có thể cấu hình trong `appsettings.json` hoặc trực tiếp trên giao diện **Admin → Cài đặt hệ thống → Tích hợp API**).
2. Di chuyển vào thư mục API và khởi chạy:

```powershell
cd gardenersBE/GardenersCleanArchitecture.Api
dotnet restore
dotnet run --launch-profile https
```

> Khi khởi động, `Program.cs` sẽ **tự động thực thi EF Core Migrations (`MigrateAsync`)**, khởi tạo phần mở rộng `pgvector`, nạp **48 sản phẩm mẫu + 20 danh mục + cẩm nang + voucher + 23 quyền RBAC + các tài khoản test** mà không cần gõ lệnh SQL thủ công.
- **HTTPS API:** `https://localhost:7094` (HTTP dự phòng: `http://localhost:5113`)
- **Swagger UI:** `https://localhost:7094/swagger`

### 8.4. Bước 3 — Cấu hình & Khởi chạy Frontend (`gardenersUI`)
1. Kiểm tra tệp `gardenersUI/.env` đảm bảo biến môi trường trỏ đúng về cổng Backend đang chạy:

```env
NEXT_PUBLIC_API_URL=https://localhost:7094
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=your_cloud_name
NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET=ml_default
NEXT_PUBLIC_GEMINI_MODEL=gemini-2.0-flash
```

2. Cài đặt gói phụ thuộc và khởi chạy máy chủ phát triển:

```powershell
cd gardenersUI
npm install
npm run dev
```

3. Mở trình duyệt truy cập các phân hệ:
   - **Trang chủ Khách hàng (Storefront):** `http://localhost:3000`
   - **Cổng Quản trị viên (Admin Portal):** `http://localhost:3000/admin`
   - **Cổng Tài liệu Nhà phát triển (Public API):** `http://localhost:3000/developers`

---

## 🧪 9. Bộ Kịch bản Kiểm thử (Test Cases)

Dưới đây là **24 kịch bản kiểm thử trọng tâm** bao phủ đầy đủ các luồng chức năng, bảo mật và phi chức năng của hệ thống:

| Mã TC | Phân hệ | Tên kịch bản kiểm thử | Điều kiện / Dữ liệu đầu vào | Các bước thực hiện | Kết quả mong đợi |
| :---: | :--- | :--- | :--- | :--- | :--- |
| **TC01** | Xác thực | Đăng ký tài khoản mới & kích hoạt Email OTP | Email mới chưa tồn tại, mật khẩu >= 8 ký tự đủ chữ hoa/thường/số | Điền form Đăng ký → Nhập mã OTP (`123456` hoặc từ Email) → Xác nhận | Tạo tài khoản thành công, `IsActive = true`, tự động chuyển sang đăng nhập |
| **TC02** | Xác thực | Chống Brute-force khi đăng nhập sai liên tiếp | Bật `ENABLE_BRUTEFORCE_PROTECTION` (tối đa 5 lần) | Nhập sai mật khẩu quá 5 lần liên tiếp cho cùng 1 email | Hệ thống tạm khóa đăng nhập trong 15 phút và hiển thị thông báo cảnh báo |
| **TC03** | Bảo mật | Đăng nhập sinh trắc học Passkey (WebAuthn) | Tài khoản đã đăng ký khóa Passkey trong Hồ sơ | Tại trang `/auth`, nhấn **Đăng nhập bằng Passkey** → Xác thực Windows Hello / TouchID | Đăng nhập thành công không cần nhập mật khẩu, cấp phiên `HttpOnly Cookie` |
| **TC04** | Phiên thiết bị | Thu hồi phiên đăng nhập thiết bị khác từ xa | Cùng 1 tài khoản mở trên 2 trình duyệt A và B | Ở trình duyệt A vào **Hồ sơ → Bảo mật & Thiết bị** → Bấm **Thu hồi** thiết bị B | Trình duyệt B nhận sự kiện SignalR `DeviceHub` và bị đăng xuất ngay lập tức |
| **TC05** | Tìm kiếm & Lọc | Tìm kiếm từ khóa kết hợp lọc danh mục & giá | Dữ liệu 48 sản phẩm mẫu đã seed | Mở `/products`, chọn danh mục *Hạt giống*, khoảng giá *Dưới 50.000₫* và lọc *Chỉ còn hàng* | Hiển thị chính xác các sản phẩm thỏa đồng thời mọi tiêu chí, không tải lại trang |
| **TC06** | So sánh SP | So sánh song song tối đa 4 vật tư | Tại trang `/products` | Bấm biểu tượng cân so sánh trên 4 sản phẩm → Thử chọn thêm sản phẩm thứ 5 | Mở bảng đối chiếu thông số/giá của 4 sản phẩm; chặn và báo giới hạn khi chọn SP thứ 5 |
| **TC07** | Giỏ hàng | Tự động tính Freeship & áp mã giảm giá tối ưu | Ngưỡng Freeship `300.000₫`, bật tự áp Voucher | Thêm vật tư vào `/cart` đạt trên `300.000₫` | Phí vận chuyển tiêu chuẩn tự về `Miễn phí` và tự động áp mã Voucher hợp lệ tốt nhất |
| **TC08** | Thanh toán | Đặt hàng bằng phương thức COD | Giỏ hàng có sản phẩm, điền đủ tên/SĐT/địa chỉ | Chọn **Tiền mặt khi nhận (COD)** → Nhấn **Xác nhận đặt hàng** | Tạo mã đơn `GDN...`, trừ tồn kho biến thể, xóa giỏ hàng và chuyển tới trang thành công |
| **TC09** | Thanh toán | Thanh toán trực tuyến VietQR qua cổng PayOS | Giỏ hàng hợp lệ, cấu hình khóa PayOS hoạt động | Chọn **Chuyển khoản qua payOS** → Quét mã QR thanh toán | Webhook PayOS cập nhật đơn sang *Đã thanh toán* và tự chuyển trạng thái xác nhận |
| **TC10** | Đơn hàng | Giới hạn nút **Mua lại** & **Trả hàng / Hoàn tiền** | Có đơn *Chờ xác nhận* và đơn *Hoàn thành* | Mở `/orders`, kiểm tra nút thao tác trên từng trạng thái đơn | Chỉ đơn **Hoàn thành** mới hiện nút *Mua lại* và *Trả hàng / Hoàn tiền*; đơn đang chờ chỉ hiện *Hủy đơn* |
| **TC11** | Đơn hàng | Gửi yêu cầu Trả hàng / Hoàn tiền | Đơn hàng ở trạng thái *Hoàn thành* | Bấm **Trả hàng / Hoàn tiền** → Chọn lý do hư hỏng/sai mẫu → Gửi yêu cầu | Lưu lý do vào đơn hàng, gắn nhãn yêu cầu hoàn tiền trên màn hình Quản lý đơn của Admin |
| **TC12** | Khu vườn | Ẩn/Hiện & cá nhân hóa Thời tiết theo tài khoản | Tài khoản A và tài khoản B khác vị trí/cây trồng | Xem Trang chủ lúc chưa đăng nhập → Đăng nhập A chọn *Cần Thơ* → Đổi sang B | Chưa đăng nhập thì ẩn khối Thời tiết; đăng nhập ai chỉ hiện đúng vị trí và cây trong vườn của người đó |
| **TC13** | Khu vườn | Đồng bộ lịch chăm sóc cây sang Google Calendar | Tài khoản đã liên kết Google hoặc xuất `.ics` | Vào **Hồ sơ → Khu vườn của tôi** → Thêm cây *Cà chua bi* → Nhấn đồng bộ lịch / tải `.ics` | Tạo đầy đủ 4 sự kiện nhắc lịch (nảy mầm, sang chậu, bón phân, thu hoạch) đúng ngày tính toán |
| **TC14** | AI Chatbot | Tư vấn kỹ thuật canh tác trích xuất RAG | Kho tri thức `KnowledgeBases` có bài cẩm nang | Mở Chatbot hỏi: *"Cách trộn đất trồng sen đá không bị úng rễ?"* | AI trả lời chuẩn kỹ thuật từ kho tri thức nội bộ, kèm nguồn tham khảo và gợi ý *Đất Akadama / Đá Pumice* |
| **TC15** | AI Chatbot | Chẩn đoán bệnh cây qua ảnh tải lên (Vision) | Ảnh chụp lá cây bị vàng lá / đốm nâu / rệp sáp | Đính kèm ảnh vào khung Chatbot → Nhấn Gửi | AI phân tích triệu chứng trên ảnh, nêu nguyên nhân và đề xuất chế phẩm *Dầu Neem / Trichoderma* |
| **TC16** | Giám sát Chat | Theo dõi hội thoại AI thời gian thực ở Admin | Admin mở mục *Theo dõi hội thoại*, khách đang chat | Khách gửi tin nhắn mới cho Chatbot ở tab bên cạnh | Màn hình Admin tự động nhảy tin nhắn mới theo thời gian thực qua `AdminChatHub` |
| **TC17** | Đa tiền tệ | Đổi tiền tệ VNĐ ↔ USD tức thì & cập nhật tỷ giá động | Admin đặt `USD_EXCHANGE_RATE = 26000` | Bấm lưu tỷ giá ở Admin → Mở Cài đặt khách hàng chuyển sang **USD ($)** | Giá trên toàn bộ thẻ sản phẩm, bộ lọc, giỏ hàng, voucher đổi ngay sang `$` theo tỷ giá `26.000₫` không cần F5 |
| **TC18** | Đa ngôn ngữ | Tải tệp từ điển mẫu & Upload ngôn ngữ mới | Truy cập Admin → *Quốc gia, Tiền tệ & Ngôn ngữ* | Tải tệp mẫu `.xlsx` → Điền bản dịch (VD: `en` / `ja`) → Upload tệp → Chọn ngôn ngữ trên Header | Hệ thống nạp đủ số cụm từ đã dịch và chuyển ngữ toàn bộ giao diện Website tức thì không cần F5 |
| **TC19** | Phân quyền | Kiểm chứng phân quyền RBAC giữa `Admin`, `Sales`, `Staff` | Đăng nhập lần lượt `sales@gardeners.vn` & `staff@gardeners.vn` | Truy cập `/admin`, thử sửa sản phẩm hoặc lưu Cài đặt hệ thống | `Staff` chỉ xem được dữ liệu, mọi nút Thêm/Sửa/Xóa bị ẩn và API trả `403 Forbidden` nếu gọi cố ý |
| **TC20** | Vận đơn PDF | Xuất & in phiếu giao hàng chuẩn nhiệt A5/A4 | Đăng nhập `Admin` hoặc `Sales` | Mở chi tiết đơn hàng trong `/admin?task=orders` → Nhấn **In hóa đơn / Phiếu giao** | Sinh bản in sắc nét có mã vận đơn, bảng kê sản phẩm sạch gọn và số tiền COD chính xác |
| **TC21** | Nhập/Xuất | Xuất báo cáo & Nhập sản phẩm hàng loạt qua Excel | Tệp `.xlsx` đúng mẫu cột sản phẩm | Vào `/admin?task=import-export` → Xuất Excel sản phẩm → Nhập tệp mới | Xuất tệp `.xlsx` đầy đủ dữ liệu và nhập thành công các dòng hợp lệ vào PostgreSQL |
| **TC22** | Vận hành | Bật Chế độ Bảo trì Hệ thống (`Maintenance Mode`) | Admin bật công tắc *Chế độ bảo trì* trong Cài đặt | Mở trang chủ bằng trình duyệt khách thường vs trình duyệt Admin | Khách thường thấy màn hình thông báo bảo trì toàn trang; Admin vẫn xem được web kèm thanh cảnh báo trên đầu |
| **TC23** | Kiểm toán | Tự động ghi nhận Nhật ký hệ thống (`AuditLogs`) | Thực hiện sửa giá sản phẩm hoặc đổi cấu hình | Mở `/admin?task=audit-logs` → Lọc theo bảng vừa thao tác | Ghi nhận chính xác thời gian, tài khoản thực hiện, IP, giá trị JSON cũ (`OldValues`) và mới (`NewValues`) |
| **TC24** | Public API | Truy xuất dữ liệu đối tác qua khóa `X-API-Key` | Bật cổng Developer & tạo khóa `X-API-Key` trong Cài đặt | Gọi `GET /api/public/v1/catalog?format=csv` kèm header `X-API-Key` (và thử vượt ngưỡng Rate Limit) | Trả về đúng dữ liệu định dạng `CSV`, tăng bộ đếm thống kê request; trả `429 Too Many Requests` khi vượt hạn mức |

---

## 📄 Giấy phép & Bản quyền

Dự án được nghiên cứu, thiết kế và phát triển bởi **Phan Gia Lạc (`DC2296N528`)** phục vụ học phần **Niên luận ngành Kỹ thuật Phần mềm** tại **Trường Công nghệ Thông tin và Truyền thông — Đại học Cần Thơ (2026)**.
