using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Domain.Entities;
using GardenersCleanArchitecture.Domain.Enum;
using GardenersCleanArchitecture.Domain.Common;
using System;

namespace GardenersCleanArchitecture.Persistence.DBContext
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        // ==========================================
        // 1. KHAI BÁO CÁC DBSET (CÁC BẢNG TRONG CSDL)
        // ==========================================
        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Role> Roles { get; set; } = null!;
        public DbSet<UserPasskey> UserPasskeys { get; set; } = null!;

        public DbSet<Category> Categories { get; set; } = null!;
        public DbSet<Product> Products { get; set; } = null!;
        public DbSet<ProductVariant> ProductVariants { get; set; } = null!;
        public DbSet<ProductImage> ProductImages { get; set; } = null!;
        public DbSet<ProductPriceHistory> ProductPriceHistories { get; set; } = null!;
        public DbSet<ComboItem> ComboItems { get; set; } = null!;
        public DbSet<ProductReview> ProductReviews { get; set; } = null!;

        public DbSet<Order> Orders { get; set; } = null!;
        public DbSet<OrderDetail> OrderDetails { get; set; } = null!;
        public DbSet<Voucher> Vouchers { get; set; } = null!;

        public DbSet<KnowledgeBase> KnowledgeBases { get; set; } = null!;
        public DbSet<ChatSession> ChatSessions { get; set; } = null!;
        public DbSet<ChatMessage> ChatMessages { get; set; } = null!;

        public DbSet<SystemSetting> SystemSettings { get; set; } = null!;
        public DbSet<AuditLog> AuditLogs { get; set; } = null!;

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // CÁCH 2: Quét tự động toàn bộ file cấu hình trong Assembly (KHUYÊN DÙNG)
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

            // ==========================================
            // 2. CẤU HÌNH CƠ SỞ DỮ LIỆU & PGVECTOR
            // ==========================================

            // Kích hoạt pgvector cho PostgreSQL
            modelBuilder.HasPostgresExtension("vector");

            // Cấu hình kiểu Vector(1536) cho các cột Embedding
            modelBuilder.Entity<Product>()
                .Property(p => p.Embedding)
                .HasColumnType("vector(1536)");

            modelBuilder.Entity<KnowledgeBase>()
                .Property(k => k.Embedding)
                .HasColumnType("vector(1536)");

            // Cấu hình Unique Key cho đơn hàng và cấu hình hệ thống
            modelBuilder.Entity<Order>().HasIndex(o => o.OrderCode).IsUnique();
            modelBuilder.Entity<SystemSetting>().HasIndex(s => s.Key).IsUnique();

            // Cấu hình Role và User
            modelBuilder.Entity<Role>(entity =>
            {
                entity.HasKey(r => r.Id);
                entity.Property(r => r.RoleName).IsRequired().HasMaxLength(50);
            });

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(u => u.Id);
                entity.Property(u => u.Email).IsRequired().HasMaxLength(150);
                entity.HasOne(u => u.Role)
                      .WithMany(r => r.Users)
                      .HasForeignKey(u => u.RoleId)
                      .OnDelete(DeleteBehavior.SetNull);
            });

            // ==========================================
            // 3. SEEDING DỮ LIỆU MẪU (INITIAL DATA)
            // ==========================================
            SeedData(modelBuilder);
        }

                private static Guid ProdId(int i) => UuidV7.CreateDeterministic($"Product_{i}");
        private static Guid VarId(int p, int v) => UuidV7.CreateDeterministic($"Variant_{p}_{v}");
        private static Guid PriceId(int p, int v) => UuidV7.CreateDeterministic($"PriceHistory_{p}_{v}");
        private static Guid ImgId(int p, int idx) => UuidV7.CreateDeterministic($"ProductImage_{p}_{idx}");

        private void SeedData(ModelBuilder modelBuilder)
        {
            // Khai báo thời gian tĩnh để EF Core không bị lỗi PendingModelChanges
            var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            var roleAdminId = UuidV7.CreateDeterministic("Role_Admin");
            var roleCustomerId = UuidV7.CreateDeterministic("Role_Customer");

            // --- 3.1. SEED ROLES ---
            modelBuilder.Entity<Role>().HasData(
                new Role { Id = roleAdminId, RoleName = "Admin" },
                new Role { Id = roleCustomerId, RoleName = "Customer" }
            );

            // --- 3.2. SEED USERS ---
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = UuidV7.CreateDeterministic("User_Admin"),
                    RoleId = roleAdminId,
                    FullName = "Quản trị viên",
                    Email = "admin@gardeners.vn",
                    Password = "hashed_password_here",
                    Phone = "0901234567",
                    Address = "Cần Thơ",
                    Created = seedDate,
                    IsActive = true,
                    IsDisable = false
                },
                new User
                {
                    Id = UuidV7.CreateDeterministic("User_CustomerA"),
                    RoleId = roleCustomerId,
                    FullName = "Nguyễn Văn A",
                    Email = "nguyenvana@gmail.com",
                    Password = "hashed_password_here",
                    Phone = "0987654321",
                    Address = "Ninh Kiều, Cần Thơ",
                    Created = seedDate,
                    IsActive = true,
                    IsDisable = false
                },
                new User
                {
                    Id = UuidV7.CreateDeterministic("User_CustomerB"),
                    RoleId = roleCustomerId,
                    FullName = "Trần Thị B",
                    Email = "tranthib@gmail.com",
                    Password = "hashed_password_here",
                    Phone = "0912345678",
                    Address = "Bình Thủy, Cần Thơ",
                    Created = seedDate,
                    IsActive = true,
                    IsDisable = false
                },
                new User
                {
                    Id = UuidV7.CreateDeterministic("User_CustomerC"),
                    RoleId = roleCustomerId,
                    FullName = "Lê Hoàng C",
                    Email = "lehoangc@gmail.com",
                    Password = "hashed_password_here",
                    Phone = "0933334444",
                    Address = "Cái Răng, Cần Thơ",
                    Created = seedDate,
                    IsActive = true,
                    IsDisable = false
                }
            );

            // --- 3.3. SEED CATEGORIES (4 DANH MỤC CHÍNH + 16 DANH MỤC CON) ---
            var catHatGiongId = UuidV7.CreateDeterministic("Cat_HatGiong");
            var catDatSachId  = UuidV7.CreateDeterministic("Cat_DatSach");
            var catPhanBonId  = UuidV7.CreateDeterministic("Cat_PhanBon");
            var catDungCuId   = UuidV7.CreateDeterministic("Cat_DungCu");

            var subHatGiongRauId   = UuidV7.CreateDeterministic("Sub_HatGiongRau");
            var subHatGiongCuQuaId = UuidV7.CreateDeterministic("Sub_HatGiongCuQua");
            var subHatGiongHoaId   = UuidV7.CreateDeterministic("Sub_HatGiongHoa");
            var subHatGiongGiaViId = UuidV7.CreateDeterministic("Sub_HatGiongGiaVi");

            var subDatSachId       = UuidV7.CreateDeterministic("Sub_DatSach");
            var subMunDuaId        = UuidV7.CreateDeterministic("Sub_MunDua");
            var subGiaTheBonsaiId  = UuidV7.CreateDeterministic("Sub_GiaTheBonsai");
            var subDaKhoangId      = UuidV7.CreateDeterministic("Sub_DaKhoang");

            var subPhanHuuCoId    = UuidV7.CreateDeterministic("Sub_PhanHuuCo");
            var subPhanBonLaId    = UuidV7.CreateDeterministic("Sub_PhanBonLa");
            var subPhanTanChamId  = UuidV7.CreateDeterministic("Sub_PhanTanCham");
            var subThuocSinhHocId = UuidV7.CreateDeterministic("Sub_ThuocSinhHoc");

            var subChauNhuaId     = UuidV7.CreateDeterministic("Sub_ChauNhua");
            var subChauDatNungId  = UuidV7.CreateDeterministic("Sub_ChauDatNung");
            var subKeoDungCuId    = UuidV7.CreateDeterministic("Sub_KeoDungCu");
            var subThietBiTuoiId  = UuidV7.CreateDeterministic("Sub_ThietBiTuoi");

            modelBuilder.Entity<Category>().HasData(
                // 4 Danh mục chính
                new Category { Id = catHatGiongId, Name = "Hạt giống", ParentId = null },
                new Category { Id = catDatSachId, Name = "Đất trồng & Giá thể", ParentId = null },
                new Category { Id = catPhanBonId, Name = "Phân bón & Thuốc", ParentId = null },
                new Category { Id = catDungCuId, Name = "Chậu & Dụng cụ", ParentId = null },

                // 16 Danh mục con
                new Category { Id = subHatGiongRauId, Name = "Rau ăn lá", ParentId = catHatGiongId },
                new Category { Id = subHatGiongCuQuaId, Name = "Củ & Quả", ParentId = catHatGiongId },
                new Category { Id = subHatGiongHoaId, Name = "Hoa & Cây kiểng", ParentId = catHatGiongId },
                new Category { Id = subHatGiongGiaViId, Name = "Rau gia vị & Thảo mộc", ParentId = catHatGiongId },

                new Category { Id = subDatSachId, Name = "Đất sạch hữu cơ vi sinh", ParentId = catDatSachId },
                new Category { Id = subMunDuaId, Name = "Mụn & Xơ dừa xử lý", ParentId = catDatSachId },
                new Category { Id = subGiaTheBonsaiId, Name = "Giá thể sen đá & Bonsai", ParentId = catDatSachId },
                new Category { Id = subDaKhoangId, Name = "Đá khoáng Perlite & Pumice", ParentId = catDatSachId },

                new Category { Id = subPhanHuuCoId, Name = "Phân hữu cơ & Trùn quế", ParentId = catPhanBonId },
                new Category { Id = subPhanBonLaId, Name = "Phân bón lá & Dịch chuối", ParentId = catPhanBonId },
                new Category { Id = subPhanTanChamId, Name = "Phân tan chậm thông minh", ParentId = catPhanBonId },
                new Category { Id = subThuocSinhHocId, Name = "Thuốc sinh học & Dầu Neem", ParentId = catPhanBonId },

                new Category { Id = subChauNhuaId, Name = "Chậu thông minh & Khay ươm", ParentId = catDungCuId },
                new Category { Id = subChauDatNungId, Name = "Chậu đất nung Terracotta", ParentId = catDungCuId },
                new Category { Id = subKeoDungCuId, Name = "Kéo cắt cành & Tỉa nhánh", ParentId = catDungCuId },
                new Category { Id = subThietBiTuoiId, Name = "Bình tưới & Dụng cụ làm vườn", ParentId = catDungCuId }
            );

            // --- 3.4. SEED PRODUCTS (48 SẢN PHẨM PHONG PHÚ) ---
            modelBuilder.Entity<Product>().HasData(
                new Product { Id = ProdId(1), CategoryId = subHatGiongCuQuaId, Name = "Hạt giống Cà chua bi", Description = "Hạt giống cà chua bi F1 giống ngọt, sai quả, quả đỏ mọng giòn tan, kháng bệnh héo xanh vi khuẩn cực tốt.", UsageInstruction = "Ngâm hạt trong nước ấm 2 sôi 3 lạnh khoảng 4 tiếng, ủ khăn ẩm 24h trước khi gieo vào khay ươm.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(2), CategoryId = subHatGiongRauId, Name = "Hạt giống Xà lách lolo", Description = "Xà lách xoăn Lollo xanh & tím nhập khẩu, lá giòn ngọt không đắng, thích hợp trồng thủy canh hoặc thổ canh ban công.", UsageInstruction = "Gieo trực tiếp lên giá thể ẩm, che râm 2 ngày đầu, sau đó mang ra nơi có nắng nhẹ buổi sáng.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(3), CategoryId = subHatGiongCuQuaId, Name = "Hạt giống Dưa lưới", Description = "Dưa lưới ruột cam giống F1 Nhật Bản, vân lưới dày đẹp, độ ngọt Brix > 14%, hương thơm ngào ngạt.", UsageInstruction = "Gieo hạt vào bầu ươm viên nén, tưới ẩm vừa đủ, bấm ngọn giữ nhánh chính khi cây leo giàn đạt 1m.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(11), CategoryId = subHatGiongRauId, Name = "Hạt giống Cải ngọt F1", Description = "Cải ngọt bẹ xanh dày cọng, sinh trưởng siêu nhanh 25-30 ngày thu hoạch, vị ngọt thanh không xơ.", UsageInstruction = "Gieo sạ thưa trên bề mặt đất sạch Namix, tưới nước 2 lần/ngày sáng sớm và chiều mát.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(12), CategoryId = subHatGiongRauId, Name = "Hạt giống Rau muống lá tre", Description = "Rau muống cọng nhỏ lá tre truyền thống, giòn ngon đặc biệt khi xào tỏi hoặc nấu canh, tái sinh cắt ăn 4-5 lứa.", UsageInstruction = "Ngâm hạt 3-6 giờ trong nước ấm, gieo thành từng rãnh cách nhau 10cm, bón lót phân trùn quế.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(13), CategoryId = subHatGiongCuQuaId, Name = "Hạt giống Dưa leo baby F1", Description = "Dưa chuột bao tử giòn ngọt, tự thụ phấn không cần côn trùng, cho quả chùm từ nách lá, cực kỳ năng suất.", UsageInstruction = "Làm giàn leo chữ A hoặc lưới đan, tưới đủ ẩm mỗi ngày, bón thúc phân hữu cơ khi cây bắt đầu ra hoa.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(14), CategoryId = subHatGiongCuQuaId, Name = "Hạt giống Ớt hiểm siêu cay F1", Description = "Ớt chỉ thiên quả chỉ thiên sai trĩu cành, vị cay nồng đặc trưng, kháng bệnh thán thư và xoăn ngọn lá.", UsageInstruction = "Ủ hạt nứt nanh rồi gieo vào chậu, đặt nơi đón nhiều ánh nắng trực tiếp từ 6-8 tiếng/ngày.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(15), CategoryId = subHatGiongGiaViId, Name = "Hạt giống Hương thảo Rosemary", Description = "Thảo mộc hương thảo Tây Ban Nha, hương thơm tinh dầu quyến rũ đuổi muỗi, dùng ướp bò bít tết thượng hạng.", UsageInstruction = "Dùng giá thể thoát nước nhanh (Akadama + Perlite), chỉ tưới khi đất khô hẳn, tránh úng rễ.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(16), CategoryId = subHatGiongGiaViId, Name = "Hạt giống Bạc hà Peppermint", Description = "Bạc hà Âu cay thơm the mát, pha trà thảo mộc, sinh tố detox giải nhiệt mùa hè, lan nhánh bò cực khỏe.", UsageInstruction = "Gieo trên đất ẩm tơi xốp, ngắt ngọn tỉa cành thường xuyên để kích thích cây đâm chồi nhánh mới.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(17), CategoryId = subHatGiongHoaId, Name = "Hạt giống Hoa hướng dương lùn", Description = "Hướng dương lùn trồng chậu để bàn cao 35-45cm, bông to màu vàng rực rỡ, nở bền đẹp đón Tết và trang trí nhà.", UsageInstruction = "Mỗi chậu trồng 1-2 cây, bón bổ sung phân NPK tan chậm khi cây bắt đầu hình thành nụ hoa chính.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(4), CategoryId = subDatSachId, Name = "Đất sạch Namix", Description = "Đất sạch hữu cơ chuyên trồng rau ăn lá phối trộn mụn dừa, trùn quế, vỏ trấu hun và vi sinh vật đối kháng Trichoderma.", UsageInstruction = "Đổ trực tiếp vào khay chậu và gieo hạt, không cần pha trộn thêm bất kỳ loại phân lót nào.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(5), CategoryId = subMunDuaId, Name = "Mụn dừa đã xử lý Chát", Description = "Mụn dừa ép bánh tiện lợi được rửa sạch chất Tannin và Lignin gây chát, EC < 0.5mS/cm, xốp mềm giữ ẩm tối ưu.", UsageInstruction = "Ngâm 1 bánh mụn dừa với 4-5 lít nước sạch trong 10-15 phút, bánh sẽ nở bung gấp 5-6 lần.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(6), CategoryId = subGiaTheBonsaiId, Name = "Đất Akadama Nhật Bản", Description = "Đất sét nung tự nhiên vùng núi lửa Nhật Bản, cấu trúc hạt xốp cứng giữ ẩm và dưỡng chất nhưng không hề ngập úng.", UsageInstruction = "Dùng nguyên chất hoặc trộn với đá Pumice tỉ lệ 6:4 để trồng sen đá, xương rồng, bonsai rễ trần.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(18), CategoryId = subDaKhoangId, Name = "Đá trân châu Perlite siêu nhẹ", Description = "Đá khoáng trương nở nhiệt độ cao, hạt xốp trắng vô trùng, giúp đất thông thoáng khí gấp 3 lần, rễ cây đâm tủa cực mạnh.", UsageInstruction = "Trộn tỉ lệ 20% - 30% vào đất sạch hoặc mụn xơ dừa trước khi gieo trồng kiểng lá, hoa hồng.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(19), CategoryId = subDaKhoangId, Name = "Đá Pumice bọt núi lửa Thổ Nhĩ Kỳ", Description = "Đá bọt núi lửa tự nhiên giàu khoáng chất vi lượng, hạt cứng không rã mục, tạo độ tơi xốp vĩnh cửu cho chậu kiểng.", UsageInstruction = "Lót đáy chậu 2cm để thoát nước chống thối rễ, hoặc trộn vào giá thể sen đá tỉ lệ 30%.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(20), CategoryId = subGiaTheBonsaiId, Name = "Vỏ thông Eco Bark khử trùng", Description = "Vỏ thông tự nhiên đã qua sấy nhiệt độ cao diệt trừ nấm mốc sâu bọ, chứa resin tự nhiên giúp kháng khuẩn rễ lan.", UsageInstruction = "Ngâm nước 30 phút trước khi vào chậu hoa lan hoặc rải mặt chậu Monstera giữ ẩm thẩm mỹ.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(21), CategoryId = subMunDuaId, Name = "Trấu hun nguyên cánh vô trùng", Description = "Trấu được đốt yếm khí thành than sinh học biochar, giàu Kali hữu cơ, giúp đất xốp tơi và giữ phân bón không trôi.", UsageInstruction = "Trộn 10-15% vào đất trồng rau, hoa kiểng hoặc rải một lớp mỏng xua đuổi ốc sên cắn lá.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(22), CategoryId = subDatSachId, Name = "Đất sạch hữu cơ vi sinh MultiSoil", Description = "Đất thịt phù sa phối trộn phân bò hoai mục và khoáng vi lượng, đầm rễ, thích hợp trồng hoa hồng, cây ăn trái chậu to.", UsageInstruction = "Bón lót đáy chậu một lớp phân trùn quế rồi cho đất vào trồng cây, tưới đẫm nước định hình rễ.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(7), CategoryId = subPhanHuuCoId, Name = "Phân trùn quế", Description = "Phân trùn quế nguyên chất 100% giàu Acid Humic, Fulvic và hệ vi sinh vật đối kháng, an toàn tuyệt đối cho rau sạch.", UsageInstruction = "Rải một lớp mỏng 1-2cm lên mặt chậu định kỳ 2 tuần/lần hoặc trộn 20% khi thay đất mới.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(8), CategoryId = subPhanBonLaId, Name = "Dịch chuối Humic", Description = "Dịch chuối ủ men vi sinh hữu cơ cô đặc bổ sung Kali hữu cơ, Kích rễ bật mầm chồi, hoa nở to thắm màu lâu tàn.", UsageInstruction = "Pha 10-15ml dịch chuối với 1 lít nước sạch, tưới gốc hoặc phun lá vào sáng sớm định kỳ mỗi tuần.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(23), CategoryId = subThuocSinhHocId, Name = "Dầu Neem nguyên chất ép lạnh Neem Oil", Description = "Tinh dầu Neem Ấn Độ nguyên chất ép lạnh 100%, khắc tinh của bọ trĩ, nhện đỏ, rệp sáp, an toàn không độc hại.", UsageInstruction = "Pha 5ml dầu Neem + 5ml nước rửa chén hữu cơ vào 1L nước, lắc tan thành màu sữa rồi phun đều 2 mặt lá.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(24), CategoryId = subThuocSinhHocId, Name = "Chế phẩm Trichoderma kháng nấm rễ", Description = "Vi sinh vật hữu ích đối kháng nấm Fusarium, Phytophthora gây vàng lá thối rễ, lở cổ rễ trên cà chua, dưa leo, hoa hồng.", UsageInstruction = "Hòa 20g bột với 10L nước tưới đẫm gốc cây định kỳ 15-20 ngày/lần hoặc trộn vào đất ủ phân hữu cơ.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(25), CategoryId = subPhanTanChamId, Name = "Phân tan chậm Osmocote Hà Lan 14-14-14", Description = "Phân bón thông minh bọc màng polymer tan chậm có kiểm soát suốt 6 tháng, phóng thích dưỡng chất đều đặn theo nhiệt độ.", UsageInstruction = "Rải 5-10 hạt quanh gốc chậu sen đá hoặc vùi 1 muỗng cà phê dưới mép chậu kiểng lá, tưới nước bình thường.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(26), CategoryId = subPhanBonLaId, Name = "Đạm cá hữu cơ đậm đặc Fish Emulsion", Description = "Chiết xuất đạm thủy phân từ cá nước ngọt bổ sung Amino Acid, giúp lá cây xanh dày mướt, đọt mập khỏe mượt mà.", UsageInstruction = "Pha loãng 10ml cho bình 2L nước, phun ướt đều tán lá lúc trời râm mát mỗi 7-10 ngày một lần.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(27), CategoryId = subPhanHuuCoId, Name = "Phân bò vi sinh đã qua xử lý hoai mục", Description = "Phân bò ủ hoai mục bằng chế phẩm sinh học loại bỏ cỏ dại mầm bệnh, tơi xốp giàu mùn hữu cơ tái sinh đất bạc màu.", UsageInstruction = "Trộn 15-20% vào đất trồng hoặc xới nhẹ quanh gốc cây ăn quả, bón 1-2 bát con mỗi gốc.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(28), CategoryId = subPhanBonLaId, Name = "Phân bón NPK vi sinh 20-20-20 TE hòa tan", Description = "Phân bón dinh dưỡng cân đối N-P-K kết hợp vi lượng Chelate chống rụng hoa rụng trái, tan nhanh 100% không cặn.", UsageInstruction = "Pha 1-2g cho 1 lít nước sạch, tưới gốc hoặc phun dưỡng lá vào giai đoạn cây chuẩn bị trổ hoa.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(9), CategoryId = subChauNhuaId, Name = "Chậu nhựa thông minh", Description = "Chậu nhựa PP nguyên sinh cao cấp có vỉ thoát nước trữ nước chống úng rễ, chống tràn nước ra sàn ban công chung cư.", UsageInstruction = "Lắp lưới nhựa cách đáy chậu trước khi đổ đất, nút xả đáy có thể tháo linh hoạt khi mùa mưa nhiều.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(10), CategoryId = subThietBiTuoiId, Name = "Bình xịt phun sương 2L", Description = "Bình tưới cây có bơm nén khí áp lực tay, đầu vòi đồng điều chỉnh tia phun sương mịn hoặc tia nước xa 5 mét.", UsageInstruction = "Bơm piston 10-15 lần để nén áp lực, khóa cò tự động rảnh tay khi phun tưới diện tích rộng.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(29), CategoryId = subChauDatNungId, Name = "Chậu đất nung Terracotta phong cách Vintage", Description = "Chậu gốm đất nung nhập khẩu nung nhiệt độ cao, thành chậu xốp thoáng khí hút ẩm tự nhiên, phong cách mộc mạc châu Âu.", UsageInstruction = "Thích hợp trồng sen đá, xương rồng, hương thảo, bonsai nhỏ để bàn làm việc hoặc kệ sách.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(30), CategoryId = subKeoDungCuId, Name = "Bộ 3 dụng cụ làm vườn mini Inox cán gỗ", Description = "Bộ dụng cụ gồm xẻng xúc đất, cào xới đất và mũi chỉ nhổ cỏ bằng Inox 304 không gỉ sét, cán gỗ sồi cầm êm đầm tay.", UsageInstruction = "Dùng sang chậu, xới xáo đất bề mặt và bón phân cho chậu cây cảnh ban công căn hộ tiện lợi.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(31), CategoryId = subKeoDungCuId, Name = "Kéo cắt tỉa cành cây thép Nhật SK5", Description = "Kéo cắt tỉa cành trợ lực thép SK5 Nhật Bản tôi cao tần sắc bén, cắt cành cứng đường kính 20mm ngọt lịm không dập cành.", UsageInstruction = "Mở chốt an toàn trước khi bấm cắt, lau sạch nhựa cây và nhỏ dầu bảo dưỡng sau mỗi lần sử dụng.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(32), CategoryId = subThietBiTuoiId, Name = "Bình tưới cây vòi sen inox cán dài 1.5L", Description = "Bình tưới vòi sen dáng dài Bắc Âu cổ điển bằng inox sơn tĩnh điện cao cấp, dòng nước êm dịu không làm xói đất rễ non.", UsageInstruction = "Đổ nước sạch vào bình, nghiêng nhẹ để tưới sát gốc cây treo hoặc chậu để bàn không bắn bẩn ra ngoài.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(33), CategoryId = subChauNhuaId, Name = "Khay ươm hạt giống 50 lỗ nhựa dẻo", Description = "Khay ươm hạt nhựa PET đen dẻo dai tái sử dụng nhiều mùa, lỗ thoát nước đáy chuẩn giúp bầu rễ thông thoáng.", UsageInstruction = "Cho mụn dừa hoặc đất tribat vào từng lỗ, gieo 1-2 hạt mỗi ô rồi tưới phun sương ẩm đều khay.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(34), CategoryId = subKeoDungCuId, Name = "Trụ xơ dừa leo giàn Monstera 80cm", Description = "Trụ quấn xơ dừa tự nhiên lõi ống PVC nối dài được, hút ẩm giữ nước giúp rễ khí sinh kiểng lá Monstera bám leo phát triển lá to.", UsageInstruction = "Cắm trụ thẳng đứng vào giữa chậu cây, dùng dây quấn cố định thân kiểng lá sát bề mặt xơ dừa.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(35), CategoryId = subChauNhuaId, Name = "Combo Vườn Rau Ban Công Thông Minh", Description = "Gói giải pháp trọn vẹn dành cho ban công: Gồm 2 chậu thông minh trữ nước, 2 bao đất sạch Namix 20dm³, 1 túi phân trùn quế 2kg và 3 gói hạt giống rau ăn lá F1.", UsageInstruction = "Lắp màng trữ nước dưới đáy chậu, đổ đất sạch Namix, gieo hạt giống và rải một lớp mụn dừa giữ ẩm trên cùng.", IsCombo = true, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(36), CategoryId = subPhanHuuCoId, Name = "Combo Chăm Sóc Hoa Hồng & Cây Cảnh Toàn Diện", Description = "Bộ 3 sản phẩm hàng đầu: 1 Chai Dịch chuối Humic 500ml kích rễ sai nụ, 1 Chai Dầu neem nguyên chất phòng trừ sâu bọ trĩ, 1 Kéo tỉa cành thép SK5 Nhật Bản.", UsageInstruction = "Cắt tỉa cành tăm hoa tàn bằng kéo SK5, định kỳ 7 ngày tưới gốc dịch chuối và phun dầu neem vào chiều mát.", IsCombo = true, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(37), CategoryId = subGiaTheBonsaiId, Name = "Combo Sen Đá & Kiểng Lá Để Bàn", Description = "Set trồng sen đá hoàn chỉnh: 1 Túi Đất Akadama Nhật 2L, 1 Túi Đá Pumice 2kg, 2 Chậu đất nung Terracotta Vintage và 1 Hũ phân tan chậm Osmocote Hà Lan.", UsageInstruction = "Trộn Akadama và Pumice theo tỷ lệ 1:1, trồng sen đá vào chậu đất nung, rải 5 hạt phân tan chậm quanh gốc.", IsCombo = true, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(38), CategoryId = subHatGiongCuQuaId, Name = "Hạt giống Dâu tây đỏ F1 Nhật Bản", Description = "Dâu tây đỏ F1 Tochiotome Nhật Bản ngọt thơm, quả to đều mọng nước, sinh trưởng khỏe, chịu nhiệt tốt thích hợp trồng chậu ban công.", UsageInstruction = "Ngâm hạt trong nước ấm 4 tiếng, ủ ngăn mát tủ lạnh 3 ngày kích nảy mầm trước khi gieo vào giá thể ẩm mịn.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(39), CategoryId = subHatGiongRauId, Name = "Hạt giống Cải kale xoăn Khủng Long Tuscan", Description = "Cải xoăn Kale khủng long giàu vitamin và khoáng chất, lá dợn sóng xanh thẫm, thu hoạch tỉa lá ăn quanh năm liên tục 6-8 tháng.", UsageInstruction = "Gieo trực tiếp vào khay ươm sâu 0.5cm, tưới ẩm hàng ngày. Sang chậu sau 15-20 ngày khi cây có 4 lá thật.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(40), CategoryId = subHatGiongCuQuaId, Name = "Hạt giống Đậu bắp đỏ F1 siêu năng suất", Description = "Giống đậu bắp đỏ Rubi độc lạ giàu anthocyanin chống oxy hóa, quả mềm ngọt không xơ, cây kháng bệnh phấn trắng xuất sắc.", UsageInstruction = "Ngâm hạt trong nước ấm 30 độ C trong 6 giờ, ủ nứt nanh rồi gieo mỗi hốc 1 hạt.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(41), CategoryId = subDaKhoangId, Name = "Dớn trắng Chi-lê Sphagnum Moss cao cấp", Description = "Rêu dớn trắng tự nhiên nhập khẩu Chile sợi dài xốp, tiệt trùng sạch mầm bệnh, giữ ẩm tối đa và kháng khuẩn tự nhiên cho rễ lan & kiểng lá.", UsageInstruction = "Ngâm nước sạch 10-15 phút để dớn nở phồng, vắt ráo rồi quấn bầu rễ lan, lót đáy chậu hoặc bọc trụ trèo Monstera.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(42), CategoryId = subDaKhoangId, Name = "Đá khoáng Vermiculite ươm mầm giữ ẩm", Description = "Khoáng chất Silicat ngậm nước nung nở cấu trúc nhiều tầng xốp nhẹ, trao đổi ion Cation (CEC) cực cao, giữ ẩm và kích hoạt ra rễ thần tốc.", UsageInstruction = "Phối trộn 20-30% cùng đá Perlite và mụn dừa làm giá thể ươm hạt giống, giâm cành hoặc rải mặt chậu giữ ẩm.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(43), CategoryId = subPhanHuuCoId, Name = "Phân dơi hữu cơ sấy khô nguyên chất", Description = "Phân dơi hoang dã sấy khô tiệt trùng giàu Lân tự nhiên (P2O5 > 10%) và vi lượng quý, giúp kích rễ cực mạnh, thúc hoa sai quả ngọt và bền màu.", UsageInstruction = "Bón lót 50g/gốc hoặc rải 1 muỗng canh quanh rìa chậu mỗi 20 ngày/lần, tưới nước sau khi bón.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(44), CategoryId = subThuocSinhHocId, Name = "Chế phẩm Nano Bạc đồng trị nấm khuẩn sinh học", Description = "Dung dịch hạt nano bạc đồng kích thước siêu nhỏ phá hủy màng tế bào nấm khuẩn, đặc trị thán thư, đốm lá, rỉ sắt an toàn không tồn dư hóa chất.", UsageInstruction = "Pha 15-20ml cho bình 2L nước, phun ướt đều 2 mặt lá vào sáng sớm hoặc chiều râm mát khi xuất hiện vết đốm bệnh.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(45), CategoryId = subKeoDungCuId, Name = "Đồng hồ đo độ ẩm & pH đất 3 trong 1", Description = "Dụng cụ kiểm tra độ ẩm, độ pH và cường độ ánh sáng của đất với 2 đầu dò kép kim loại nhạy bén, hoạt động bằng nguyên lý điện hóa không cần dùng pin.", UsageInstruction = "Cắm sâu 2 que kim loại khoảng 5-10cm vào đất ẩm gần vùng rễ, gạt công tắc chọn đo pH hoặc Độ ẩm để đọc chỉ số hiển thị.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(46), CategoryId = subKeoDungCuId, Name = "Bộ kẹp dây leo & Dây thít làm vườn 100 cái", Description = "Bộ phụ kiện định hình thân cây gồm 50 kẹp nhựa mở nhanh và 50 sợi dây thít cốt nhựa bọc kẽm uốn dẻo, cố định cành cà chua, hoa hồng vào giàn leo.", UsageInstruction = "Bóp nhẹ khóa kẹp để ôm gọn cành cây vào cọc chống hoặc trụ giàn, không siết chặt làm tổn thương thân mềm.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(47), CategoryId = subChauNhuaId, Name = "Chậu treo ban công bán nguyệt gắn lan can", Description = "Chậu nhựa PP chịu nhiệt dẻo dai thiết kế ốp sát lan can hoặc tường, có móc kim loại sơn tĩnh điện và vỉ trữ nước chống tràn thông minh.", UsageInstruction = "Móc chắc chắn vào thanh nan lan can ban công (rộng từ 3-8cm), lót đáy chậu và trồng dạ yến thảo, dâu tây hoặc rau gia vị.", IsCombo = false, IsActive = true, CreatedProduct = seedDate },
                new Product { Id = ProdId(48), CategoryId = subChauNhuaId, Name = "Combo Tự Tay Trồng Dâu Tây Ban Công", Description = "Trọn gói trồng dâu tây sai trĩu quả: 2 Chậu treo bán nguyệt ban công, 1 Gói hạt giống dâu tây đỏ F1 Nhật Bản Tochiotome, 1 Bao đất Namix chuyên quả mọng và 1 Hũ phân dơi hữu cơ 500g.", UsageInstruction = "Đổ đất Namix vào 2 chậu bán nguyệt, gieo hạt giống dâu tây đã kích mầm, bón lót 1 thìa phân dơi và treo lên lan can ngập tràn ánh nắng.", IsCombo = true, IsActive = true, CreatedProduct = seedDate }
            );

            // --- 3.5. SEED PRODUCT VARIANTS (95 BIẾN THỂ ĐẦY ĐỦ) ---
            modelBuilder.Entity<ProductVariant>().HasData(
                new ProductVariant { Id = VarId(1, 1), ProductId = ProdId(1), VariantName = "Gói 2g (~50 hạt)", SKU = "HG-CCB-2G", Price = 35000m, OriginalPrice = 42000m, StockQuantity = 150, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(1, 2), ProductId = ProdId(1), VariantName = "Gói 10g (~250 hạt)", SKU = "HG-CCB-10G", Price = 120000m, OriginalPrice = 145000m, StockQuantity = 80, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(2, 1), ProductId = ProdId(2), VariantName = "Gói 5g", SKU = "HG-XL-5G", Price = 25000m, OriginalPrice = 30000m, StockQuantity = 200, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(2, 2), ProductId = ProdId(2), VariantName = "Gói 20g", SKU = "HG-XL-20G", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 90, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(3, 1), ProductId = ProdId(3), VariantName = "Gói 10 hạt F1", SKU = "HG-DL-10H", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(3, 2), ProductId = ProdId(3), VariantName = "Gói 50 hạt F1", SKU = "HG-DL-50H", Price = 180000m, OriginalPrice = 210000m, StockQuantity = 50, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(4, 1), ProductId = ProdId(11), VariantName = "Gói 20g", SKU = "HG-CN-20G", Price = 20000m, OriginalPrice = 25000m, StockQuantity = 250, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(4, 2), ProductId = ProdId(11), VariantName = "Gói 100g", SKU = "HG-CN-100G", Price = 65000m, OriginalPrice = 80000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(5, 1), ProductId = ProdId(12), VariantName = "Gói 100g", SKU = "HG-RM-100G", Price = 22000m, OriginalPrice = 28000m, StockQuantity = 300, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(5, 2), ProductId = ProdId(12), VariantName = "Gói 500g", SKU = "HG-RM-500G", Price = 78000m, OriginalPrice = 95000m, StockQuantity = 140, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(6, 1), ProductId = ProdId(13), VariantName = "Gói 20 hạt F1", SKU = "HG-DLC-20H", Price = 32000m, OriginalPrice = 40000m, StockQuantity = 180, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(6, 2), ProductId = ProdId(13), VariantName = "Gói 100 hạt F1", SKU = "HG-DLC-100H", Price = 125000m, OriginalPrice = 150000m, StockQuantity = 85, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(7, 1), ProductId = ProdId(14), VariantName = "Gói 1g (~50 hạt)", SKU = "HG-OT-1G", Price = 28000m, OriginalPrice = 35000m, StockQuantity = 190, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(7, 2), ProductId = ProdId(14), VariantName = "Gói 5g", SKU = "HG-OT-5G", Price = 95000m, OriginalPrice = 115000m, StockQuantity = 75, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(8, 1), ProductId = ProdId(15), VariantName = "Gói 20 hạt", SKU = "HG-HT-20H", Price = 38000m, OriginalPrice = 45000m, StockQuantity = 110, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(8, 2), ProductId = ProdId(15), VariantName = "Chậu cây con ươm sẵn", SKU = "CAY-HT-CHAU", Price = 55000m, OriginalPrice = 65000m, StockQuantity = 60, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(9, 1), ProductId = ProdId(16), VariantName = "Gói 30 hạt", SKU = "HG-BH-30H", Price = 29000m, OriginalPrice = 35000m, StockQuantity = 130, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(9, 2), ProductId = ProdId(16), VariantName = "Chậu cây con ươm sẵn", SKU = "CAY-BH-CHAU", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 70, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(10, 1), ProductId = ProdId(17), VariantName = "Gói 15 hạt", SKU = "HG-HD-15H", Price = 30000m, OriginalPrice = 38000m, StockQuantity = 160, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(10, 2), ProductId = ProdId(17), VariantName = "Gói 50 hạt", SKU = "HG-HD-50H", Price = 85000m, OriginalPrice = 100000m, StockQuantity = 90, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(11, 1), ProductId = ProdId(4), VariantName = "Bao 20dm³ (~10kg)", SKU = "DS-NMX-20L", Price = 75000m, OriginalPrice = 85000m, StockQuantity = 100, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(11, 2), ProductId = ProdId(4), VariantName = "Bao 50dm³ (~25kg)", SKU = "DS-NMX-50L", Price = 165000m, OriginalPrice = 190000m, StockQuantity = 60, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(12, 1), ProductId = ProdId(5), VariantName = "Bánh nén 500g (nở 5L)", SKU = "GT-MD-500G", Price = 25000m, OriginalPrice = 30000m, StockQuantity = 300, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(12, 2), ProductId = ProdId(5), VariantName = "Thùng 10 bánh nén", SKU = "GT-MD-10B", Price = 220000m, OriginalPrice = 260000m, StockQuantity = 40, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(13, 1), ProductId = ProdId(6), VariantName = "Túi 2L hạt trung", SKU = "GT-AKA-2L", Price = 55000m, OriginalPrice = 65000m, StockQuantity = 110, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(13, 2), ProductId = ProdId(6), VariantName = "Bao 14L nhập khẩu", SKU = "GT-AKA-14L", Price = 290000m, OriginalPrice = 340000m, StockQuantity = 35, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(14, 1), ProductId = ProdId(18), VariantName = "Túi 5L tiện dụng", SKU = "GT-PER-5L", Price = 35000m, OriginalPrice = 42000m, StockQuantity = 220, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(14, 2), ProductId = ProdId(18), VariantName = "Bao 20L tiết kiệm", SKU = "GT-PER-20L", Price = 120000m, OriginalPrice = 145000m, StockQuantity = 95, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(15, 1), ProductId = ProdId(19), VariantName = "Túi 2kg hạt 3-6mm", SKU = "GT-PUM-2KG", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 175, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(15, 2), ProductId = ProdId(19), VariantName = "Bao 10kg hạt 5-8mm", SKU = "GT-PUM-10KG", Price = 185000m, OriginalPrice = 220000m, StockQuantity = 65, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(16, 1), ProductId = ProdId(20), VariantName = "Túi 3L hạt 10-15mm", SKU = "GT-VT-3L", Price = 48000m, OriginalPrice = 58000m, StockQuantity = 140, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(16, 2), ProductId = ProdId(20), VariantName = "Bao 15L hạt 15-25mm", SKU = "GT-VT-15L", Price = 195000m, OriginalPrice = 230000m, StockQuantity = 50, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(17, 1), ProductId = ProdId(21), VariantName = "Bao 10L", SKU = "GT-TH-10L", Price = 25000m, OriginalPrice = 30000m, StockQuantity = 180, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(17, 2), ProductId = ProdId(21), VariantName = "Bao 50L", SKU = "GT-TH-50L", Price = 95000m, OriginalPrice = 120000m, StockQuantity = 70, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(18, 1), ProductId = ProdId(22), VariantName = "Bao 20dm³", SKU = "DS-MLS-20L", Price = 68000m, OriginalPrice = 80000m, StockQuantity = 130, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(18, 2), ProductId = ProdId(22), VariantName = "Bao 50dm³", SKU = "DS-MLS-50L", Price = 145000m, OriginalPrice = 170000m, StockQuantity = 60, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(19, 1), ProductId = ProdId(7), VariantName = "Túi 2kg vi sinh", SKU = "PB-TQ-2KG", Price = 30000m, OriginalPrice = 36000m, StockQuantity = 250, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(19, 2), ProductId = ProdId(7), VariantName = "Bao 10kg nguyên chất", SKU = "PB-TQ-10KG", Price = 125000m, OriginalPrice = 150000m, StockQuantity = 85, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(20, 1), ProductId = ProdId(8), VariantName = "Chai 500ml", SKU = "PB-DC-500ML", Price = 65000m, OriginalPrice = 78000m, StockQuantity = 140, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(20, 2), ProductId = ProdId(8), VariantName = "Chai 1000ml", SKU = "PB-DC-1000ML", Price = 115000m, OriginalPrice = 140000m, StockQuantity = 70, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(21, 1), ProductId = ProdId(23), VariantName = "Chai 100ml đậm đặc", SKU = "TB-NEEM-100ML", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 160, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(21, 2), ProductId = ProdId(23), VariantName = "Chai 250ml kèm chất nhũ hóa", SKU = "TB-NEEM-250ML", Price = 160000m, OriginalPrice = 195000m, StockQuantity = 80, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(22, 1), ProductId = ProdId(24), VariantName = "Gói 500g bột hòa nước", SKU = "TB-TRI-500G", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 190, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(22, 2), ProductId = ProdId(24), VariantName = "Túi 1kg vi sinh đối kháng", SKU = "TB-TRI-1KG", Price = 82000m, OriginalPrice = 98000m, StockQuantity = 100, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(23, 1), ProductId = ProdId(25), VariantName = "Hũ 500g hạt vàng", SKU = "PB-OSM-500G", Price = 85000m, OriginalPrice = 100000m, StockQuantity = 150, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(23, 2), ProductId = ProdId(25), VariantName = "Túi 1kg tiết kiệm", SKU = "PB-OSM-1KG", Price = 155000m, OriginalPrice = 185000m, StockQuantity = 70, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(24, 1), ProductId = ProdId(26), VariantName = "Chai 500ml", SKU = "PB-DC-500ML", Price = 70000m, OriginalPrice = 85000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(24, 2), ProductId = ProdId(26), VariantName = "Can 2L gia đình", SKU = "PB-DC-2L", Price = 240000m, OriginalPrice = 290000m, StockQuantity = 50, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(25, 1), ProductId = ProdId(27), VariantName = "Bao 5dm³ (~3kg)", SKU = "PB-BO-5L", Price = 32000m, OriginalPrice = 40000m, StockQuantity = 200, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(25, 2), ProductId = ProdId(27), VariantName = "Bao 25dm³ (~15kg)", SKU = "PB-BO-25L", Price = 115000m, OriginalPrice = 140000m, StockQuantity = 80, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(26, 1), ProductId = ProdId(28), VariantName = "Hũ 250g", SKU = "PB-NPK-250G", Price = 42000m, OriginalPrice = 50000m, StockQuantity = 170, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(26, 2), ProductId = ProdId(28), VariantName = "Hũ 500g", SKU = "PB-NPK-500G", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 90, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(27, 1), ProductId = ProdId(9), VariantName = "Size 48x20x16cm", SKU = "DC-CN-M", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 180, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(27, 2), ProductId = ProdId(9), VariantName = "Size 65x25x20cm", SKU = "DC-CN-L", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(28, 1), ProductId = ProdId(10), VariantName = "Bình 2L áp suất", SKU = "DC-BX-2L", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 95, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(28, 2), ProductId = ProdId(10), VariantName = "Bình 3L áp suất cao", SKU = "DC-BX-3L", Price = 110000m, OriginalPrice = 130000m, StockQuantity = 45, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(29, 1), ProductId = ProdId(29), VariantName = "Đường kính 15cm", SKU = "DC-TRC-15CM", Price = 35000m, OriginalPrice = 45000m, StockQuantity = 160, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(29, 2), ProductId = ProdId(29), VariantName = "Đường kính 22cm kèm đĩa lót", SKU = "DC-TRC-22CM", Price = 79000m, OriginalPrice = 95000m, StockQuantity = 90, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(30, 1), ProductId = ProdId(30), VariantName = "Bộ 3 món tiêu chuẩn", SKU = "DC-B3-STD", Price = 65000m, OriginalPrice = 85000m, StockQuantity = 150, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(30, 2), ProductId = ProdId(30), VariantName = "Bộ 3 món Inox 304 cao cấp", SKU = "DC-B3-PRO", Price = 120000m, OriginalPrice = 150000m, StockQuantity = 80, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(31, 1), ProductId = ProdId(31), VariantName = "Lưỡi cong trợ lực", SKU = "DC-KEO-CONG", Price = 135000m, OriginalPrice = 165000m, StockQuantity = 140, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(31, 2), ProductId = ProdId(31), VariantName = "Lưỡi thẳng mạ Titan vàng", SKU = "DC-KEO-TITAN", Price = 210000m, OriginalPrice = 250000m, StockQuantity = 60, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(32, 1), ProductId = ProdId(32), VariantName = "Màu Xanh Rêu Pastel", SKU = "DC-BT-XANH", Price = 145000m, OriginalPrice = 180000m, StockQuantity = 85, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(32, 2), ProductId = ProdId(32), VariantName = "Màu Bạc Inox bóng", SKU = "DC-BT-BAC", Price = 165000m, OriginalPrice = 200000m, StockQuantity = 55, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(33, 1), ProductId = ProdId(33), VariantName = "Xấp 5 khay 50 lỗ", SKU = "DC-KHAY-5K", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 200, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(33, 2), ProductId = ProdId(33), VariantName = "Xấp 10 khay tặng kèm que cắm", SKU = "DC-KHAY-10K", Price = 80000m, OriginalPrice = 100000m, StockQuantity = 110, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(34, 1), ProductId = ProdId(34), VariantName = "Cây đơn 80cm", SKU = "DC-TRU-80CM", Price = 55000m, OriginalPrice = 70000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(34, 2), ProductId = ProdId(34), VariantName = "Combo 2 cây kèm dây buộc", SKU = "DC-TRU-2C", Price = 100000m, OriginalPrice = 130000m, StockQuantity = 70, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(35, 1), ProductId = ProdId(35), VariantName = "Combo Cơ Bản 2 Chậu", SKU = "CB-VR-2C", Price = 285000m, OriginalPrice = 350000m, StockQuantity = 60, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(35, 2), ProductId = ProdId(35), VariantName = "Combo Đầy Đủ 4 Chậu Kèm Bình Tưới", SKU = "CB-VR-4C", Price = 520000m, OriginalPrice = 640000m, StockQuantity = 35, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(36, 1), ProductId = ProdId(36), VariantName = "Bộ Combo 3 Món Chăm Sóc", SKU = "CB-HH-3M", Price = 245000m, OriginalPrice = 310000m, StockQuantity = 80, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(37, 1), ProductId = ProdId(37), VariantName = "Set Trồng 2 Cây Mini", SKU = "CB-SD-2C", Price = 185000m, OriginalPrice = 235000m, StockQuantity = 90, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(37, 2), ProductId = ProdId(37), VariantName = "Set Trồng 4 Cây Đầy Đủ", SKU = "CB-SD-4C", Price = 320000m, OriginalPrice = 410000m, StockQuantity = 45, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(38, 1), ProductId = ProdId(38), VariantName = "Gói 20 hạt F1", SKU = "HG-DT-20H", Price = 48000m, OriginalPrice = 58000m, StockQuantity = 110, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(38, 2), ProductId = ProdId(38), VariantName = "Gói 100 hạt F1", SKU = "HG-DT-100H", Price = 190000m, OriginalPrice = 230000m, StockQuantity = 65, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(39, 1), ProductId = ProdId(39), VariantName = "Gói 2g (~400 hạt)", SKU = "HG-KL-2G", Price = 38000m, OriginalPrice = 45000m, StockQuantity = 140, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(39, 2), ProductId = ProdId(39), VariantName = "Gói 10g (~2000 hạt)", SKU = "HG-KL-10G", Price = 135000m, OriginalPrice = 160000m, StockQuantity = 75, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(40, 1), ProductId = ProdId(40), VariantName = "Gói 5g (~60 hạt)", SKU = "HG-DB-5G", Price = 28000m, OriginalPrice = 35000m, StockQuantity = 130, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(40, 2), ProductId = ProdId(40), VariantName = "Gói 20g (~250 hạt)", SKU = "HG-DB-20G", Price = 85000m, OriginalPrice = 105000m, StockQuantity = 70, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(41, 1), ProductId = ProdId(41), VariantName = "Gói ép 150g (Nở 12L)", SKU = "GT-DON-150G", Price = 65000m, OriginalPrice = 75000m, StockQuantity = 95, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(41, 2), ProductId = ProdId(41), VariantName = "Bánh ép 1kg (Nở 80L)", SKU = "GT-DON-1KG", Price = 340000m, OriginalPrice = 390000m, StockQuantity = 40, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(42, 1), ProductId = ProdId(42), VariantName = "Túi 5 Lít (Size 3-6mm)", SKU = "GT-VER-5L", Price = 45000m, OriginalPrice = 55000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(42, 2), ProductId = ProdId(42), VariantName = "Bao 20 Lít (Size 3-6mm)", SKU = "GT-VER-20L", Price = 150000m, OriginalPrice = 175000m, StockQuantity = 50, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(43, 1), ProductId = ProdId(43), VariantName = "Túi 500g nguyên chất", SKU = "PB-DOI-500G", Price = 55000m, OriginalPrice = 65000m, StockQuantity = 100, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(43, 2), ProductId = ProdId(43), VariantName = "Túi 2kg tiết kiệm", SKU = "PB-DOI-2KG", Price = 195000m, OriginalPrice = 230000m, StockQuantity = 60, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(44, 1), ProductId = ProdId(44), VariantName = "Chai 100ml đậm đặc", SKU = "TB-NANO-100ML", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 110, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(44, 2), ProductId = ProdId(44), VariantName = "Chai 500ml siêu tiết kiệm", SKU = "TB-NANO-500ML", Price = 260000m, OriginalPrice = 310000m, StockQuantity = 45, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(45, 1), ProductId = ProdId(45), VariantName = "Bản tiêu chuẩn 3 trong 1", SKU = "DC-DO-PH-STD", Price = 115000m, OriginalPrice = 140000m, StockQuantity = 85, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(45, 2), ProductId = ProdId(45), VariantName = "Bản cao cấp kim loại mạ vàng", SKU = "DC-DO-PH-PRO", Price = 165000m, OriginalPrice = 199000m, StockQuantity = 50, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(46, 1), ProductId = ProdId(46), VariantName = "Set 50 kẹp + 50 dây thít", SKU = "DC-KEP-100C", Price = 42000m, OriginalPrice = 50000m, StockQuantity = 160, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(46, 2), ProductId = ProdId(46), VariantName = "Set 100 kẹp + 100 dây thít", SKU = "DC-KEP-200C", Price = 75000m, OriginalPrice = 90000m, StockQuantity = 90, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(47, 1), ProductId = ProdId(47), VariantName = "Chậu màu Trắng Sữa + Móc", SKU = "DC-CTR-TRANG", Price = 68000m, OriginalPrice = 80000m, StockQuantity = 120, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(47, 2), ProductId = ProdId(47), VariantName = "Chậu màu Xanh Rêu + Móc", SKU = "DC-CTR-REU", Price = 68000m, OriginalPrice = 80000m, StockQuantity = 100, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(48, 1), ProductId = ProdId(48), VariantName = "Gói 20 hạt F1", SKU = "HG-DT-20H", Price = 48000m, OriginalPrice = 58000m, StockQuantity = 110, Status = VariantStatus.Active },
                new ProductVariant { Id = VarId(48, 2), ProductId = ProdId(48), VariantName = "Gói 100 hạt F1", SKU = "HG-DT-100H", Price = 190000m, OriginalPrice = 230000m, StockQuantity = 65, Status = VariantStatus.Active }
            );

            // --- 3.6. SEED PRODUCT PRICE HISTORIES ---
            modelBuilder.Entity<ProductPriceHistory>().HasData(
                new ProductPriceHistory { Id = PriceId(1, 1), ProductVariantId = VarId(1, 1), Price = 35000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(1, 2), ProductVariantId = VarId(1, 2), Price = 120000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(2, 1), ProductVariantId = VarId(2, 1), Price = 25000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(2, 2), ProductVariantId = VarId(2, 2), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(3, 1), ProductVariantId = VarId(3, 1), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(3, 2), ProductVariantId = VarId(3, 2), Price = 180000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(4, 1), ProductVariantId = VarId(4, 1), Price = 20000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(4, 2), ProductVariantId = VarId(4, 2), Price = 65000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(5, 1), ProductVariantId = VarId(5, 1), Price = 22000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(5, 2), ProductVariantId = VarId(5, 2), Price = 78000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(6, 1), ProductVariantId = VarId(6, 1), Price = 32000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(6, 2), ProductVariantId = VarId(6, 2), Price = 125000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(7, 1), ProductVariantId = VarId(7, 1), Price = 28000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(7, 2), ProductVariantId = VarId(7, 2), Price = 95000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(8, 1), ProductVariantId = VarId(8, 1), Price = 38000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(8, 2), ProductVariantId = VarId(8, 2), Price = 55000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(9, 1), ProductVariantId = VarId(9, 1), Price = 29000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(9, 2), ProductVariantId = VarId(9, 2), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(10, 1), ProductVariantId = VarId(10, 1), Price = 30000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(10, 2), ProductVariantId = VarId(10, 2), Price = 85000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(11, 1), ProductVariantId = VarId(11, 1), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(11, 2), ProductVariantId = VarId(11, 2), Price = 165000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(12, 1), ProductVariantId = VarId(12, 1), Price = 25000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(12, 2), ProductVariantId = VarId(12, 2), Price = 220000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(13, 1), ProductVariantId = VarId(13, 1), Price = 55000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(13, 2), ProductVariantId = VarId(13, 2), Price = 290000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(14, 1), ProductVariantId = VarId(14, 1), Price = 35000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(14, 2), ProductVariantId = VarId(14, 2), Price = 120000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(15, 1), ProductVariantId = VarId(15, 1), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(15, 2), ProductVariantId = VarId(15, 2), Price = 185000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(16, 1), ProductVariantId = VarId(16, 1), Price = 48000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(16, 2), ProductVariantId = VarId(16, 2), Price = 195000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(17, 1), ProductVariantId = VarId(17, 1), Price = 25000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(17, 2), ProductVariantId = VarId(17, 2), Price = 95000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(18, 1), ProductVariantId = VarId(18, 1), Price = 68000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(18, 2), ProductVariantId = VarId(18, 2), Price = 145000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(19, 1), ProductVariantId = VarId(19, 1), Price = 30000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(19, 2), ProductVariantId = VarId(19, 2), Price = 125000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(20, 1), ProductVariantId = VarId(20, 1), Price = 65000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(20, 2), ProductVariantId = VarId(20, 2), Price = 115000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(21, 1), ProductVariantId = VarId(21, 1), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(21, 2), ProductVariantId = VarId(21, 2), Price = 160000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(22, 1), ProductVariantId = VarId(22, 1), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(22, 2), ProductVariantId = VarId(22, 2), Price = 82000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(23, 1), ProductVariantId = VarId(23, 1), Price = 85000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(23, 2), ProductVariantId = VarId(23, 2), Price = 155000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(24, 1), ProductVariantId = VarId(24, 1), Price = 70000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(24, 2), ProductVariantId = VarId(24, 2), Price = 240000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(25, 1), ProductVariantId = VarId(25, 1), Price = 32000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(25, 2), ProductVariantId = VarId(25, 2), Price = 115000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(26, 1), ProductVariantId = VarId(26, 1), Price = 42000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(26, 2), ProductVariantId = VarId(26, 2), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(27, 1), ProductVariantId = VarId(27, 1), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(27, 2), ProductVariantId = VarId(27, 2), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(28, 1), ProductVariantId = VarId(28, 1), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(28, 2), ProductVariantId = VarId(28, 2), Price = 110000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(29, 1), ProductVariantId = VarId(29, 1), Price = 35000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(29, 2), ProductVariantId = VarId(29, 2), Price = 79000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(30, 1), ProductVariantId = VarId(30, 1), Price = 65000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(30, 2), ProductVariantId = VarId(30, 2), Price = 120000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(31, 1), ProductVariantId = VarId(31, 1), Price = 135000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(31, 2), ProductVariantId = VarId(31, 2), Price = 210000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(32, 1), ProductVariantId = VarId(32, 1), Price = 145000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(32, 2), ProductVariantId = VarId(32, 2), Price = 165000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(33, 1), ProductVariantId = VarId(33, 1), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(33, 2), ProductVariantId = VarId(33, 2), Price = 80000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(34, 1), ProductVariantId = VarId(34, 1), Price = 55000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(34, 2), ProductVariantId = VarId(34, 2), Price = 100000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(35, 1), ProductVariantId = VarId(35, 1), Price = 285000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(35, 2), ProductVariantId = VarId(35, 2), Price = 520000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(36, 1), ProductVariantId = VarId(36, 1), Price = 245000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(37, 1), ProductVariantId = VarId(37, 1), Price = 185000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(37, 2), ProductVariantId = VarId(37, 2), Price = 320000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(38, 1), ProductVariantId = VarId(38, 1), Price = 48000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(38, 2), ProductVariantId = VarId(38, 2), Price = 190000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(39, 1), ProductVariantId = VarId(39, 1), Price = 38000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(39, 2), ProductVariantId = VarId(39, 2), Price = 135000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(40, 1), ProductVariantId = VarId(40, 1), Price = 28000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(40, 2), ProductVariantId = VarId(40, 2), Price = 85000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(41, 1), ProductVariantId = VarId(41, 1), Price = 65000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(41, 2), ProductVariantId = VarId(41, 2), Price = 340000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(42, 1), ProductVariantId = VarId(42, 1), Price = 45000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(42, 2), ProductVariantId = VarId(42, 2), Price = 150000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(43, 1), ProductVariantId = VarId(43, 1), Price = 55000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(43, 2), ProductVariantId = VarId(43, 2), Price = 195000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(44, 1), ProductVariantId = VarId(44, 1), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(44, 2), ProductVariantId = VarId(44, 2), Price = 260000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(45, 1), ProductVariantId = VarId(45, 1), Price = 115000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(45, 2), ProductVariantId = VarId(45, 2), Price = 165000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(46, 1), ProductVariantId = VarId(46, 1), Price = 42000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(46, 2), ProductVariantId = VarId(46, 2), Price = 75000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(47, 1), ProductVariantId = VarId(47, 1), Price = 68000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(47, 2), ProductVariantId = VarId(47, 2), Price = 68000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(48, 1), ProductVariantId = VarId(48, 1), Price = 48000m, StartDate = seedDate, EndDate = null },
                new ProductPriceHistory { Id = PriceId(48, 2), ProductVariantId = VarId(48, 2), Price = 190000m, StartDate = seedDate, EndDate = null }
            );

            // --- 3.7. SEED VOUCHERS (MÃ GIẢM GIÁ) ---
            modelBuilder.Entity<Voucher>().HasData(
                new Voucher
                {
                    Id = UuidV7.CreateDeterministic("Voucher_GARDEN10K"),
                    Code = "VUONXANH10",
                    DiscountType = "Percent",
                    DiscountValue = 10,
                    MinOrderValue = 100000m,
                    MaxDiscountValue = 50000m,
                    StartDate = seedDate,
                    EndDate = seedDate.AddYears(5),
                    IsExpired = false
                },
                new Voucher
                {
                    Id = UuidV7.CreateDeterministic("Voucher_FREESHIP50K"),
                    Code = "FREESHIP50K",
                    DiscountType = "FixedAmount",
                    DiscountValue = 50000m,
                    MinOrderValue = 300000m,
                    MaxDiscountValue = 50000m,
                    StartDate = seedDate,
                    EndDate = seedDate.AddYears(5),
                    IsExpired = false
                },
                new Voucher
                {
                    Id = UuidV7.CreateDeterministic("Voucher_GARDEN20"),
                    Code = "GARDEN20",
                    DiscountType = "Percent",
                    DiscountValue = 20,
                    MinOrderValue = 200000m,
                    MaxDiscountValue = 100000m,
                    StartDate = seedDate,
                    EndDate = seedDate.AddYears(5),
                    IsExpired = false
                }
            );

            // --- 3.8. SEED PRODUCT IMAGES (MỖI SẢN PHẨM 4 ẢNH) ---
            var productImagesSeed = new (int ProdNum, string Url0, string Url1, string Url2, string Url3)[]
            {
                (1, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743276/product21_lbvkyq.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749751/product21_2_ygsxm4.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749758/product21_3_iu6tyj.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749755/product21_4_gsnj7g.jpg"), // Hạt giống Cà chua bi
                (2, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742570/product12_z2u9ii.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748026/product12_2_p2yoxj.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748032/product12_3_p5y32i.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748066/product12_4_goyt89.webp"), // Hạt giống Xà lách lolo
                (3, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744290/product42_ncvcwo.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753278/product42_2_eltlze.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753304/product42_3_udzaus.png", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753332/product42_4_x3nhbj.jpg"), // Hạt giống Dưa lưới
                (4, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744083/product35_yjzpt7.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752226/product35_2_qqphi4.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752230/product35_3_eyuo4h.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752236/product35_4_wd660v.jpg"), // Đất sạch Namix
                (5, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744343/product44_uqremz.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753612/product44_2_pidp99.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753623/product44_3_nuqukh.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753570/product44_4_eksc1k.jpg"), // Mụn dừa đã xử lý Chát
                (6, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743321/product22_csxifa.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749887/product22_2_xdp3om.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749896/product22_3_ztsbjo.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749891/product22_4_bwmr2b.jpg"), // Đất Akadama Nhật Bản
                (7, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742856/product15_knxs35.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748457/product15_2_dp0eic.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748461/product15_3_ci0gzh.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748464/product15_4_xtfcog.jpg"), // Phân trùn quế
                (8, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743561/product25_o02aro.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750533/product25_2_ryh26q.png", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750540/product25_3_xhttyy.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750547/product25_4_ly7t8x.jpg"), // Dịch chuối Humic
                (9, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743495/product24_pxo14q.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750320/product24_2_l6gw4b.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750322/product24_3_nafitg.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750315/product24_4_dygqzg.jpg"), // Chậu nhựa thông minh
                (10, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744305/product43_kklj3c.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753442/product43_2_i5rcfw.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753457/product43_3_aqjaxr.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753473/product43_4_pudxqp.jpg"), // Bình xịt phun sương 2L
                (11, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744156/product37_lacetb.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752625/product37_2_pjvazv.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752635/product37_3_fzbxfm.png", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752629/product37_4_poeikz.jpg"), // Hạt giống Cải ngọt F1
                (12, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743945/product31_ixzaso.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751592/product31_2_lkbtxc.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751605/product31_3_x8otwg.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751631/product31_4_iztbpx.jpg"), // Hạt giống Rau muống lá tre
                (13, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744004/product32_rm0pfd.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751798/product32_2_sdrcvs.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751753/product32_3_cgbtca.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751741/product32_4_cbigr5.jpg"), // Hạt giống Dưa leo baby F1
                (14, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742244/product8_lgbgct.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747385/product8_2_iqbisq.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747391/product8_3_sekahx.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747394/product8_4_jra4ah.jpg"), // Hạt giống Ớt hiểm siêu cay F1
                (15, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742444/product10_flfcuq.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747704/product10_2_hgmf54.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747706/product10_3_m1g2nv.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747709/product10_4_da0cn1.webp"), // Hạt giống Hương thảo Rosemary
                (16, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742492/product11_jrkmuv.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747850/product11_2_oaax3o.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747853/product11_3_khnbsg.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747856/product11_4_uzy6rs.jpg"), // Hạt giống Bạc hà Peppermint
                (17, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744201/product39_iwfevs.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752910/product39_2_m82a98.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752904/product39_3_ldgyut.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752931/product39_4_iizm3v.jpg"), // Hạt giống Hoa hướng dương lùn
                (18, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794741810/product5_zeraax.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746569/product5_2_z9m4ed.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746641/product5_3_l22ili.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746638/product5_4_ocuyj8.jpg"), // Đá trân châu Perlite siêu nhẹ
                (19, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794741352/product1_jkogst.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794745979/product1_2_uyrl5v.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794745981/product1_3_wfeazi.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794745983/product1_4_p8f5vy.png"), // Đá Pumice bọt núi lửa Thổ Nhĩ Kỳ
                (20, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794745157/product48_xd4exs.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794754294/product48_2_pkzbdu.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794754313/product48_3_qaiivx.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794754288/product48_4_ucf7yp.jpg"), // Vỏ thông Eco Bark khử trùng
                (21, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743840/product29_gjscb2.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751232/product29_2_nfjuxe.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751281/product29_3_qlq2yw.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751297/product29_4_azelp8.jpg"), // Trấu hun nguyên cánh vô trùng
                (22, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743618/product26_ph7js6.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750671/product26_2_xjiuqi.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750673/product26_3_gihiy1.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750678/product26_4_gy2wv1.jpg"), // Đất sạch hữu cơ vi sinh MultiSoil
                (23, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742662/product13_hylu53.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748179/product13_2_mmnpjj.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748180/product13_3_mrx9ih.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748183/product13_4_tg8ds4.jpg"), // Dầu Neem nguyên chất ép lạnh Neem Oil
                (24, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743070/product18_e509v2.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749194/product18_2_r9fhta.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749210/product18_3_ltkv7x.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749199/product18_4_xuacka.jpg"), // Chế phẩm Trichoderma kháng nấm rễ
                (25, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744072/product34_dzisq2.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752105/product34_2_nr0pzl.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752100/product34_3_hfecr0.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752131/product34_4_oypwtk.jpg"), // Phân tan chậm Osmocote Hà Lan 14-14-14
                (26, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794741711/product4_ktlccn.png", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746448/product4_2_gt3ihm.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746452/product4_3_whht5f.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746465/product4_4_ds0oyo.jpg"), // Đạm cá hữu cơ đậm đặc Fish Emulsion
                (27, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744206/product40_vbmqvx.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753050/product40_2_qwy5kh.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753056/product40_3_dakiuz.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753034/product40_4_mwwvcp.jpg"), // Phân bò vi sinh đã qua xử lý hoai mục
                (28, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742961/product16_ztb1hv.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748650/product16_2_lltqpx.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748653/product16_3_awtebt.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748647/product16_4_wij5oe.jpg"), // Phân bón NPK vi sinh 20-20-20 TE hòa tan
                (29, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743005/product17_o4yv1c.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748888/product17_2_vz9haz.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748896/product17_3_ttrgqk.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748908/product17_4_hrkqea.jpg"), // Chậu đất nung Terracotta phong cách Vintage
                (30, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744275/product41_pno353.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753170/product41_2_yecaxj.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753178/product41_3_zafswa.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753204/product41_4_crmauy.jpg"), // Bộ 3 dụng cụ làm vườn mini Inox cán gỗ
                (31, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742376/product9_bsoele.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747560/product9_2_g7kotw.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747564/product9_3_a4dnhf.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747567/product9_4_iairzp.jpg"), // Kéo cắt tỉa cành cây thép Nhật SK5
                (32, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794741602/product3_urn3ml.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746315/product3_2_w1mezp.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746318/product3_3_xzs1bf.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746319/product3_4_m0v5u7.jpg"), // Bình tưới cây vòi sen inox cán dài 1.5L
                (33, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744008/product33_wzeqkp.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751917/product33_2_inkui3.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751967/product33_3_crfrcv.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751926/product33_4_bl26bb.jpg"), // Khay ươm hạt giống 50 lỗ nhựa dẻo
                (34, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742820/product14_lniiuc.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748353/product14_2_ftyca9.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748349/product14_3_ndwi8g.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794748350/product14_4_nmwkvz.avif"), // Trụ xơ dừa leo giàn Monstera 80cm
                (35, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743755/product28_ohil7g.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751133/product28_2_f7lvlx.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751137/product28_3_b9ffvs.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751153/product28_4_aw4801.jpg"), // Combo Vườn Rau Ban Công Thông Minh
                (36, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794742048/product7_uje8aq.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747065/product7_2_wbwuv7.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747068/product7_3_bmdsm0.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794747072/product7_4_kg2qkv.jpg"), // Combo Chăm Sóc Hoa Hồng & Cây Cảnh Toàn Diện
                (37, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743665/product27_a919wa.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750858/product27_2_crfnbe.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750968/product27_3_bl3he7.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750894/product27_4_myxx74.jpg"), // Combo Sen Đá & Kiểng Lá Để Bàn
                (38, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744349/product45_t8ds1l.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753713/product45_2_hpwxv0.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753709/product45_3_xu2giz.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753781/product45_4_e1opgr.jpg"), // Hạt giống Dâu tây đỏ F1 Nhật Bản
                (39, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743888/product30_mntqk1.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751428/product30_2_ibcshh.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751432/product30_3_jcpn1r.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794751458/product30_4_qd7cyf.jpg"), // Hạt giống Cải kale xoăn Khủng Long Tuscan
                (40, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794741937/product6_bmvpwu.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746781/product6_2_ny9ede.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746854/product6_3_sk0ux2.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746807/product6_4_epocyn.jpg"), // Hạt giống Đậu bắp đỏ F1 siêu năng suất
                (41, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744142/product36_sqejqh.png", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752488/product36_2_zahmsk.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752492/product36_3_xenyms.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752470/product36_4_sflyex.jpg"), // Dớn trắng Chi-lê Sphagnum Moss cao cấp
                (42, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794741426/product2_fblmib.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746126/product2_2_ixlt2b.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746128/product2_3_edagiv.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794746131/product2_4_syqchd.png"), // Đá khoáng Vermiculite ươm mầm giữ ẩm
                (43, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794744170/product38_qyb6co.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752776/product38_2_i2wcfw.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752788/product38_3_gve5lz.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794752804/product38_4_qyna8o.jpg"), // Phân dơi hữu cơ sấy khô nguyên chất
                (44, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743427/product23_iiuyh9.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750181/product23_2_c2g2jm.webp", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750059/product23_3_nnodjr.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794750063/product23_4_lxwuy6.jpg"), // Chế phẩm Nano Bạc đồng trị nấm khuẩn sinh học
                (45, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743201/product20_q2k0kb.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749608/product20_2_ljvuko.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749605/product20_3_f01ete.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749601/product20_4_xejvdi.jpg"), // Đồng hồ đo độ ẩm & pH đất 3 trong 1
                (46, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794745116/product47_n3lbzf.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794754141/product47_2_jllrlq.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794754191/product47_3_lqdube.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794754208/product47_4_uqifhh.png"), // Bộ kẹp dây leo & Dây thít làm vườn 100 cái
                (47, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794743131/product19_lari1z.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749424/product19_2_sqxbkh.png", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749426/product19_3_ie0uxb.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794749429/product19_4_lrreql.jpg"), // Chậu treo ban công bán nguyệt gắn lan can
                (48, "https://res.cloudinary.com/diydtrqcf/image/upload/v1794745100/product46_pl1bee.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753897/product46_2_lv2yco.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753919/product46_3_jzud4m.jpg", "https://res.cloudinary.com/diydtrqcf/image/upload/v1794753984/product46_4_xmzltg.jpg") // Combo Tự Tay Trồng Dâu Tây Ban Công
            };

            modelBuilder.Entity<ProductImage>().HasData(
                productImagesSeed.SelectMany(x => new[]
                {
                    new ProductImage { Id = ImgId(x.ProdNum, 0), ProductId = ProdId(x.ProdNum), ImageUrl = x.Url0, SortOrder = 0, IsMain = true, CreatedAt = seedDate },
                    new ProductImage { Id = ImgId(x.ProdNum, 1), ProductId = ProdId(x.ProdNum), ImageUrl = x.Url1, SortOrder = 1, IsMain = false, CreatedAt = seedDate },
                    new ProductImage { Id = ImgId(x.ProdNum, 2), ProductId = ProdId(x.ProdNum), ImageUrl = x.Url2, SortOrder = 2, IsMain = false, CreatedAt = seedDate },
                    new ProductImage { Id = ImgId(x.ProdNum, 3), ProductId = ProdId(x.ProdNum), ImageUrl = x.Url3, SortOrder = 3, IsMain = false, CreatedAt = seedDate }
                }).ToArray()
            );
        }
    }
}
