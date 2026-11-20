using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace GardenersCleanArchitecture.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class AddFullSeedDataAndCatalog : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.Sql(@"
                DELETE FROM ""ProductPriceHistories"";
                DELETE FROM ""ProductVariants"";
                DELETE FROM ""Products"" WHERE ""Id"" NOT IN (
                    '44444444-0000-0000-0000-000000000001',
                    '44444444-0000-0000-0000-000000000002',
                    '44444444-0000-0000-0000-000000000003',
                    '44444444-0000-0000-0000-000000000004',
                    '44444444-0000-0000-0000-000000000005',
                    '44444444-0000-0000-0000-000000000006',
                    '44444444-0000-0000-0000-000000000007',
                    '44444444-0000-0000-0000-000000000008',
                    '44444444-0000-0000-0000-000000000009',
                    '44444444-0000-0000-0000-000000000010'
                );
                UPDATE ""Products"" SET ""CategoryId"" = '22222222-0000-0000-0000-000000000001';
                DELETE FROM ""Categories"" WHERE ""ParentId"" IS NOT NULL;
                DELETE FROM ""Vouchers"";
            ");

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Name", "ParentCategoryId", "ParentId" },
                values: new object[,]
                {
                    { new Guid("22222222-0000-0000-0001-000000000001"), "Rau ăn lá", null, new Guid("22222222-0000-0000-0000-000000000001") },
                    { new Guid("22222222-0000-0000-0001-000000000002"), "Củ & Quả", null, new Guid("22222222-0000-0000-0000-000000000001") },
                    { new Guid("22222222-0000-0000-0001-000000000003"), "Hoa & Cây kiểng", null, new Guid("22222222-0000-0000-0000-000000000001") },
                    { new Guid("22222222-0000-0000-0001-000000000004"), "Rau gia vị & Thảo mộc", null, new Guid("22222222-0000-0000-0000-000000000001") },
                    { new Guid("22222222-0000-0000-0002-000000000001"), "Đất sạch hữu cơ vi sinh", null, new Guid("22222222-0000-0000-0000-000000000002") },
                    { new Guid("22222222-0000-0000-0002-000000000002"), "Mụn & Xơ dừa xử lý", null, new Guid("22222222-0000-0000-0000-000000000002") },
                    { new Guid("22222222-0000-0000-0002-000000000003"), "Giá thể sen đá & Bonsai", null, new Guid("22222222-0000-0000-0000-000000000002") },
                    { new Guid("22222222-0000-0000-0002-000000000004"), "Đá khoáng Perlite & Pumice", null, new Guid("22222222-0000-0000-0000-000000000002") },
                    { new Guid("22222222-0000-0000-0003-000000000001"), "Phân hữu cơ & Trùn quế", null, new Guid("22222222-0000-0000-0000-000000000003") },
                    { new Guid("22222222-0000-0000-0003-000000000002"), "Phân bón lá & Dịch chuối", null, new Guid("22222222-0000-0000-0000-000000000003") },
                    { new Guid("22222222-0000-0000-0003-000000000003"), "Phân tan chậm thông minh", null, new Guid("22222222-0000-0000-0000-000000000003") },
                    { new Guid("22222222-0000-0000-0003-000000000004"), "Thuốc sinh học & Dầu Neem", null, new Guid("22222222-0000-0000-0000-000000000003") },
                    { new Guid("22222222-0000-0000-0004-000000000001"), "Chậu thông minh & Khay ươm", null, new Guid("22222222-0000-0000-0000-000000000004") },
                    { new Guid("22222222-0000-0000-0004-000000000002"), "Chậu đất nung Terracotta", null, new Guid("22222222-0000-0000-0000-000000000004") },
                    { new Guid("22222222-0000-0000-0004-000000000003"), "Kéo cắt cành & Tỉa nhánh", null, new Guid("22222222-0000-0000-0000-000000000004") },
                    { new Guid("22222222-0000-0000-0004-000000000004"), "Bình tưới & Dụng cụ làm vườn", null, new Guid("22222222-0000-0000-0000-000000000004") }
                });

            migrationBuilder.InsertData(
                table: "ProductVariants",
                columns: new[] { "Id", "OriginalPrice", "Price", "ProductId", "SKU", "Status", "StockQuantity", "VariantName" },
                values: new object[,]
                {
                    { new Guid("55555555-0000-0000-0001-000000000001"), 42000m, 35000m, new Guid("44444444-0000-0000-0000-000000000001"), "HG-CCB-2G", 1, 150, "Gói 2g (~50 hạt)" },
                    { new Guid("55555555-0000-0000-0001-000000000002"), 145000m, 120000m, new Guid("44444444-0000-0000-0000-000000000001"), "HG-CCB-10G", 1, 80, "Gói 10g (~250 hạt)" },
                    { new Guid("55555555-0000-0000-0002-000000000001"), 30000m, 25000m, new Guid("44444444-0000-0000-0000-000000000002"), "HG-XL-5G", 1, 200, "Gói 5g" },
                    { new Guid("55555555-0000-0000-0002-000000000002"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000002"), "HG-XL-20G", 1, 90, "Gói 20g" },
                    { new Guid("55555555-0000-0000-0003-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000003"), "HG-DL-10H", 1, 120, "Gói 10 hạt F1" },
                    { new Guid("55555555-0000-0000-0003-000000000002"), 210000m, 180000m, new Guid("44444444-0000-0000-0000-000000000003"), "HG-DL-50H", 1, 50, "Gói 50 hạt F1" },
                    { new Guid("55555555-0000-0000-0011-000000000001"), 85000m, 75000m, new Guid("44444444-0000-0000-0000-000000000004"), "DS-NMX-20L", 1, 100, "Bao 20dm³ (~10kg)" },
                    { new Guid("55555555-0000-0000-0011-000000000002"), 190000m, 165000m, new Guid("44444444-0000-0000-0000-000000000004"), "DS-NMX-50L", 1, 60, "Bao 50dm³ (~25kg)" },
                    { new Guid("55555555-0000-0000-0012-000000000001"), 30000m, 25000m, new Guid("44444444-0000-0000-0000-000000000005"), "GT-MD-500G", 1, 300, "Bánh nén 500g (nở 5L)" },
                    { new Guid("55555555-0000-0000-0012-000000000002"), 260000m, 220000m, new Guid("44444444-0000-0000-0000-000000000005"), "GT-MD-10B", 1, 40, "Thùng 10 bánh nén" },
                    { new Guid("55555555-0000-0000-0013-000000000001"), 65000m, 55000m, new Guid("44444444-0000-0000-0000-000000000006"), "GT-AKA-2L", 1, 110, "Túi 2L hạt trung" },
                    { new Guid("55555555-0000-0000-0013-000000000002"), 340000m, 290000m, new Guid("44444444-0000-0000-0000-000000000006"), "GT-AKA-14L", 1, 35, "Bao 14L nhập khẩu" },
                    { new Guid("55555555-0000-0000-0019-000000000001"), 36000m, 30000m, new Guid("44444444-0000-0000-0000-000000000007"), "PB-TQ-2KG", 1, 250, "Túi 2kg vi sinh" },
                    { new Guid("55555555-0000-0000-0019-000000000002"), 150000m, 125000m, new Guid("44444444-0000-0000-0000-000000000007"), "PB-TQ-10KG", 1, 85, "Bao 10kg nguyên chất" },
                    { new Guid("55555555-0000-0000-0020-000000000001"), 78000m, 65000m, new Guid("44444444-0000-0000-0000-000000000008"), "PB-DC-500ML", 1, 140, "Chai 500ml" },
                    { new Guid("55555555-0000-0000-0020-000000000002"), 140000m, 115000m, new Guid("44444444-0000-0000-0000-000000000008"), "PB-DC-1000ML", 1, 70, "Chai 1000ml" },
                    { new Guid("55555555-0000-0000-0027-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000009"), "DC-CN-M", 1, 180, "Size 48x20x16cm" },
                    { new Guid("55555555-0000-0000-0027-000000000002"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000009"), "DC-CN-L", 1, 120, "Size 65x25x20cm" },
                    { new Guid("55555555-0000-0000-0028-000000000001"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000010"), "DC-BX-2L", 1, 95, "Bình 2L áp suất" },
                    { new Guid("55555555-0000-0000-0028-000000000002"), 130000m, 110000m, new Guid("44444444-0000-0000-0000-000000000010"), "DC-BX-3L", 1, 45, "Bình 3L áp suất cao" }
                });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000001"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Hạt giống cà chua bi F1 giống ngọt, sai quả, quả đỏ mọng giòn tan, kháng bệnh héo xanh vi khuẩn cực tốt.", "Ngâm hạt trong nước ấm 2 sôi 3 lạnh khoảng 4 tiếng, ủ khăn ẩm 24h trước khi gieo vào khay ươm." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000002"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Xà lách xoăn Lollo xanh & tím nhập khẩu, lá giòn ngọt không đắng, thích hợp trồng thủy canh hoặc thổ canh ban công.", "Gieo trực tiếp lên giá thể ẩm, che râm 2 ngày đầu, sau đó mang ra nơi có nắng nhẹ buổi sáng." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000003"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dưa lưới ruột cam giống F1 Nhật Bản, vân lưới dày đẹp, độ ngọt Brix > 14%, hương thơm ngào ngạt.", "Gieo hạt vào bầu ươm viên nén, tưới ẩm vừa đủ, bấm ngọn giữ nhánh chính khi cây leo giàn đạt 1m." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000004"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0002-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất sạch hữu cơ chuyên trồng rau ăn lá phối trộn mụn dừa, trùn quế, vỏ trấu hun và vi sinh vật đối kháng Trichoderma.", "Đổ trực tiếp vào khay chậu và gieo hạt, không cần pha trộn thêm bất kỳ loại phân lót nào." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000005"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0002-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Mụn dừa ép bánh tiện lợi được rửa sạch chất Tannin và Lignin gây chát, EC < 0.5mS/cm, xốp mềm giữ ẩm tối ưu.", "Ngâm 1 bánh mụn dừa với 4-5 lít nước sạch trong 10-15 phút, bánh sẽ nở bung gấp 5-6 lần." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000006"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0002-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất sét nung tự nhiên vùng núi lửa Nhật Bản, cấu trúc hạt xốp cứng giữ ẩm và dưỡng chất nhưng không hề ngập úng.", "Dùng nguyên chất hoặc trộn với đá Pumice tỉ lệ 6:4 để trồng sen đá, xương rồng, bonsai rễ trần." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000007"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân trùn quế nguyên chất 100% giàu Acid Humic, Fulvic và hệ vi sinh vật đối kháng, an toàn tuyệt đối cho rau sạch.", "Rải một lớp mỏng 1-2cm lên mặt chậu định kỳ 2 tuần/lần hoặc trộn 20% khi thay đất mới." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000008"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0003-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dịch chuối ủ men vi sinh hữu cơ cô đặc bổ sung Kali hữu cơ, Kích rễ bật mầm chồi, hoa nở to thắm màu lâu tàn.", "Pha 10-15ml dịch chuối với 1 lít nước sạch, tưới gốc hoặc phun lá vào sáng sớm định kỳ mỗi tuần." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000009"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu nhựa PP nguyên sinh cao cấp có vỉ thoát nước trữ nước chống úng rễ, chống tràn nước ra sàn ban công chung cư.", "Lắp lưới nhựa cách đáy chậu trước khi đổ đất, nút xả đáy có thể tháo linh hoạt khi mùa mưa nhiều." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000010"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0004-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bình tưới cây có bơm nén khí áp lực tay, đầu vòi đồng điều chỉnh tia phun sương mịn hoặc tia nước xa 5 mét.", "Bơm piston 10-15 lần để nén áp lực, khóa cò tự động rảnh tay khi phun tưới diện tích rộng." });

            migrationBuilder.InsertData(
                table: "Vouchers",
                columns: new[] { "Id", "Code", "DiscountType", "DiscountValue", "EndDate", "IsExpired", "MaxDiscountValue", "MinOrderValue", "StartDate" },
                values: new object[,]
                {
                    { new Guid("77777777-0000-0000-0000-000000000001"), "VUONXANH10", "Percent", 10m, new DateTime(2029, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, 50000m, 100000m, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("77777777-0000-0000-0000-000000000002"), "FREESHIP50K", "FixedAmount", 50000m, new DateTime(2029, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, 50000m, 300000m, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("77777777-0000-0000-0000-000000000003"), "GARDEN20", "Percent", 20m, new DateTime(2029, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, 100000m, 200000m, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "ProductPriceHistories",
                columns: new[] { "Id", "EndDate", "Price", "ProductVariantId", "StartDate" },
                values: new object[,]
                {
                    { new Guid("66666666-0000-0000-0001-000000000001"), null, 35000m, new Guid("55555555-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0001-000000000002"), null, 120000m, new Guid("55555555-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0002-000000000001"), null, 25000m, new Guid("55555555-0000-0000-0002-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0002-000000000002"), null, 75000m, new Guid("55555555-0000-0000-0002-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0003-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0003-000000000002"), null, 180000m, new Guid("55555555-0000-0000-0003-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0011-000000000001"), null, 75000m, new Guid("55555555-0000-0000-0011-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0011-000000000002"), null, 165000m, new Guid("55555555-0000-0000-0011-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0012-000000000001"), null, 25000m, new Guid("55555555-0000-0000-0012-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0012-000000000002"), null, 220000m, new Guid("55555555-0000-0000-0012-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0013-000000000001"), null, 55000m, new Guid("55555555-0000-0000-0013-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0013-000000000002"), null, 290000m, new Guid("55555555-0000-0000-0013-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0019-000000000001"), null, 30000m, new Guid("55555555-0000-0000-0019-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0019-000000000002"), null, 125000m, new Guid("55555555-0000-0000-0019-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0020-000000000001"), null, 65000m, new Guid("55555555-0000-0000-0020-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0020-000000000002"), null, 115000m, new Guid("55555555-0000-0000-0020-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0027-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0027-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0027-000000000002"), null, 75000m, new Guid("55555555-0000-0000-0027-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0028-000000000001"), null, 75000m, new Guid("55555555-0000-0000-0028-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0028-000000000002"), null, 110000m, new Guid("55555555-0000-0000-0028-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "CreatedProduct", "Description", "Embedding", "IsActive", "IsCombo", "Name", "UsageInstruction" },
                values: new object[,]
                {
                    { new Guid("44444444-0000-0000-0000-000000000011"), new Guid("22222222-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Cải ngọt bẹ xanh dày cọng, sinh trưởng siêu nhanh 25-30 ngày thu hoạch, vị ngọt thanh không xơ.", null, true, false, "Hạt giống Cải ngọt F1", "Gieo sạ thưa trên bề mặt đất sạch Namix, tưới nước 2 lần/ngày sáng sớm và chiều mát." },
                    { new Guid("44444444-0000-0000-0000-000000000012"), new Guid("22222222-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Rau muống cọng nhỏ lá tre truyền thống, giòn ngon đặc biệt khi xào tỏi hoặc nấu canh, tái sinh cắt ăn 4-5 lứa.", null, true, false, "Hạt giống Rau muống lá tre", "Ngâm hạt 3-6 giờ trong nước ấm, gieo thành từng rãnh cách nhau 10cm, bón lót phân trùn quế." },
                    { new Guid("44444444-0000-0000-0000-000000000013"), new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dưa chuột bao tử giòn ngọt, tự thụ phấn không cần côn trùng, cho quả chùm từ nách lá, cực kỳ năng suất.", null, true, false, "Hạt giống Dưa leo baby F1", "Làm giàn leo chữ A hoặc lưới đan, tưới đủ ẩm mỗi ngày, bón thúc phân hữu cơ khi cây bắt đầu ra hoa." },
                    { new Guid("44444444-0000-0000-0000-000000000014"), new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Ớt chỉ thiên quả chỉ thiên sai trĩu cành, vị cay nồng đặc trưng, kháng bệnh thán thư và xoăn ngọn lá.", null, true, false, "Hạt giống Ớt hiểm siêu cay F1", "Ủ hạt nứt nanh rồi gieo vào chậu, đặt nơi đón nhiều ánh nắng trực tiếp từ 6-8 tiếng/ngày." },
                    { new Guid("44444444-0000-0000-0000-000000000015"), new Guid("22222222-0000-0000-0001-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Thảo mộc hương thảo Tây Ban Nha, hương thơm tinh dầu quyến rũ đuổi muỗi, dùng ướp bò bít tết thượng hạng.", null, true, false, "Hạt giống Hương thảo Rosemary", "Dùng giá thể thoát nước nhanh (Akadama + Perlite), chỉ tưới khi đất khô hẳn, tránh úng rễ." },
                    { new Guid("44444444-0000-0000-0000-000000000016"), new Guid("22222222-0000-0000-0001-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bạc hà Âu cay thơm the mát, pha trà thảo mộc, sinh tố detox giải nhiệt mùa hè, lan nhánh bò cực khỏe.", null, true, false, "Hạt giống Bạc hà Peppermint", "Gieo trên đất ẩm tơi xốp, ngắt ngọn tỉa cành thường xuyên để kích thích cây đâm chồi nhánh mới." },
                    { new Guid("44444444-0000-0000-0000-000000000017"), new Guid("22222222-0000-0000-0001-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Hướng dương lùn trồng chậu để bàn cao 35-45cm, bông to màu vàng rực rỡ, nở bền đẹp đón Tết và trang trí nhà.", null, true, false, "Hạt giống Hoa hướng dương lùn", "Mỗi chậu trồng 1-2 cây, bón bổ sung phân NPK tan chậm khi cây bắt đầu hình thành nụ hoa chính." },
                    { new Guid("44444444-0000-0000-0000-000000000018"), new Guid("22222222-0000-0000-0002-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đá khoáng trương nở nhiệt độ cao, hạt xốp trắng vô trùng, giúp đất thông thoáng khí gấp 3 lần, rễ cây đâm tủa cực mạnh.", null, true, false, "Đá trân châu Perlite siêu nhẹ", "Trộn tỉ lệ 20% - 30% vào đất sạch hoặc mụn xơ dừa trước khi gieo trồng kiểng lá, hoa hồng." },
                    { new Guid("44444444-0000-0000-0000-000000000019"), new Guid("22222222-0000-0000-0002-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đá bọt núi lửa tự nhiên giàu khoáng chất vi lượng, hạt cứng không rã mục, tạo độ tơi xốp vĩnh cửu cho chậu kiểng.", null, true, false, "Đá Pumice bọt núi lửa Thổ Nhĩ Kỳ", "Lót đáy chậu 2cm để thoát nước chống thối rễ, hoặc trộn vào giá thể sen đá tỉ lệ 30%." },
                    { new Guid("44444444-0000-0000-0000-000000000020"), new Guid("22222222-0000-0000-0002-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Vỏ thông tự nhiên đã qua sấy nhiệt độ cao diệt trừ nấm mốc sâu bọ, chứa resin tự nhiên giúp kháng khuẩn rễ lan.", null, true, false, "Vỏ thông Eco Bark khử trùng", "Ngâm nước 30 phút trước khi vào chậu hoa lan hoặc rải mặt chậu Monstera giữ ẩm thẩm mỹ." },
                    { new Guid("44444444-0000-0000-0000-000000000021"), new Guid("22222222-0000-0000-0002-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trấu được đốt yếm khí thành than sinh học biochar, giàu Kali hữu cơ, giúp đất xốp tơi và giữ phân bón không trôi.", null, true, false, "Trấu hun nguyên cánh vô trùng", "Trộn 10-15% vào đất trồng rau, hoa kiểng hoặc rải một lớp mỏng xua đuổi ốc sên cắn lá." },
                    { new Guid("44444444-0000-0000-0000-000000000022"), new Guid("22222222-0000-0000-0002-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất thịt phù sa phối trộn phân bò hoai mục và khoáng vi lượng, đầm rễ, thích hợp trồng hoa hồng, cây ăn trái chậu to.", null, true, false, "Đất sạch hữu cơ vi sinh MultiSoil", "Bón lót đáy chậu một lớp phân trùn quế rồi cho đất vào trồng cây, tưới đẫm nước định hình rễ." },
                    { new Guid("44444444-0000-0000-0000-000000000023"), new Guid("22222222-0000-0000-0003-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Tinh dầu Neem Ấn Độ nguyên chất ép lạnh 100%, khắc tinh của bọ trĩ, nhện đỏ, rệp sáp, an toàn không độc hại.", null, true, false, "Dầu Neem nguyên chất ép lạnh Neem Oil", "Pha 5ml dầu Neem + 5ml nước rửa chén hữu cơ vào 1L nước, lắc tan thành màu sữa rồi phun đều 2 mặt lá." },
                    { new Guid("44444444-0000-0000-0000-000000000024"), new Guid("22222222-0000-0000-0003-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Vi sinh vật hữu ích đối kháng nấm Fusarium, Phytophthora gây vàng lá thối rễ, lở cổ rễ trên cà chua, dưa leo, hoa hồng.", null, true, false, "Chế phẩm Trichoderma kháng nấm rễ", "Hòa 20g bột với 10L nước tưới đẫm gốc cây định kỳ 15-20 ngày/lần hoặc trộn vào đất ủ phân hữu cơ." },
                    { new Guid("44444444-0000-0000-0000-000000000025"), new Guid("22222222-0000-0000-0003-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân bón thông minh bọc màng polymer tan chậm có kiểm soát suốt 6 tháng, phóng thích dưỡng chất đều đặn theo nhiệt độ.", null, true, false, "Phân tan chậm Osmocote Hà Lan 14-14-14", "Rải 5-10 hạt quanh gốc chậu sen đá hoặc vùi 1 muỗng cà phê dưới mép chậu kiểng lá, tưới nước bình thường." },
                    { new Guid("44444444-0000-0000-0000-000000000026"), new Guid("22222222-0000-0000-0003-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chiết xuất đạm thủy phân từ cá nước ngọt bổ sung Amino Acid, giúp lá cây xanh dày mướt, đọt mập khỏe mượt mà.", null, true, false, "Đạm cá hữu cơ đậm đặc Fish Emulsion", "Pha loãng 10ml cho bình 2L nước, phun ướt đều tán lá lúc trời râm mát mỗi 7-10 ngày một lần." },
                    { new Guid("44444444-0000-0000-0000-000000000027"), new Guid("22222222-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân bò ủ hoai mục bằng chế phẩm sinh học loại bỏ cỏ dại mầm bệnh, tơi xốp giàu mùn hữu cơ tái sinh đất bạc màu.", null, true, false, "Phân bò vi sinh đã qua xử lý hoai mục", "Trộn 15-20% vào đất trồng hoặc xới nhẹ quanh gốc cây ăn quả, bón 1-2 bát con mỗi gốc." },
                    { new Guid("44444444-0000-0000-0000-000000000028"), new Guid("22222222-0000-0000-0003-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân bón dinh dưỡng cân đối N-P-K kết hợp vi lượng Chelate chống rụng hoa rụng trái, tan nhanh 100% không cặn.", null, true, false, "Phân bón NPK vi sinh 20-20-20 TE hòa tan", "Pha 1-2g cho 1 lít nước sạch, tưới gốc hoặc phun dưỡng lá vào giai đoạn cây chuẩn bị trổ hoa." },
                    { new Guid("44444444-0000-0000-0000-000000000029"), new Guid("22222222-0000-0000-0004-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu gốm đất nung nhập khẩu nung nhiệt độ cao, thành chậu xốp thoáng khí hút ẩm tự nhiên, phong cách mộc mạc châu Âu.", null, true, false, "Chậu đất nung Terracotta phong cách Vintage", "Thích hợp trồng sen đá, xương rồng, hương thảo, bonsai nhỏ để bàn làm việc hoặc kệ sách." },
                    { new Guid("44444444-0000-0000-0000-000000000030"), new Guid("22222222-0000-0000-0004-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bộ dụng cụ gồm xẻng xúc đất, cào xới đất và mũi chỉ nhổ cỏ bằng Inox 304 không gỉ sét, cán gỗ sồi cầm êm đầm tay.", null, true, false, "Bộ 3 dụng cụ làm vườn mini Inox cán gỗ", "Dùng sang chậu, xới xáo đất bề mặt và bón phân cho chậu cây cảnh ban công căn hộ tiện lợi." },
                    { new Guid("44444444-0000-0000-0000-000000000031"), new Guid("22222222-0000-0000-0004-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Kéo cắt tỉa cành trợ lực thép SK5 Nhật Bản tôi cao tần sắc bén, cắt cành cứng đường kính 20mm ngọt lịm không dập cành.", null, true, false, "Kéo cắt tỉa cành cây thép Nhật SK5", "Mở chốt an toàn trước khi bấm cắt, lau sạch nhựa cây và nhỏ dầu bảo dưỡng sau mỗi lần sử dụng." },
                    { new Guid("44444444-0000-0000-0000-000000000032"), new Guid("22222222-0000-0000-0004-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bình tưới vòi sen dáng dài Bắc Âu cổ điển bằng inox sơn tĩnh điện cao cấp, dòng nước êm dịu không làm xói đất rễ non.", null, true, false, "Bình tưới cây vòi sen inox cán dài 1.5L", "Đổ nước sạch vào bình, nghiêng nhẹ để tưới sát gốc cây treo hoặc chậu để bàn không bắn bẩn ra ngoài." },
                    { new Guid("44444444-0000-0000-0000-000000000033"), new Guid("22222222-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Khay ươm hạt nhựa PET đen dẻo dai tái sử dụng nhiều mùa, lỗ thoát nước đáy chuẩn giúp bầu rễ thông thoáng.", null, true, false, "Khay ươm hạt giống 50 lỗ nhựa dẻo", "Cho mụn dừa hoặc đất tribat vào từng lỗ, gieo 1-2 hạt mỗi ô rồi tưới phun sương ẩm đều khay." },
                    { new Guid("44444444-0000-0000-0000-000000000034"), new Guid("22222222-0000-0000-0004-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trụ quấn xơ dừa tự nhiên lõi ống PVC nối dài được, hút ẩm giữ nước giúp rễ khí sinh kiểng lá Monstera bám leo phát triển lá to.", null, true, false, "Trụ xơ dừa leo giàn Monstera 80cm", "Cắm trụ thẳng đứng vào giữa chậu cây, dùng dây quấn cố định thân kiểng lá sát bề mặt xơ dừa." },
                    { new Guid("44444444-0000-0000-0000-000000000035"), new Guid("22222222-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Gói giải pháp trọn vẹn dành cho ban công: Gồm 2 chậu thông minh trữ nước, 2 bao đất sạch Namix 20dm³, 1 túi phân trùn quế 2kg và 3 gói hạt giống rau ăn lá F1.", null, true, true, "Combo Vườn Rau Ban Công Thông Minh", "Lắp màng trữ nước dưới đáy chậu, đổ đất sạch Namix, gieo hạt giống và rải một lớp mụn dừa giữ ẩm trên cùng." },
                    { new Guid("44444444-0000-0000-0000-000000000036"), new Guid("22222222-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bộ 3 sản phẩm hàng đầu: 1 Chai Dịch chuối Humic 500ml kích rễ sai nụ, 1 Chai Dầu neem nguyên chất phòng trừ sâu bọ trĩ, 1 Kéo tỉa cành thép SK5 Nhật Bản.", null, true, true, "Combo Chăm Sóc Hoa Hồng & Cây Cảnh Toàn Diện", "Cắt tỉa cành tăm hoa tàn bằng kéo SK5, định kỳ 7 ngày tưới gốc dịch chuối và phun dầu neem vào chiều mát." },
                    { new Guid("44444444-0000-0000-0000-000000000037"), new Guid("22222222-0000-0000-0002-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Set trồng sen đá hoàn chỉnh: 1 Túi Đất Akadama Nhật 2L, 1 Túi Đá Pumice 2kg, 2 Chậu đất nung Terracotta Vintage và 1 Hũ phân tan chậm Osmocote Hà Lan.", null, true, true, "Combo Sen Đá & Kiểng Lá Để Bàn", "Trộn Akadama và Pumice theo tỷ lệ 1:1, trồng sen đá vào chậu đất nung, rải 5 hạt phân tan chậm quanh gốc." },
                    { new Guid("44444444-0000-0000-0000-000000000038"), new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dâu tây đỏ F1 Tochiotome Nhật Bản ngọt thơm, quả to đều mọng nước, sinh trưởng khỏe, chịu nhiệt tốt thích hợp trồng chậu ban công.", null, true, false, "Hạt giống Dâu tây đỏ F1 Nhật Bản", "Ngâm hạt trong nước ấm 4 tiếng, ủ ngăn mát tủ lạnh 3 ngày kích nảy mầm trước khi gieo vào giá thể ẩm mịn." },
                    { new Guid("44444444-0000-0000-0000-000000000039"), new Guid("22222222-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Cải xoăn Kale khủng long giàu vitamin và khoáng chất, lá dợn sóng xanh thẫm, thu hoạch tỉa lá ăn quanh năm liên tục 6-8 tháng.", null, true, false, "Hạt giống Cải kale xoăn Khủng Long Tuscan", "Gieo trực tiếp vào khay ươm sâu 0.5cm, tưới ẩm hàng ngày. Sang chậu sau 15-20 ngày khi cây có 4 lá thật." },
                    { new Guid("44444444-0000-0000-0000-000000000040"), new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Giống đậu bắp đỏ Rubi độc lạ giàu anthocyanin chống oxy hóa, quả mềm ngọt không xơ, cây kháng bệnh phấn trắng xuất sắc.", null, true, false, "Hạt giống Đậu bắp đỏ F1 siêu năng suất", "Ngâm hạt trong nước ấm 30 độ C trong 6 giờ, ủ nứt nanh rồi gieo mỗi hốc 1 hạt." },
                    { new Guid("44444444-0000-0000-0000-000000000041"), new Guid("22222222-0000-0000-0002-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Rêu dớn trắng tự nhiên nhập khẩu Chile sợi dài xốp, tiệt trùng sạch mầm bệnh, giữ ẩm tối đa và kháng khuẩn tự nhiên cho rễ lan & kiểng lá.", null, true, false, "Dớn trắng Chi-lê Sphagnum Moss cao cấp", "Ngâm nước sạch 10-15 phút để dớn nở phồng, vắt ráo rồi quấn bầu rễ lan, lót đáy chậu hoặc bọc trụ trèo Monstera." },
                    { new Guid("44444444-0000-0000-0000-000000000042"), new Guid("22222222-0000-0000-0002-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Khoáng chất Silicat ngậm nước nung nở cấu trúc nhiều tầng xốp nhẹ, trao đổi ion Cation (CEC) cực cao, giữ ẩm và kích hoạt ra rễ thần tốc.", null, true, false, "Đá khoáng Vermiculite ươm mầm giữ ẩm", "Phối trộn 20-30% cùng đá Perlite và mụn dừa làm giá thể ươm hạt giống, giâm cành hoặc rải mặt chậu giữ ẩm." },
                    { new Guid("44444444-0000-0000-0000-000000000043"), new Guid("22222222-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân dơi hoang dã sấy khô tiệt trùng giàu Lân tự nhiên (P2O5 > 10%) và vi lượng quý, giúp kích rễ cực mạnh, thúc hoa sai quả ngọt và bền màu.", null, true, false, "Phân dơi hữu cơ sấy khô nguyên chất", "Bón lót 50g/gốc hoặc rải 1 muỗng canh quanh rìa chậu mỗi 20 ngày/lần, tưới nước sau khi bón." },
                    { new Guid("44444444-0000-0000-0000-000000000044"), new Guid("22222222-0000-0000-0003-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dung dịch hạt nano bạc đồng kích thước siêu nhỏ phá hủy màng tế bào nấm khuẩn, đặc trị thán thư, đốm lá, rỉ sắt an toàn không tồn dư hóa chất.", null, true, false, "Chế phẩm Nano Bạc đồng trị nấm khuẩn sinh học", "Pha 15-20ml cho bình 2L nước, phun ướt đều 2 mặt lá vào sáng sớm hoặc chiều râm mát khi xuất hiện vết đốm bệnh." },
                    { new Guid("44444444-0000-0000-0000-000000000045"), new Guid("22222222-0000-0000-0004-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dụng cụ kiểm tra độ ẩm, độ pH và cường độ ánh sáng của đất với 2 đầu dò kép kim loại nhạy bén, hoạt động bằng nguyên lý điện hóa không cần dùng pin.", null, true, false, "Đồng hồ đo độ ẩm & pH đất 3 trong 1", "Cắm sâu 2 que kim loại khoảng 5-10cm vào đất ẩm gần vùng rễ, gạt công tắc chọn đo pH hoặc Độ ẩm để đọc chỉ số hiển thị." },
                    { new Guid("44444444-0000-0000-0000-000000000046"), new Guid("22222222-0000-0000-0004-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bộ phụ kiện định hình thân cây gồm 50 kẹp nhựa mở nhanh và 50 sợi dây thít cốt nhựa bọc kẽm uốn dẻo, cố định cành cà chua, hoa hồng vào giàn leo.", null, true, false, "Bộ kẹp dây leo & Dây thít làm vườn 100 cái", "Bóp nhẹ khóa kẹp để ôm gọn cành cây vào cọc chống hoặc trụ giàn, không siết chặt làm tổn thương thân mềm." },
                    { new Guid("44444444-0000-0000-0000-000000000047"), new Guid("22222222-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu nhựa PP chịu nhiệt dẻo dai thiết kế ốp sát lan can hoặc tường, có móc kim loại sơn tĩnh điện và vỉ trữ nước chống tràn thông minh.", null, true, false, "Chậu treo ban công bán nguyệt gắn lan can", "Móc chắc chắn vào thanh nan lan can ban công (rộng từ 3-8cm), lót đáy chậu và trồng dạ yến thảo, dâu tây hoặc rau gia vị." },
                    { new Guid("44444444-0000-0000-0000-000000000048"), new Guid("22222222-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trọn gói trồng dâu tây sai trĩu quả: 2 Chậu treo bán nguyệt ban công, 1 Gói hạt giống dâu tây đỏ F1 Nhật Bản Tochiotome, 1 Bao đất Namix chuyên quả mọng và 1 Hũ phân dơi hữu cơ 500g.", null, true, true, "Combo Tự Tay Trồng Dâu Tây Ban Công", "Đổ đất Namix vào 2 chậu bán nguyệt, gieo hạt giống dâu tây đã kích mầm, bón lót 1 thìa phân dơi và treo lên lan can ngập tràn ánh nắng." }
                });

            migrationBuilder.InsertData(
                table: "ProductVariants",
                columns: new[] { "Id", "OriginalPrice", "Price", "ProductId", "SKU", "Status", "StockQuantity", "VariantName" },
                values: new object[,]
                {
                    { new Guid("55555555-0000-0000-0004-000000000001"), 25000m, 20000m, new Guid("44444444-0000-0000-0000-000000000011"), "HG-CN-20G", 1, 250, "Gói 20g" },
                    { new Guid("55555555-0000-0000-0004-000000000002"), 80000m, 65000m, new Guid("44444444-0000-0000-0000-000000000011"), "HG-CN-100G", 1, 120, "Gói 100g" },
                    { new Guid("55555555-0000-0000-0005-000000000001"), 28000m, 22000m, new Guid("44444444-0000-0000-0000-000000000012"), "HG-RM-100G", 1, 300, "Gói 100g" },
                    { new Guid("55555555-0000-0000-0005-000000000002"), 95000m, 78000m, new Guid("44444444-0000-0000-0000-000000000012"), "HG-RM-500G", 1, 140, "Gói 500g" },
                    { new Guid("55555555-0000-0000-0006-000000000001"), 40000m, 32000m, new Guid("44444444-0000-0000-0000-000000000013"), "HG-DLC-20H", 1, 180, "Gói 20 hạt F1" },
                    { new Guid("55555555-0000-0000-0006-000000000002"), 150000m, 125000m, new Guid("44444444-0000-0000-0000-000000000013"), "HG-DLC-100H", 1, 85, "Gói 100 hạt F1" },
                    { new Guid("55555555-0000-0000-0007-000000000001"), 35000m, 28000m, new Guid("44444444-0000-0000-0000-000000000014"), "HG-OT-1G", 1, 190, "Gói 1g (~50 hạt)" },
                    { new Guid("55555555-0000-0000-0007-000000000002"), 115000m, 95000m, new Guid("44444444-0000-0000-0000-000000000014"), "HG-OT-5G", 1, 75, "Gói 5g" },
                    { new Guid("55555555-0000-0000-0008-000000000001"), 45000m, 38000m, new Guid("44444444-0000-0000-0000-000000000015"), "HG-HT-20H", 1, 110, "Gói 20 hạt" },
                    { new Guid("55555555-0000-0000-0008-000000000002"), 65000m, 55000m, new Guid("44444444-0000-0000-0000-000000000015"), "CAY-HT-CHAU", 1, 60, "Chậu cây con ươm sẵn" },
                    { new Guid("55555555-0000-0000-0009-000000000001"), 35000m, 29000m, new Guid("44444444-0000-0000-0000-000000000016"), "HG-BH-30H", 1, 130, "Gói 30 hạt" },
                    { new Guid("55555555-0000-0000-0009-000000000002"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000016"), "CAY-BH-CHAU", 1, 70, "Chậu cây con ươm sẵn" },
                    { new Guid("55555555-0000-0000-0010-000000000001"), 38000m, 30000m, new Guid("44444444-0000-0000-0000-000000000017"), "HG-HD-15H", 1, 160, "Gói 15 hạt" },
                    { new Guid("55555555-0000-0000-0010-000000000002"), 100000m, 85000m, new Guid("44444444-0000-0000-0000-000000000017"), "HG-HD-50H", 1, 90, "Gói 50 hạt" },
                    { new Guid("55555555-0000-0000-0014-000000000001"), 42000m, 35000m, new Guid("44444444-0000-0000-0000-000000000018"), "GT-PER-5L", 1, 220, "Túi 5L tiện dụng" },
                    { new Guid("55555555-0000-0000-0014-000000000002"), 145000m, 120000m, new Guid("44444444-0000-0000-0000-000000000018"), "GT-PER-20L", 1, 95, "Bao 20L tiết kiệm" },
                    { new Guid("55555555-0000-0000-0015-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000019"), "GT-PUM-2KG", 1, 175, "Túi 2kg hạt 3-6mm" },
                    { new Guid("55555555-0000-0000-0015-000000000002"), 220000m, 185000m, new Guid("44444444-0000-0000-0000-000000000019"), "GT-PUM-10KG", 1, 65, "Bao 10kg hạt 5-8mm" },
                    { new Guid("55555555-0000-0000-0016-000000000001"), 58000m, 48000m, new Guid("44444444-0000-0000-0000-000000000020"), "GT-VT-3L", 1, 140, "Túi 3L hạt 10-15mm" },
                    { new Guid("55555555-0000-0000-0016-000000000002"), 230000m, 195000m, new Guid("44444444-0000-0000-0000-000000000020"), "GT-VT-15L", 1, 50, "Bao 15L hạt 15-25mm" },
                    { new Guid("55555555-0000-0000-0017-000000000001"), 30000m, 25000m, new Guid("44444444-0000-0000-0000-000000000021"), "GT-TH-10L", 1, 180, "Bao 10L" },
                    { new Guid("55555555-0000-0000-0017-000000000002"), 120000m, 95000m, new Guid("44444444-0000-0000-0000-000000000021"), "GT-TH-50L", 1, 70, "Bao 50L" },
                    { new Guid("55555555-0000-0000-0018-000000000001"), 80000m, 68000m, new Guid("44444444-0000-0000-0000-000000000022"), "DS-MLS-20L", 1, 130, "Bao 20dm³" },
                    { new Guid("55555555-0000-0000-0018-000000000002"), 170000m, 145000m, new Guid("44444444-0000-0000-0000-000000000022"), "DS-MLS-50L", 1, 60, "Bao 50dm³" },
                    { new Guid("55555555-0000-0000-0021-000000000001"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000023"), "TB-NEEM-100ML", 1, 160, "Chai 100ml đậm đặc" },
                    { new Guid("55555555-0000-0000-0021-000000000002"), 195000m, 160000m, new Guid("44444444-0000-0000-0000-000000000023"), "TB-NEEM-250ML", 1, 80, "Chai 250ml kèm chất nhũ hóa" },
                    { new Guid("55555555-0000-0000-0022-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000024"), "TB-TRI-500G", 1, 190, "Gói 500g bột hòa nước" },
                    { new Guid("55555555-0000-0000-0022-000000000002"), 98000m, 82000m, new Guid("44444444-0000-0000-0000-000000000024"), "TB-TRI-1KG", 1, 100, "Túi 1kg vi sinh đối kháng" },
                    { new Guid("55555555-0000-0000-0023-000000000001"), 100000m, 85000m, new Guid("44444444-0000-0000-0000-000000000025"), "PB-OSM-500G", 1, 150, "Hũ 500g hạt vàng" },
                    { new Guid("55555555-0000-0000-0023-000000000002"), 185000m, 155000m, new Guid("44444444-0000-0000-0000-000000000025"), "PB-OSM-1KG", 1, 70, "Túi 1kg tiết kiệm" },
                    { new Guid("55555555-0000-0000-0024-000000000001"), 85000m, 70000m, new Guid("44444444-0000-0000-0000-000000000026"), "PB-DC-500ML", 1, 120, "Chai 500ml" },
                    { new Guid("55555555-0000-0000-0024-000000000002"), 290000m, 240000m, new Guid("44444444-0000-0000-0000-000000000026"), "PB-DC-2L", 1, 50, "Can 2L gia đình" },
                    { new Guid("55555555-0000-0000-0025-000000000001"), 40000m, 32000m, new Guid("44444444-0000-0000-0000-000000000027"), "PB-BO-5L", 1, 200, "Bao 5dm³ (~3kg)" },
                    { new Guid("55555555-0000-0000-0025-000000000002"), 140000m, 115000m, new Guid("44444444-0000-0000-0000-000000000027"), "PB-BO-25L", 1, 80, "Bao 25dm³ (~15kg)" },
                    { new Guid("55555555-0000-0000-0026-000000000001"), 50000m, 42000m, new Guid("44444444-0000-0000-0000-000000000028"), "PB-NPK-250G", 1, 170, "Hũ 250g" },
                    { new Guid("55555555-0000-0000-0026-000000000002"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000028"), "PB-NPK-500G", 1, 90, "Hũ 500g" },
                    { new Guid("55555555-0000-0000-0029-000000000001"), 45000m, 35000m, new Guid("44444444-0000-0000-0000-000000000029"), "DC-TRC-15CM", 1, 160, "Đường kính 15cm" },
                    { new Guid("55555555-0000-0000-0029-000000000002"), 95000m, 79000m, new Guid("44444444-0000-0000-0000-000000000029"), "DC-TRC-22CM", 1, 90, "Đường kính 22cm kèm đĩa lót" },
                    { new Guid("55555555-0000-0000-0030-000000000001"), 85000m, 65000m, new Guid("44444444-0000-0000-0000-000000000030"), "DC-B3-STD", 1, 150, "Bộ 3 món tiêu chuẩn" },
                    { new Guid("55555555-0000-0000-0030-000000000002"), 150000m, 120000m, new Guid("44444444-0000-0000-0000-000000000030"), "DC-B3-PRO", 1, 80, "Bộ 3 món Inox 304 cao cấp" },
                    { new Guid("55555555-0000-0000-0031-000000000001"), 165000m, 135000m, new Guid("44444444-0000-0000-0000-000000000031"), "DC-KEO-CONG", 1, 140, "Lưỡi cong trợ lực" },
                    { new Guid("55555555-0000-0000-0031-000000000002"), 250000m, 210000m, new Guid("44444444-0000-0000-0000-000000000031"), "DC-KEO-TITAN", 1, 60, "Lưỡi thẳng mạ Titan vàng" },
                    { new Guid("55555555-0000-0000-0032-000000000001"), 180000m, 145000m, new Guid("44444444-0000-0000-0000-000000000032"), "DC-BT-XANH", 1, 85, "Màu Xanh Rêu Pastel" },
                    { new Guid("55555555-0000-0000-0032-000000000002"), 200000m, 165000m, new Guid("44444444-0000-0000-0000-000000000032"), "DC-BT-BAC", 1, 55, "Màu Bạc Inox bóng" },
                    { new Guid("55555555-0000-0000-0033-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000033"), "DC-KHAY-5K", 1, 200, "Xấp 5 khay 50 lỗ" },
                    { new Guid("55555555-0000-0000-0033-000000000002"), 100000m, 80000m, new Guid("44444444-0000-0000-0000-000000000033"), "DC-KHAY-10K", 1, 110, "Xấp 10 khay tặng kèm que cắm" },
                    { new Guid("55555555-0000-0000-0034-000000000001"), 70000m, 55000m, new Guid("44444444-0000-0000-0000-000000000034"), "DC-TRU-80CM", 1, 120, "Cây đơn 80cm" },
                    { new Guid("55555555-0000-0000-0034-000000000002"), 130000m, 100000m, new Guid("44444444-0000-0000-0000-000000000034"), "DC-TRU-2C", 1, 70, "Combo 2 cây kèm dây buộc" },
                    { new Guid("55555555-0000-0000-0035-000000000001"), 350000m, 285000m, new Guid("44444444-0000-0000-0000-000000000035"), "CB-VR-2C", 1, 60, "Combo Cơ Bản 2 Chậu" },
                    { new Guid("55555555-0000-0000-0035-000000000002"), 640000m, 520000m, new Guid("44444444-0000-0000-0000-000000000035"), "CB-VR-4C", 1, 35, "Combo Đầy Đủ 4 Chậu Kèm Bình Tưới" },
                    { new Guid("55555555-0000-0000-0036-000000000001"), 310000m, 245000m, new Guid("44444444-0000-0000-0000-000000000036"), "CB-HH-3M", 1, 80, "Bộ Combo 3 Món Chăm Sóc" },
                    { new Guid("55555555-0000-0000-0037-000000000001"), 235000m, 185000m, new Guid("44444444-0000-0000-0000-000000000037"), "CB-SD-2C", 1, 90, "Set Trồng 2 Cây Mini" },
                    { new Guid("55555555-0000-0000-0037-000000000002"), 410000m, 320000m, new Guid("44444444-0000-0000-0000-000000000037"), "CB-SD-4C", 1, 45, "Set Trồng 4 Cây Đầy Đủ" },
                    { new Guid("55555555-0000-0000-0038-000000000001"), 58000m, 48000m, new Guid("44444444-0000-0000-0000-000000000038"), "HG-DT-20H", 1, 110, "Gói 20 hạt F1" },
                    { new Guid("55555555-0000-0000-0038-000000000002"), 230000m, 190000m, new Guid("44444444-0000-0000-0000-000000000038"), "HG-DT-100H", 1, 65, "Gói 100 hạt F1" },
                    { new Guid("55555555-0000-0000-0039-000000000001"), 45000m, 38000m, new Guid("44444444-0000-0000-0000-000000000039"), "HG-KL-2G", 1, 140, "Gói 2g (~400 hạt)" },
                    { new Guid("55555555-0000-0000-0039-000000000002"), 160000m, 135000m, new Guid("44444444-0000-0000-0000-000000000039"), "HG-KL-10G", 1, 75, "Gói 10g (~2000 hạt)" },
                    { new Guid("55555555-0000-0000-0040-000000000001"), 35000m, 28000m, new Guid("44444444-0000-0000-0000-000000000040"), "HG-DB-5G", 1, 130, "Gói 5g (~60 hạt)" },
                    { new Guid("55555555-0000-0000-0040-000000000002"), 105000m, 85000m, new Guid("44444444-0000-0000-0000-000000000040"), "HG-DB-20G", 1, 70, "Gói 20g (~250 hạt)" },
                    { new Guid("55555555-0000-0000-0041-000000000001"), 75000m, 65000m, new Guid("44444444-0000-0000-0000-000000000041"), "GT-DON-150G", 1, 95, "Gói ép 150g (Nở 12L)" },
                    { new Guid("55555555-0000-0000-0041-000000000002"), 390000m, 340000m, new Guid("44444444-0000-0000-0000-000000000041"), "GT-DON-1KG", 1, 40, "Bánh ép 1kg (Nở 80L)" },
                    { new Guid("55555555-0000-0000-0042-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000042"), "GT-VER-5L", 1, 120, "Túi 5 Lít (Size 3-6mm)" },
                    { new Guid("55555555-0000-0000-0042-000000000002"), 175000m, 150000m, new Guid("44444444-0000-0000-0000-000000000042"), "GT-VER-20L", 1, 50, "Bao 20 Lít (Size 3-6mm)" },
                    { new Guid("55555555-0000-0000-0043-000000000001"), 65000m, 55000m, new Guid("44444444-0000-0000-0000-000000000043"), "PB-DOI-500G", 1, 100, "Túi 500g nguyên chất" },
                    { new Guid("55555555-0000-0000-0043-000000000002"), 230000m, 195000m, new Guid("44444444-0000-0000-0000-000000000043"), "PB-DOI-2KG", 1, 60, "Túi 2kg tiết kiệm" },
                    { new Guid("55555555-0000-0000-0044-000000000001"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000044"), "TB-NANO-100ML", 1, 110, "Chai 100ml đậm đặc" },
                    { new Guid("55555555-0000-0000-0044-000000000002"), 310000m, 260000m, new Guid("44444444-0000-0000-0000-000000000044"), "TB-NANO-500ML", 1, 45, "Chai 500ml siêu tiết kiệm" },
                    { new Guid("55555555-0000-0000-0045-000000000001"), 140000m, 115000m, new Guid("44444444-0000-0000-0000-000000000045"), "DC-DO-PH-STD", 1, 85, "Bản tiêu chuẩn 3 trong 1" },
                    { new Guid("55555555-0000-0000-0045-000000000002"), 199000m, 165000m, new Guid("44444444-0000-0000-0000-000000000045"), "DC-DO-PH-PRO", 1, 50, "Bản cao cấp kim loại mạ vàng" },
                    { new Guid("55555555-0000-0000-0046-000000000001"), 50000m, 42000m, new Guid("44444444-0000-0000-0000-000000000046"), "DC-KEP-100C", 1, 160, "Set 50 kẹp + 50 dây thít" },
                    { new Guid("55555555-0000-0000-0046-000000000002"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000046"), "DC-KEP-200C", 1, 90, "Set 100 kẹp + 100 dây thít" },
                    { new Guid("55555555-0000-0000-0047-000000000001"), 80000m, 68000m, new Guid("44444444-0000-0000-0000-000000000047"), "DC-CTR-TRANG", 1, 120, "Chậu màu Trắng Sữa + Móc" },
                    { new Guid("55555555-0000-0000-0047-000000000002"), 80000m, 68000m, new Guid("44444444-0000-0000-0000-000000000047"), "DC-CTR-REU", 1, 100, "Chậu màu Xanh Rêu + Móc" },
                    { new Guid("55555555-0000-0000-0048-000000000001"), 58000m, 48000m, new Guid("44444444-0000-0000-0000-000000000048"), "HG-DT-20H", 1, 110, "Gói 20 hạt F1" },
                    { new Guid("55555555-0000-0000-0048-000000000002"), 230000m, 190000m, new Guid("44444444-0000-0000-0000-000000000048"), "HG-DT-100H", 1, 65, "Gói 100 hạt F1" }
                });

            migrationBuilder.InsertData(
                table: "ProductPriceHistories",
                columns: new[] { "Id", "EndDate", "Price", "ProductVariantId", "StartDate" },
                values: new object[,]
                {
                    { new Guid("66666666-0000-0000-0004-000000000001"), null, 20000m, new Guid("55555555-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0004-000000000002"), null, 65000m, new Guid("55555555-0000-0000-0004-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0005-000000000001"), null, 22000m, new Guid("55555555-0000-0000-0005-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0005-000000000002"), null, 78000m, new Guid("55555555-0000-0000-0005-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0006-000000000001"), null, 32000m, new Guid("55555555-0000-0000-0006-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0006-000000000002"), null, 125000m, new Guid("55555555-0000-0000-0006-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0007-000000000001"), null, 28000m, new Guid("55555555-0000-0000-0007-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0007-000000000002"), null, 95000m, new Guid("55555555-0000-0000-0007-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0008-000000000001"), null, 38000m, new Guid("55555555-0000-0000-0008-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0008-000000000002"), null, 55000m, new Guid("55555555-0000-0000-0008-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0009-000000000001"), null, 29000m, new Guid("55555555-0000-0000-0009-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0009-000000000002"), null, 45000m, new Guid("55555555-0000-0000-0009-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0010-000000000001"), null, 30000m, new Guid("55555555-0000-0000-0010-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0010-000000000002"), null, 85000m, new Guid("55555555-0000-0000-0010-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0014-000000000001"), null, 35000m, new Guid("55555555-0000-0000-0014-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0014-000000000002"), null, 120000m, new Guid("55555555-0000-0000-0014-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0015-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0015-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0015-000000000002"), null, 185000m, new Guid("55555555-0000-0000-0015-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0016-000000000001"), null, 48000m, new Guid("55555555-0000-0000-0016-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0016-000000000002"), null, 195000m, new Guid("55555555-0000-0000-0016-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0017-000000000001"), null, 25000m, new Guid("55555555-0000-0000-0017-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0017-000000000002"), null, 95000m, new Guid("55555555-0000-0000-0017-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0018-000000000001"), null, 68000m, new Guid("55555555-0000-0000-0018-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0018-000000000002"), null, 145000m, new Guid("55555555-0000-0000-0018-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0021-000000000001"), null, 75000m, new Guid("55555555-0000-0000-0021-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0021-000000000002"), null, 160000m, new Guid("55555555-0000-0000-0021-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0022-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0022-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0022-000000000002"), null, 82000m, new Guid("55555555-0000-0000-0022-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0023-000000000001"), null, 85000m, new Guid("55555555-0000-0000-0023-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0023-000000000002"), null, 155000m, new Guid("55555555-0000-0000-0023-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0024-000000000001"), null, 70000m, new Guid("55555555-0000-0000-0024-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0024-000000000002"), null, 240000m, new Guid("55555555-0000-0000-0024-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0025-000000000001"), null, 32000m, new Guid("55555555-0000-0000-0025-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0025-000000000002"), null, 115000m, new Guid("55555555-0000-0000-0025-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0026-000000000001"), null, 42000m, new Guid("55555555-0000-0000-0026-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0026-000000000002"), null, 75000m, new Guid("55555555-0000-0000-0026-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0029-000000000001"), null, 35000m, new Guid("55555555-0000-0000-0029-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0029-000000000002"), null, 79000m, new Guid("55555555-0000-0000-0029-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0030-000000000001"), null, 65000m, new Guid("55555555-0000-0000-0030-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0030-000000000002"), null, 120000m, new Guid("55555555-0000-0000-0030-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0031-000000000001"), null, 135000m, new Guid("55555555-0000-0000-0031-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0031-000000000002"), null, 210000m, new Guid("55555555-0000-0000-0031-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0032-000000000001"), null, 145000m, new Guid("55555555-0000-0000-0032-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0032-000000000002"), null, 165000m, new Guid("55555555-0000-0000-0032-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0033-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0033-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0033-000000000002"), null, 80000m, new Guid("55555555-0000-0000-0033-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0034-000000000001"), null, 55000m, new Guid("55555555-0000-0000-0034-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0034-000000000002"), null, 100000m, new Guid("55555555-0000-0000-0034-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0035-000000000001"), null, 285000m, new Guid("55555555-0000-0000-0035-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0035-000000000002"), null, 520000m, new Guid("55555555-0000-0000-0035-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0036-000000000001"), null, 245000m, new Guid("55555555-0000-0000-0036-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0037-000000000001"), null, 185000m, new Guid("55555555-0000-0000-0037-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0037-000000000002"), null, 320000m, new Guid("55555555-0000-0000-0037-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0038-000000000001"), null, 48000m, new Guid("55555555-0000-0000-0038-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0038-000000000002"), null, 190000m, new Guid("55555555-0000-0000-0038-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0039-000000000001"), null, 38000m, new Guid("55555555-0000-0000-0039-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0039-000000000002"), null, 135000m, new Guid("55555555-0000-0000-0039-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0040-000000000001"), null, 28000m, new Guid("55555555-0000-0000-0040-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0040-000000000002"), null, 85000m, new Guid("55555555-0000-0000-0040-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0041-000000000001"), null, 65000m, new Guid("55555555-0000-0000-0041-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0041-000000000002"), null, 340000m, new Guid("55555555-0000-0000-0041-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0042-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0042-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0042-000000000002"), null, 150000m, new Guid("55555555-0000-0000-0042-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0043-000000000001"), null, 55000m, new Guid("55555555-0000-0000-0043-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0043-000000000002"), null, 195000m, new Guid("55555555-0000-0000-0043-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0044-000000000001"), null, 75000m, new Guid("55555555-0000-0000-0044-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0044-000000000002"), null, 260000m, new Guid("55555555-0000-0000-0044-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0045-000000000001"), null, 115000m, new Guid("55555555-0000-0000-0045-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0045-000000000002"), null, 165000m, new Guid("55555555-0000-0000-0045-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0046-000000000001"), null, 42000m, new Guid("55555555-0000-0000-0046-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0046-000000000002"), null, 75000m, new Guid("55555555-0000-0000-0046-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0047-000000000001"), null, 68000m, new Guid("55555555-0000-0000-0047-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0047-000000000002"), null, 68000m, new Guid("55555555-0000-0000-0047-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0048-000000000001"), null, 48000m, new Guid("55555555-0000-0000-0048-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0048-000000000002"), null, 190000m, new Guid("55555555-0000-0000-0048-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0001-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0001-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0002-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0002-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0003-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0003-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0004-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0004-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0005-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0005-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0006-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0006-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0007-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0007-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0008-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0008-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0009-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0009-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0010-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0010-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0011-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0011-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0012-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0012-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0013-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0013-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0014-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0014-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0015-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0015-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0016-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0016-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0017-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0017-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0018-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0018-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0019-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0019-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0020-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0020-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0021-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0021-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0022-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0022-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0023-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0023-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0024-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0024-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0025-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0025-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0026-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0026-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0027-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0027-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0028-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0028-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0029-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0029-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0030-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0030-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0031-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0031-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0032-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0032-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0033-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0033-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0034-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0034-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0035-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0035-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0036-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0037-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0037-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0038-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0038-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0039-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0039-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0040-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0040-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0041-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0041-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0042-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0042-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0043-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0043-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0044-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0044-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0045-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0045-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0046-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0046-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0047-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0047-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0048-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("66666666-0000-0000-0048-000000000002"));

            migrationBuilder.DeleteData(
                table: "Vouchers",
                keyColumn: "Id",
                keyValue: new Guid("77777777-0000-0000-0000-000000000001"));

            migrationBuilder.DeleteData(
                table: "Vouchers",
                keyColumn: "Id",
                keyValue: new Guid("77777777-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "Vouchers",
                keyColumn: "Id",
                keyValue: new Guid("77777777-0000-0000-0000-000000000003"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0001-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0001-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0002-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0002-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0003-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0003-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0004-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0004-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0005-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0005-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0006-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0006-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0007-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0007-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0008-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0008-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0009-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0009-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0010-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0010-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0011-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0011-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0012-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0012-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0013-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0013-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0014-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0014-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0015-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0015-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0016-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0016-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0017-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0017-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0018-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0018-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0019-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0019-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0020-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0020-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0021-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0021-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0022-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0022-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0023-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0023-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0024-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0024-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0025-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0025-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0026-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0026-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0027-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0027-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0028-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0028-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0029-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0029-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0030-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0030-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0031-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0031-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0032-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0032-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0033-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0033-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0034-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0034-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0035-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0035-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0036-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0037-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0037-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0038-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0038-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0039-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0039-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0040-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0040-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0041-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0041-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0042-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0042-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0043-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0043-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0044-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0044-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0045-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0045-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0046-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0046-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0047-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0047-000000000002"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0048-000000000001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("55555555-0000-0000-0048-000000000002"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000011"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000012"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000013"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000014"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000015"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000016"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000017"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000018"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000019"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000020"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000021"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000022"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000023"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000024"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000025"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000026"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000027"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000028"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000029"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000030"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000031"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000032"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000033"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000034"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000035"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000036"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000037"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000038"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000039"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000040"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000041"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000042"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000043"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000044"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000045"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000046"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000047"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000048"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0001-000000000001"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0001-000000000002"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0001-000000000003"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0001-000000000004"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0002-000000000001"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0002-000000000002"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0002-000000000003"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0002-000000000004"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0003-000000000001"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0003-000000000002"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0003-000000000003"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0003-000000000004"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0004-000000000001"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0004-000000000002"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0004-000000000003"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0004-000000000004"));

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000001"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000001"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Hạt giống cà chua bi F1 sinh trưởng mạnh", "Ngâm hạt trong nước ấm 2 sôi 3 lạnh khoảng 4 tiếng, sau đó ủ khăn ẩm." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000002"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000001"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Xà lách thủy canh hoặc thổ canh", "Gieo trực tiếp lên giá thể ẩm, không cần ngâm ủ." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000003"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000001"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Dưa lưới ruột cam Nhật Bản", "Gieo hạt vào bầu ươm, giữ ẩm liên tục trong 3 ngày." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000004"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000002"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Đất chuyên trồng rau ăn lá", "Đổ trực tiếp vào chậu và gieo hạt, không cần trộn thêm phân." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000005"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000002"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Mụn dừa ép bánh chuyên dùng ươm hạt", "Ngâm 1 bánh mụn dừa với 5 lít nước sạch trong 15 phút." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000006"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000002"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Đất chuyên trồng sen đá, bonsai", "Trộn chung với đá Perlite theo tỷ lệ 7:3 để tăng độ thoát nước." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000007"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000003"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Phân hữu cơ vi sinh trùn quế 100%", "Bón lót 1 lớp mỏng 2cm dưới đáy chậu hoặc bón thúc 2 tuần/lần." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000008"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000003"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Kích rễ, dưỡng hoa cho hoa hồng, lan", "Pha 10ml dịch chuối với 1 lít nước, tưới gốc định kỳ 7 ngày 1 lần." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000009"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000004"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Chậu nhựa có màng lưới lót đáy chống ngập", "Lắp lưới nhựa cách đáy 2cm trước khi đổ đất vào trồng." });

            migrationBuilder.UpdateData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000010"),
                columns: new[] { "CategoryId", "CreatedProduct", "Description", "UsageInstruction" },
                values: new object[] { new Guid("22222222-0000-0000-0000-000000000004"), new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "Bình nhựa tưới cây có bơm áp lực tay", "Bơm nén khí 10-15 lần trước khi bóp cò tưới, xả khí sau khi dùng." });
        }
    }
}
