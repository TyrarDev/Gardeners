using Microsoft.EntityFrameworkCore;
using GardenersCleanArchitecture.Domain.Entities;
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

            // CÁCH 1: Add thủ công từng cấu hình (nếu muốn)
            // modelBuilder.ApplyConfiguration(new Configurations.ProductPriceHistoryConfiguration());
            // modelBuilder.ApplyConfiguration(new Configurations.OrderDetailConfiguration());

            // CÁCH 2: Quét tự động toàn bộ file cấu hình trong Assembly (KHUYÊN DÙNG)
            modelBuilder.ApplyConfigurationsFromAssembly(typeof(AppDbContext).Assembly);

            // ==========================================
            // 2. CẤU HÌNH CƠ SỞ DỮ LIỆU & PGVECTOR
            // ==========================================

            // Kích hoạt pgvector cho PostgreSQL
            modelBuilder.HasPostgresExtension("vector");

            // Cấu hình kiểu Vector(1536) cho các cột Embedding (nếu dùng OpenAI ada-002 / text-embedding-3-small)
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
                      .OnDelete(DeleteBehavior.SetNull); // Xóa Role thì User về Null thay vì bị xóa theo
            });

            // ==========================================
            // 3. SEEDING DỮ LIỆU MẪU (INITIAL DATA)
            // ==========================================
            SeedData(modelBuilder);
        }

        private void SeedData(ModelBuilder modelBuilder)
        {
            // Khai báo thời gian tĩnh để EF Core không bị lỗi PendingModelChanges
            var seedDate = new DateTime(2024, 1, 1, 0, 0, 0, DateTimeKind.Utc);

            var roleAdminId = Guid.Parse("11111111-0000-0000-0000-000000000001");
            var roleCustomerId = Guid.Parse("11111111-0000-0000-0000-000000000002");

            var catHatGiongId = Guid.Parse("22222222-0000-0000-0000-000000000001");
            var catDatSachId = Guid.Parse("22222222-0000-0000-0000-000000000002");
            var catPhanBonId = Guid.Parse("22222222-0000-0000-0000-000000000003");
            var catDungCuId = Guid.Parse("22222222-0000-0000-0000-000000000004");

            // --- 3.1. SEED ROLES ---
            modelBuilder.Entity<Role>().HasData(
                new Role { Id = roleAdminId, RoleName = "Admin" },
                new Role { Id = roleCustomerId, RoleName = "Customer" }
            );

            // --- 3.2. SEED USERS ---
            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = Guid.Parse("33333333-0000-0000-0000-000000000001"),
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
                    Id = Guid.Parse("33333333-0000-0000-0000-000000000002"),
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
                    Id = Guid.Parse("33333333-0000-0000-0000-000000000003"),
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
                    Id = Guid.Parse("33333333-0000-0000-0000-000000000004"),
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

            // --- 3.3. SEED CATEGORIES ---
            modelBuilder.Entity<Category>().HasData(
                new Category { Id = catHatGiongId, Name = "Hạt giống", ParentId = null },
                new Category { Id = catDatSachId, Name = "Đất trồng & Giá thể", ParentId = null },
                new Category { Id = catPhanBonId, Name = "Phân bón & Thuốc", ParentId = null },
                new Category { Id = catDungCuId, Name = "Chậu & Dụng cụ", ParentId = null }
            );

            // --- 3.4. SEED PRODUCTS ---
            modelBuilder.Entity<Product>().HasData(
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000001"), CategoryId = catHatGiongId, Name = "Hạt giống Cà chua bi", Description = "Hạt giống cà chua bi F1 sinh trưởng mạnh", UsageInstruction = "Ngâm hạt trong nước ấm 2 sôi 3 lạnh khoảng 4 tiếng, sau đó ủ khăn ẩm.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000002"), CategoryId = catHatGiongId, Name = "Hạt giống Xà lách lolo", Description = "Xà lách thủy canh hoặc thổ canh", UsageInstruction = "Gieo trực tiếp lên giá thể ẩm, không cần ngâm ủ.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000003"), CategoryId = catHatGiongId, Name = "Hạt giống Dưa lưới", Description = "Dưa lưới ruột cam Nhật Bản", UsageInstruction = "Gieo hạt vào bầu ươm, giữ ẩm liên tục trong 3 ngày.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000004"), CategoryId = catDatSachId, Name = "Đất sạch Namix", Description = "Đất chuyên trồng rau ăn lá", UsageInstruction = "Đổ trực tiếp vào chậu và gieo hạt, không cần trộn thêm phân.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000005"), CategoryId = catDatSachId, Name = "Mụn dừa đã xử lý Chát", Description = "Mụn dừa ép bánh chuyên dùng ươm hạt", UsageInstruction = "Ngâm 1 bánh mụn dừa với 5 lít nước sạch trong 15 phút.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000006"), CategoryId = catDatSachId, Name = "Đất Akadama Nhật Bản", Description = "Đất chuyên trồng sen đá, bonsai", UsageInstruction = "Trộn chung với đá Perlite theo tỷ lệ 7:3 để tăng độ thoát nước.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000007"), CategoryId = catPhanBonId, Name = "Phân trùn quế", Description = "Phân hữu cơ vi sinh trùn quế 100%", UsageInstruction = "Bón lót 1 lớp mỏng 2cm dưới đáy chậu hoặc bón thúc 2 tuần/lần.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000008"), CategoryId = catPhanBonId, Name = "Dịch chuối Humic", Description = "Kích rễ, dưỡng hoa cho hoa hồng, lan", UsageInstruction = "Pha 10ml dịch chuối với 1 lít nước, tưới gốc định kỳ 7 ngày 1 lần.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000009"), CategoryId = catDungCuId, Name = "Chậu nhựa thông minh", Description = "Chậu nhựa có màng lưới lót đáy chống ngập", UsageInstruction = "Lắp lưới nhựa cách đáy 2cm trước khi đổ đất vào trồng.", IsCombo = false },
                new Product { Id = Guid.Parse("44444444-0000-0000-0000-000000000010"), CategoryId = catDungCuId, Name = "Bình xịt phun sương 2L", Description = "Bình nhựa tưới cây có bơm áp lực tay", UsageInstruction = "Bơm nén khí 10-15 lần trước khi bóp cò tưới, xả khí sau khi dùng.", IsCombo = false }
            );
        }
    }
}