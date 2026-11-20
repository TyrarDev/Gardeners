using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace GardenersCleanArchitecture.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class v102 : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Dọn dẹp sạch sẽ dữ liệu seed cũ theo đúng thứ tự phụ thuộc khóa ngoại
            migrationBuilder.Sql(@"
                DELETE FROM ""OrderDetails"";
                DELETE FROM ""ProductPriceHistories"";
                DELETE FROM ""ProductVariants"";
                DELETE FROM ""ComboItems"";
                DELETE FROM ""ProductReviews"";
                DELETE FROM ""Products"";
                DELETE FROM ""Categories"";
                DELETE FROM ""Users"";
                DELETE FROM ""Roles"";
                DELETE FROM ""Vouchers"";
            ");
            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0000-000000000001"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0000-000000000003"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("22222222-0000-0000-0000-000000000004"));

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
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("33333333-0000-0000-0000-000000000001"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("33333333-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("33333333-0000-0000-0000-000000000003"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("33333333-0000-0000-0000-000000000004"));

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
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("11111111-0000-0000-0000-000000000001"));

            migrationBuilder.DeleteData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("11111111-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000001"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000002"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000003"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000004"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000005"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000006"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000007"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000008"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000009"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("44444444-0000-0000-0000-000000000010"));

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

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Name", "ParentCategoryId", "ParentId" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-701c-8371-a7620387d607"), "Rau gia vị & Thảo mộc", null, new Guid("01941f29-7c00-763d-8569-8224c03fe008") },
                    { new Guid("01941f29-7c00-7176-96e8-312bc48d1d67"), "Hoa & Cây kiểng", null, new Guid("01941f29-7c00-763d-8569-8224c03fe008") },
                    { new Guid("01941f29-7c00-71e4-ba35-a8a92511886d"), "Đất sạch hữu cơ vi sinh", null, new Guid("01941f29-7c00-74d8-9e8d-60cd4d8b0233") },
                    { new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"), "Chậu thông minh & Khay ươm", null, new Guid("01941f29-7c00-757c-8882-9aef87c1b277") },
                    { new Guid("01941f29-7c00-737d-a8c9-9468e6e463ab"), "Giá thể sen đá & Bonsai", null, new Guid("01941f29-7c00-74d8-9e8d-60cd4d8b0233") },
                    { new Guid("01941f29-7c00-74d8-9e8d-60cd4d8b0233"), "Đất trồng & Giá thể", null, null },
                    { new Guid("01941f29-7c00-757c-8882-9aef87c1b277"), "Chậu & Dụng cụ", null, null },
                    { new Guid("01941f29-7c00-75ce-90d4-d81eae65ec03"), "Mụn & Xơ dừa xử lý", null, new Guid("01941f29-7c00-74d8-9e8d-60cd4d8b0233") },
                    { new Guid("01941f29-7c00-75fe-996e-c05a2d9d8860"), "Đá khoáng Perlite & Pumice", null, new Guid("01941f29-7c00-74d8-9e8d-60cd4d8b0233") },
                    { new Guid("01941f29-7c00-763d-8569-8224c03fe008"), "Hạt giống", null, null },
                    { new Guid("01941f29-7c00-767e-afca-d2cb9eb69efa"), "Thuốc sinh học & Dầu Neem", null, new Guid("01941f29-7c00-7983-83a6-37c9961f62ed") },
                    { new Guid("01941f29-7c00-76a9-835c-0bcc807bc5b1"), "Chậu đất nung Terracotta", null, new Guid("01941f29-7c00-757c-8882-9aef87c1b277") },
                    { new Guid("01941f29-7c00-7707-8725-f29749cfc816"), "Củ & Quả", null, new Guid("01941f29-7c00-763d-8569-8224c03fe008") },
                    { new Guid("01941f29-7c00-78ab-aa28-c03a9fef9109"), "Phân bón lá & Dịch chuối", null, new Guid("01941f29-7c00-7983-83a6-37c9961f62ed") },
                    { new Guid("01941f29-7c00-794a-b263-fcb97250b1bf"), "Rau ăn lá", null, new Guid("01941f29-7c00-763d-8569-8224c03fe008") },
                    { new Guid("01941f29-7c00-7983-83a6-37c9961f62ed"), "Phân bón & Thuốc", null, null },
                    { new Guid("01941f29-7c00-79ae-b421-292ec723c1a4"), "Phân tan chậm thông minh", null, new Guid("01941f29-7c00-7983-83a6-37c9961f62ed") },
                    { new Guid("01941f29-7c00-7ca8-93d3-864a877dbfce"), "Bình tưới & Dụng cụ làm vườn", null, new Guid("01941f29-7c00-757c-8882-9aef87c1b277") },
                    { new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"), "Kéo cắt cành & Tỉa nhánh", null, new Guid("01941f29-7c00-757c-8882-9aef87c1b277") },
                    { new Guid("01941f29-7c00-7e3d-a54d-5ca251c68788"), "Phân hữu cơ & Trùn quế", null, new Guid("01941f29-7c00-7983-83a6-37c9961f62ed") }
                });

            migrationBuilder.InsertData(
                table: "Roles",
                columns: new[] { "Id", "RoleName" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-7385-aad6-9db1a2e42c34"), "Admin" },
                    { new Guid("01941f29-7c00-76b4-8199-88dc92e9b026"), "Customer" }
                });

            migrationBuilder.InsertData(
                table: "Vouchers",
                columns: new[] { "Id", "Code", "DiscountType", "DiscountValue", "EndDate", "IsExpired", "MaxDiscountValue", "MinOrderValue", "StartDate" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-7423-8c69-4d1cb756e168"), "GARDEN20", "Percent", 20m, new DateTime(2029, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, 100000m, 200000m, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-78e1-a5a0-c2597237dda0"), "VUONXANH10", "Percent", 10m, new DateTime(2029, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, 50000m, 100000m, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7bf0-bfde-9e155c558f32"), "FREESHIP50K", "FixedAmount", 50000m, new DateTime(2029, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), false, 50000m, 300000m, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });

            migrationBuilder.InsertData(
                table: "Products",
                columns: new[] { "Id", "CategoryId", "CreatedProduct", "Description", "Embedding", "IsActive", "IsCombo", "Name", "UsageInstruction" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-7011-9dac-c2c6fb65589d"), new Guid("01941f29-7c00-75fe-996e-c05a2d9d8860"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đá bọt núi lửa tự nhiên giàu khoáng chất vi lượng, hạt cứng không rã mục, tạo độ tơi xốp vĩnh cửu cho chậu kiểng.", null, true, false, "Đá Pumice bọt núi lửa Thổ Nhĩ Kỳ", "Lót đáy chậu 2cm để thoát nước chống thối rễ, hoặc trộn vào giá thể sen đá tỉ lệ 30%." },
                    { new Guid("01941f29-7c00-701e-a55c-1b3f18444b0d"), new Guid("01941f29-7c00-75fe-996e-c05a2d9d8860"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Khoáng chất Silicat ngậm nước nung nở cấu trúc nhiều tầng xốp nhẹ, trao đổi ion Cation (CEC) cực cao, giữ ẩm và kích hoạt ra rễ thần tốc.", null, true, false, "Đá khoáng Vermiculite ươm mầm giữ ẩm", "Phối trộn 20-30% cùng đá Perlite và mụn dừa làm giá thể ươm hạt giống, giâm cành hoặc rải mặt chậu giữ ẩm." },
                    { new Guid("01941f29-7c00-70ab-befa-bd7ddc7a3214"), new Guid("01941f29-7c00-7ca8-93d3-864a877dbfce"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bình tưới vòi sen dáng dài Bắc Âu cổ điển bằng inox sơn tĩnh điện cao cấp, dòng nước êm dịu không làm xói đất rễ non.", null, true, false, "Bình tưới cây vòi sen inox cán dài 1.5L", "Đổ nước sạch vào bình, nghiêng nhẹ để tưới sát gốc cây treo hoặc chậu để bàn không bắn bẩn ra ngoài." },
                    { new Guid("01941f29-7c00-70c4-a47d-66b7824cff72"), new Guid("01941f29-7c00-78ab-aa28-c03a9fef9109"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chiết xuất đạm thủy phân từ cá nước ngọt bổ sung Amino Acid, giúp lá cây xanh dày mướt, đọt mập khỏe mượt mà.", null, true, false, "Đạm cá hữu cơ đậm đặc Fish Emulsion", "Pha loãng 10ml cho bình 2L nước, phun ướt đều tán lá lúc trời râm mát mỗi 7-10 ngày một lần." },
                    { new Guid("01941f29-7c00-7142-8c76-7522bb580c8d"), new Guid("01941f29-7c00-75fe-996e-c05a2d9d8860"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đá khoáng trương nở nhiệt độ cao, hạt xốp trắng vô trùng, giúp đất thông thoáng khí gấp 3 lần, rễ cây đâm tủa cực mạnh.", null, true, false, "Đá trân châu Perlite siêu nhẹ", "Trộn tỉ lệ 20% - 30% vào đất sạch hoặc mụn xơ dừa trước khi gieo trồng kiểng lá, hoa hồng." },
                    { new Guid("01941f29-7c00-7144-a23a-ac7ecbc840cc"), new Guid("01941f29-7c00-7707-8725-f29749cfc816"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Giống đậu bắp đỏ Rubi độc lạ giàu anthocyanin chống oxy hóa, quả mềm ngọt không xơ, cây kháng bệnh phấn trắng xuất sắc.", null, true, false, "Hạt giống Đậu bắp đỏ F1 siêu năng suất", "Ngâm hạt trong nước ấm 30 độ C trong 6 giờ, ủ nứt nanh rồi gieo mỗi hốc 1 hạt." },
                    { new Guid("01941f29-7c00-714d-a1cd-dc0b8647c618"), new Guid("01941f29-7c00-7e3d-a54d-5ca251c68788"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bộ 3 sản phẩm hàng đầu: 1 Chai Dịch chuối Humic 500ml kích rễ sai nụ, 1 Chai Dầu neem nguyên chất phòng trừ sâu bọ trĩ, 1 Kéo tỉa cành thép SK5 Nhật Bản.", null, true, true, "Combo Chăm Sóc Hoa Hồng & Cây Cảnh Toàn Diện", "Cắt tỉa cành tăm hoa tàn bằng kéo SK5, định kỳ 7 ngày tưới gốc dịch chuối và phun dầu neem vào chiều mát." },
                    { new Guid("01941f29-7c00-71e5-8e76-193b1dd45ad2"), new Guid("01941f29-7c00-7707-8725-f29749cfc816"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Ớt chỉ thiên quả chỉ thiên sai trĩu cành, vị cay nồng đặc trưng, kháng bệnh thán thư và xoăn ngọn lá.", null, true, false, "Hạt giống Ớt hiểm siêu cay F1", "Ủ hạt nứt nanh rồi gieo vào chậu, đặt nơi đón nhiều ánh nắng trực tiếp từ 6-8 tiếng/ngày." },
                    { new Guid("01941f29-7c00-720d-adf0-b80e03fb6e91"), new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Kéo cắt tỉa cành trợ lực thép SK5 Nhật Bản tôi cao tần sắc bén, cắt cành cứng đường kính 20mm ngọt lịm không dập cành.", null, true, false, "Kéo cắt tỉa cành cây thép Nhật SK5", "Mở chốt an toàn trước khi bấm cắt, lau sạch nhựa cây và nhỏ dầu bảo dưỡng sau mỗi lần sử dụng." },
                    { new Guid("01941f29-7c00-7364-a7f1-23a3a64826c6"), new Guid("01941f29-7c00-701c-8371-a7620387d607"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Thảo mộc hương thảo Tây Ban Nha, hương thơm tinh dầu quyến rũ đuổi muỗi, dùng ướp bò bít tết thượng hạng.", null, true, false, "Hạt giống Hương thảo Rosemary", "Dùng giá thể thoát nước nhanh (Akadama + Perlite), chỉ tưới khi đất khô hẳn, tránh úng rễ." },
                    { new Guid("01941f29-7c00-749e-9ba5-c3ad2854001a"), new Guid("01941f29-7c00-701c-8371-a7620387d607"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bạc hà Âu cay thơm the mát, pha trà thảo mộc, sinh tố detox giải nhiệt mùa hè, lan nhánh bò cực khỏe.", null, true, false, "Hạt giống Bạc hà Peppermint", "Gieo trên đất ẩm tơi xốp, ngắt ngọn tỉa cành thường xuyên để kích thích cây đâm chồi nhánh mới." },
                    { new Guid("01941f29-7c00-74a9-81ab-cd5b2d34257e"), new Guid("01941f29-7c00-794a-b263-fcb97250b1bf"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Xà lách xoăn Lollo xanh & tím nhập khẩu, lá giòn ngọt không đắng, thích hợp trồng thủy canh hoặc thổ canh ban công.", null, true, false, "Hạt giống Xà lách lolo", "Gieo trực tiếp lên giá thể ẩm, che râm 2 ngày đầu, sau đó mang ra nơi có nắng nhẹ buổi sáng." },
                    { new Guid("01941f29-7c00-74c5-a5ab-b7de631a7d2b"), new Guid("01941f29-7c00-767e-afca-d2cb9eb69efa"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Tinh dầu Neem Ấn Độ nguyên chất ép lạnh 100%, khắc tinh của bọ trĩ, nhện đỏ, rệp sáp, an toàn không độc hại.", null, true, false, "Dầu Neem nguyên chất ép lạnh Neem Oil", "Pha 5ml dầu Neem + 5ml nước rửa chén hữu cơ vào 1L nước, lắc tan thành màu sữa rồi phun đều 2 mặt lá." },
                    { new Guid("01941f29-7c00-7591-a472-1a16feabc20b"), new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trụ quấn xơ dừa tự nhiên lõi ống PVC nối dài được, hút ẩm giữ nước giúp rễ khí sinh kiểng lá Monstera bám leo phát triển lá to.", null, true, false, "Trụ xơ dừa leo giàn Monstera 80cm", "Cắm trụ thẳng đứng vào giữa chậu cây, dùng dây quấn cố định thân kiểng lá sát bề mặt xơ dừa." },
                    { new Guid("01941f29-7c00-75b1-9669-0f85ff7447d4"), new Guid("01941f29-7c00-7e3d-a54d-5ca251c68788"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân trùn quế nguyên chất 100% giàu Acid Humic, Fulvic và hệ vi sinh vật đối kháng, an toàn tuyệt đối cho rau sạch.", null, true, false, "Phân trùn quế", "Rải một lớp mỏng 1-2cm lên mặt chậu định kỳ 2 tuần/lần hoặc trộn 20% khi thay đất mới." },
                    { new Guid("01941f29-7c00-75f8-a014-67fe8afa1b60"), new Guid("01941f29-7c00-78ab-aa28-c03a9fef9109"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân bón dinh dưỡng cân đối N-P-K kết hợp vi lượng Chelate chống rụng hoa rụng trái, tan nhanh 100% không cặn.", null, true, false, "Phân bón NPK vi sinh 20-20-20 TE hòa tan", "Pha 1-2g cho 1 lít nước sạch, tưới gốc hoặc phun dưỡng lá vào giai đoạn cây chuẩn bị trổ hoa." },
                    { new Guid("01941f29-7c00-7606-b2a5-0eb3c75c979e"), new Guid("01941f29-7c00-76a9-835c-0bcc807bc5b1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu gốm đất nung nhập khẩu nung nhiệt độ cao, thành chậu xốp thoáng khí hút ẩm tự nhiên, phong cách mộc mạc châu Âu.", null, true, false, "Chậu đất nung Terracotta phong cách Vintage", "Thích hợp trồng sen đá, xương rồng, hương thảo, bonsai nhỏ để bàn làm việc hoặc kệ sách." },
                    { new Guid("01941f29-7c00-762d-92cf-1f15622a009e"), new Guid("01941f29-7c00-767e-afca-d2cb9eb69efa"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Vi sinh vật hữu ích đối kháng nấm Fusarium, Phytophthora gây vàng lá thối rễ, lở cổ rễ trên cà chua, dưa leo, hoa hồng.", null, true, false, "Chế phẩm Trichoderma kháng nấm rễ", "Hòa 20g bột với 10L nước tưới đẫm gốc cây định kỳ 15-20 ngày/lần hoặc trộn vào đất ủ phân hữu cơ." },
                    { new Guid("01941f29-7c00-7634-b123-c6c14b073f78"), new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu nhựa PP chịu nhiệt dẻo dai thiết kế ốp sát lan can hoặc tường, có móc kim loại sơn tĩnh điện và vỉ trữ nước chống tràn thông minh.", null, true, false, "Chậu treo ban công bán nguyệt gắn lan can", "Móc chắc chắn vào thanh nan lan can ban công (rộng từ 3-8cm), lót đáy chậu và trồng dạ yến thảo, dâu tây hoặc rau gia vị." },
                    { new Guid("01941f29-7c00-7646-ba70-77c2edcda589"), new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dụng cụ kiểm tra độ ẩm, độ pH và cường độ ánh sáng của đất với 2 đầu dò kép kim loại nhạy bén, hoạt động bằng nguyên lý điện hóa không cần dùng pin.", null, true, false, "Đồng hồ đo độ ẩm & pH đất 3 trong 1", "Cắm sâu 2 que kim loại khoảng 5-10cm vào đất ẩm gần vùng rễ, gạt công tắc chọn đo pH hoặc Độ ẩm để đọc chỉ số hiển thị." },
                    { new Guid("01941f29-7c00-76a5-8f74-1350bc7741b7"), new Guid("01941f29-7c00-7707-8725-f29749cfc816"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Hạt giống cà chua bi F1 giống ngọt, sai quả, quả đỏ mọng giòn tan, kháng bệnh héo xanh vi khuẩn cực tốt.", null, true, false, "Hạt giống Cà chua bi", "Ngâm hạt trong nước ấm 2 sôi 3 lạnh khoảng 4 tiếng, ủ khăn ẩm 24h trước khi gieo vào khay ươm." },
                    { new Guid("01941f29-7c00-771c-b612-6032560b6dac"), new Guid("01941f29-7c00-737d-a8c9-9468e6e463ab"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất sét nung tự nhiên vùng núi lửa Nhật Bản, cấu trúc hạt xốp cứng giữ ẩm và dưỡng chất nhưng không hề ngập úng.", null, true, false, "Đất Akadama Nhật Bản", "Dùng nguyên chất hoặc trộn với đá Pumice tỉ lệ 6:4 để trồng sen đá, xương rồng, bonsai rễ trần." },
                    { new Guid("01941f29-7c00-7762-a122-23912aa85ecc"), new Guid("01941f29-7c00-767e-afca-d2cb9eb69efa"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dung dịch hạt nano bạc đồng kích thước siêu nhỏ phá hủy màng tế bào nấm khuẩn, đặc trị thán thư, đốm lá, rỉ sắt an toàn không tồn dư hóa chất.", null, true, false, "Chế phẩm Nano Bạc đồng trị nấm khuẩn sinh học", "Pha 15-20ml cho bình 2L nước, phun ướt đều 2 mặt lá vào sáng sớm hoặc chiều râm mát khi xuất hiện vết đốm bệnh." },
                    { new Guid("01941f29-7c00-7795-a3e1-cec0cb38461b"), new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu nhựa PP nguyên sinh cao cấp có vỉ thoát nước trữ nước chống úng rễ, chống tràn nước ra sàn ban công chung cư.", null, true, false, "Chậu nhựa thông minh", "Lắp lưới nhựa cách đáy chậu trước khi đổ đất, nút xả đáy có thể tháo linh hoạt khi mùa mưa nhiều." },
                    { new Guid("01941f29-7c00-779f-a49a-46da9d78bfbb"), new Guid("01941f29-7c00-78ab-aa28-c03a9fef9109"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dịch chuối ủ men vi sinh hữu cơ cô đặc bổ sung Kali hữu cơ, Kích rễ bật mầm chồi, hoa nở to thắm màu lâu tàn.", null, true, false, "Dịch chuối Humic", "Pha 10-15ml dịch chuối với 1 lít nước sạch, tưới gốc hoặc phun lá vào sáng sớm định kỳ mỗi tuần." },
                    { new Guid("01941f29-7c00-7805-98a5-bd21104010b4"), new Guid("01941f29-7c00-71e4-ba35-a8a92511886d"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất thịt phù sa phối trộn phân bò hoai mục và khoáng vi lượng, đầm rễ, thích hợp trồng hoa hồng, cây ăn trái chậu to.", null, true, false, "Đất sạch hữu cơ vi sinh MultiSoil", "Bón lót đáy chậu một lớp phân trùn quế rồi cho đất vào trồng cây, tưới đẫm nước định hình rễ." },
                    { new Guid("01941f29-7c00-785e-8192-670fb719293c"), new Guid("01941f29-7c00-737d-a8c9-9468e6e463ab"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Set trồng sen đá hoàn chỉnh: 1 Túi Đất Akadama Nhật 2L, 1 Túi Đá Pumice 2kg, 2 Chậu đất nung Terracotta Vintage và 1 Hũ phân tan chậm Osmocote Hà Lan.", null, true, true, "Combo Sen Đá & Kiểng Lá Để Bàn", "Trộn Akadama và Pumice theo tỷ lệ 1:1, trồng sen đá vào chậu đất nung, rải 5 hạt phân tan chậm quanh gốc." },
                    { new Guid("01941f29-7c00-7870-9244-4d69803a173b"), new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Gói giải pháp trọn vẹn dành cho ban công: Gồm 2 chậu thông minh trữ nước, 2 bao đất sạch Namix 20dm³, 1 túi phân trùn quế 2kg và 3 gói hạt giống rau ăn lá F1.", null, true, true, "Combo Vườn Rau Ban Công Thông Minh", "Lắp màng trữ nước dưới đáy chậu, đổ đất sạch Namix, gieo hạt giống và rải một lớp mụn dừa giữ ẩm trên cùng." },
                    { new Guid("01941f29-7c00-78a5-b6e7-f1545898cdc3"), new Guid("01941f29-7c00-75ce-90d4-d81eae65ec03"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trấu được đốt yếm khí thành than sinh học biochar, giàu Kali hữu cơ, giúp đất xốp tơi và giữ phân bón không trôi.", null, true, false, "Trấu hun nguyên cánh vô trùng", "Trộn 10-15% vào đất trồng rau, hoa kiểng hoặc rải một lớp mỏng xua đuổi ốc sên cắn lá." },
                    { new Guid("01941f29-7c00-793a-82c3-90f7b30c8448"), new Guid("01941f29-7c00-794a-b263-fcb97250b1bf"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Cải xoăn Kale khủng long giàu vitamin và khoáng chất, lá dợn sóng xanh thẫm, thu hoạch tỉa lá ăn quanh năm liên tục 6-8 tháng.", null, true, false, "Hạt giống Cải kale xoăn Khủng Long Tuscan", "Gieo trực tiếp vào khay ươm sâu 0.5cm, tưới ẩm hàng ngày. Sang chậu sau 15-20 ngày khi cây có 4 lá thật." },
                    { new Guid("01941f29-7c00-7a14-9687-b965b20f98f9"), new Guid("01941f29-7c00-794a-b263-fcb97250b1bf"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Rau muống cọng nhỏ lá tre truyền thống, giòn ngon đặc biệt khi xào tỏi hoặc nấu canh, tái sinh cắt ăn 4-5 lứa.", null, true, false, "Hạt giống Rau muống lá tre", "Ngâm hạt 3-6 giờ trong nước ấm, gieo thành từng rãnh cách nhau 10cm, bón lót phân trùn quế." },
                    { new Guid("01941f29-7c00-7ac1-971a-ad29a4eadd1e"), new Guid("01941f29-7c00-7707-8725-f29749cfc816"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dưa chuột bao tử giòn ngọt, tự thụ phấn không cần côn trùng, cho quả chùm từ nách lá, cực kỳ năng suất.", null, true, false, "Hạt giống Dưa leo baby F1", "Làm giàn leo chữ A hoặc lưới đan, tưới đủ ẩm mỗi ngày, bón thúc phân hữu cơ khi cây bắt đầu ra hoa." },
                    { new Guid("01941f29-7c00-7ac5-8d74-9852f5fe6739"), new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Khay ươm hạt nhựa PET đen dẻo dai tái sử dụng nhiều mùa, lỗ thoát nước đáy chuẩn giúp bầu rễ thông thoáng.", null, true, false, "Khay ươm hạt giống 50 lỗ nhựa dẻo", "Cho mụn dừa hoặc đất tribat vào từng lỗ, gieo 1-2 hạt mỗi ô rồi tưới phun sương ẩm đều khay." },
                    { new Guid("01941f29-7c00-7af7-8686-53328313da8c"), new Guid("01941f29-7c00-79ae-b421-292ec723c1a4"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân bón thông minh bọc màng polymer tan chậm có kiểm soát suốt 6 tháng, phóng thích dưỡng chất đều đặn theo nhiệt độ.", null, true, false, "Phân tan chậm Osmocote Hà Lan 14-14-14", "Rải 5-10 hạt quanh gốc chậu sen đá hoặc vùi 1 muỗng cà phê dưới mép chậu kiểng lá, tưới nước bình thường." },
                    { new Guid("01941f29-7c00-7b51-90ef-821b1110838e"), new Guid("01941f29-7c00-71e4-ba35-a8a92511886d"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất sạch hữu cơ chuyên trồng rau ăn lá phối trộn mụn dừa, trùn quế, vỏ trấu hun và vi sinh vật đối kháng Trichoderma.", null, true, false, "Đất sạch Namix", "Đổ trực tiếp vào khay chậu và gieo hạt, không cần pha trộn thêm bất kỳ loại phân lót nào." },
                    { new Guid("01941f29-7c00-7c47-bd26-64ba229111e8"), new Guid("01941f29-7c00-75fe-996e-c05a2d9d8860"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Rêu dớn trắng tự nhiên nhập khẩu Chile sợi dài xốp, tiệt trùng sạch mầm bệnh, giữ ẩm tối đa và kháng khuẩn tự nhiên cho rễ lan & kiểng lá.", null, true, false, "Dớn trắng Chi-lê Sphagnum Moss cao cấp", "Ngâm nước sạch 10-15 phút để dớn nở phồng, vắt ráo rồi quấn bầu rễ lan, lót đáy chậu hoặc bọc trụ trèo Monstera." },
                    { new Guid("01941f29-7c00-7c7b-9a8e-dcbda4d80c88"), new Guid("01941f29-7c00-794a-b263-fcb97250b1bf"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Cải ngọt bẹ xanh dày cọng, sinh trưởng siêu nhanh 25-30 ngày thu hoạch, vị ngọt thanh không xơ.", null, true, false, "Hạt giống Cải ngọt F1", "Gieo sạ thưa trên bề mặt đất sạch Namix, tưới nước 2 lần/ngày sáng sớm và chiều mát." },
                    { new Guid("01941f29-7c00-7cb7-8166-dbbf943e6897"), new Guid("01941f29-7c00-7e3d-a54d-5ca251c68788"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân dơi hoang dã sấy khô tiệt trùng giàu Lân tự nhiên (P2O5 > 10%) và vi lượng quý, giúp kích rễ cực mạnh, thúc hoa sai quả ngọt và bền màu.", null, true, false, "Phân dơi hữu cơ sấy khô nguyên chất", "Bón lót 50g/gốc hoặc rải 1 muỗng canh quanh rìa chậu mỗi 20 ngày/lần, tưới nước sau khi bón." },
                    { new Guid("01941f29-7c00-7cca-ae59-c4a884011ae3"), new Guid("01941f29-7c00-7176-96e8-312bc48d1d67"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Hướng dương lùn trồng chậu để bàn cao 35-45cm, bông to màu vàng rực rỡ, nở bền đẹp đón Tết và trang trí nhà.", null, true, false, "Hạt giống Hoa hướng dương lùn", "Mỗi chậu trồng 1-2 cây, bón bổ sung phân NPK tan chậm khi cây bắt đầu hình thành nụ hoa chính." },
                    { new Guid("01941f29-7c00-7ce3-82b9-6a50a931665a"), new Guid("01941f29-7c00-7e3d-a54d-5ca251c68788"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân bò ủ hoai mục bằng chế phẩm sinh học loại bỏ cỏ dại mầm bệnh, tơi xốp giàu mùn hữu cơ tái sinh đất bạc màu.", null, true, false, "Phân bò vi sinh đã qua xử lý hoai mục", "Trộn 15-20% vào đất trồng hoặc xới nhẹ quanh gốc cây ăn quả, bón 1-2 bát con mỗi gốc." },
                    { new Guid("01941f29-7c00-7cfa-9c79-ec66e90b5c29"), new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bộ dụng cụ gồm xẻng xúc đất, cào xới đất và mũi chỉ nhổ cỏ bằng Inox 304 không gỉ sét, cán gỗ sồi cầm êm đầm tay.", null, true, false, "Bộ 3 dụng cụ làm vườn mini Inox cán gỗ", "Dùng sang chậu, xới xáo đất bề mặt và bón phân cho chậu cây cảnh ban công căn hộ tiện lợi." },
                    { new Guid("01941f29-7c00-7dac-ab6d-5ad163c160fd"), new Guid("01941f29-7c00-7707-8725-f29749cfc816"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dưa lưới ruột cam giống F1 Nhật Bản, vân lưới dày đẹp, độ ngọt Brix > 14%, hương thơm ngào ngạt.", null, true, false, "Hạt giống Dưa lưới", "Gieo hạt vào bầu ươm viên nén, tưới ẩm vừa đủ, bấm ngọn giữ nhánh chính khi cây leo giàn đạt 1m." },
                    { new Guid("01941f29-7c00-7de2-8544-e236327a2eb7"), new Guid("01941f29-7c00-7ca8-93d3-864a877dbfce"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bình tưới cây có bơm nén khí áp lực tay, đầu vòi đồng điều chỉnh tia phun sương mịn hoặc tia nước xa 5 mét.", null, true, false, "Bình xịt phun sương 2L", "Bơm piston 10-15 lần để nén áp lực, khóa cò tự động rảnh tay khi phun tưới diện tích rộng." },
                    { new Guid("01941f29-7c00-7e45-9ebf-fdc53befbe67"), new Guid("01941f29-7c00-75ce-90d4-d81eae65ec03"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Mụn dừa ép bánh tiện lợi được rửa sạch chất Tannin và Lignin gây chát, EC < 0.5mS/cm, xốp mềm giữ ẩm tối ưu.", null, true, false, "Mụn dừa đã xử lý Chát", "Ngâm 1 bánh mụn dừa với 4-5 lít nước sạch trong 10-15 phút, bánh sẽ nở bung gấp 5-6 lần." },
                    { new Guid("01941f29-7c00-7e6d-9c3a-db81b4bd38f8"), new Guid("01941f29-7c00-7707-8725-f29749cfc816"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dâu tây đỏ F1 Tochiotome Nhật Bản ngọt thơm, quả to đều mọng nước, sinh trưởng khỏe, chịu nhiệt tốt thích hợp trồng chậu ban công.", null, true, false, "Hạt giống Dâu tây đỏ F1 Nhật Bản", "Ngâm hạt trong nước ấm 4 tiếng, ủ ngăn mát tủ lạnh 3 ngày kích nảy mầm trước khi gieo vào giá thể ẩm mịn." },
                    { new Guid("01941f29-7c00-7ef5-a7ee-e26a78fe979a"), new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Trọn gói trồng dâu tây sai trĩu quả: 2 Chậu treo bán nguyệt ban công, 1 Gói hạt giống dâu tây đỏ F1 Nhật Bản Tochiotome, 1 Bao đất Namix chuyên quả mọng và 1 Hũ phân dơi hữu cơ 500g.", null, true, true, "Combo Tự Tay Trồng Dâu Tây Ban Công", "Đổ đất Namix vào 2 chậu bán nguyệt, gieo hạt giống dâu tây đã kích mầm, bón lót 1 thìa phân dơi và treo lên lan can ngập tràn ánh nắng." },
                    { new Guid("01941f29-7c00-7f0b-a3ef-2d4d345c011c"), new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bộ phụ kiện định hình thân cây gồm 50 kẹp nhựa mở nhanh và 50 sợi dây thít cốt nhựa bọc kẽm uốn dẻo, cố định cành cà chua, hoa hồng vào giàn leo.", null, true, false, "Bộ kẹp dây leo & Dây thít làm vườn 100 cái", "Bóp nhẹ khóa kẹp để ôm gọn cành cây vào cọc chống hoặc trụ giàn, không siết chặt làm tổn thương thân mềm." },
                    { new Guid("01941f29-7c00-7f4c-8ff1-6545dcaf71f9"), new Guid("01941f29-7c00-737d-a8c9-9468e6e463ab"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Vỏ thông tự nhiên đã qua sấy nhiệt độ cao diệt trừ nấm mốc sâu bọ, chứa resin tự nhiên giúp kháng khuẩn rễ lan.", null, true, false, "Vỏ thông Eco Bark khử trùng", "Ngâm nước 30 phút trước khi vào chậu hoa lan hoặc rải mặt chậu Monstera giữ ẩm thẩm mỹ." }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "Address", "Avatar", "Created", "Email", "FacebookId", "FullName", "GoogleId", "IsActive", "IsDisable", "Password", "Phone", "RoleId", "TwoStep", "ZaloId" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-73da-a3a2-071b4dc7d552"), "Bình Thủy, Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "tranthib@gmail.com", null, "Trần Thị B", null, true, false, "hashed_password_here", "0912345678", new Guid("01941f29-7c00-76b4-8199-88dc92e9b026"), false, null },
                    { new Guid("01941f29-7c00-74fb-b176-b0912fe5cf43"), "Cái Răng, Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "lehoangc@gmail.com", null, "Lê Hoàng C", null, true, false, "hashed_password_here", "0933334444", new Guid("01941f29-7c00-76b4-8199-88dc92e9b026"), false, null },
                    { new Guid("01941f29-7c00-7c1a-b9a2-4fb9ed882563"), "Ninh Kiều, Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "nguyenvana@gmail.com", null, "Nguyễn Văn A", null, true, false, "hashed_password_here", "0987654321", new Guid("01941f29-7c00-76b4-8199-88dc92e9b026"), false, null },
                    { new Guid("01941f29-7c00-7de8-b90f-2fbfcea46a97"), "Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@gardeners.vn", null, "Quản trị viên", null, true, false, "hashed_password_here", "0901234567", new Guid("01941f29-7c00-7385-aad6-9db1a2e42c34"), false, null }
                });

            migrationBuilder.InsertData(
                table: "ProductVariants",
                columns: new[] { "Id", "OriginalPrice", "Price", "ProductId", "SKU", "Status", "StockQuantity", "VariantName" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-7019-bbb5-c40fe56022c2"), 199000m, 165000m, new Guid("01941f29-7c00-7646-ba70-77c2edcda589"), "DC-DO-PH-PRO", 1, 50, "Bản cao cấp kim loại mạ vàng" },
                    { new Guid("01941f29-7c00-7026-8a6d-b4f5398b4f0d"), 200000m, 165000m, new Guid("01941f29-7c00-70ab-befa-bd7ddc7a3214"), "DC-BT-BAC", 1, 55, "Màu Bạc Inox bóng" },
                    { new Guid("01941f29-7c00-7093-9aed-13ccc7176e43"), 95000m, 79000m, new Guid("01941f29-7c00-7606-b2a5-0eb3c75c979e"), "DC-TRC-22CM", 1, 90, "Đường kính 22cm kèm đĩa lót" },
                    { new Guid("01941f29-7c00-709f-8762-5eaa7e5a8725"), 55000m, 45000m, new Guid("01941f29-7c00-749e-9ba5-c3ad2854001a"), "CAY-BH-CHAU", 1, 70, "Chậu cây con ươm sẵn" },
                    { new Guid("01941f29-7c00-70b4-81dd-eb845f553078"), 230000m, 190000m, new Guid("01941f29-7c00-7e6d-9c3a-db81b4bd38f8"), "HG-DT-100H", 1, 65, "Gói 100 hạt F1" },
                    { new Guid("01941f29-7c00-715c-9a49-59f0408e80a2"), 80000m, 68000m, new Guid("01941f29-7c00-7805-98a5-bd21104010b4"), "DS-MLS-20L", 1, 130, "Bao 20dm³" },
                    { new Guid("01941f29-7c00-717b-992c-6d020a1a2257"), 40000m, 32000m, new Guid("01941f29-7c00-7ac1-971a-ad29a4eadd1e"), "HG-DLC-20H", 1, 180, "Gói 20 hạt F1" },
                    { new Guid("01941f29-7c00-7186-bd41-8cd0e34a4124"), 38000m, 30000m, new Guid("01941f29-7c00-7cca-ae59-c4a884011ae3"), "HG-HD-15H", 1, 160, "Gói 15 hạt" },
                    { new Guid("01941f29-7c00-71a8-b70f-d56b020223df"), 290000m, 240000m, new Guid("01941f29-7c00-70c4-a47d-66b7824cff72"), "PB-DC-2L", 1, 50, "Can 2L gia đình" },
                    { new Guid("01941f29-7c00-71af-81da-6b89c268c9dc"), 160000m, 135000m, new Guid("01941f29-7c00-793a-82c3-90f7b30c8448"), "HG-KL-10G", 1, 75, "Gói 10g (~2000 hạt)" },
                    { new Guid("01941f29-7c00-71e7-a949-a83b24abeada"), 50000m, 42000m, new Guid("01941f29-7c00-75f8-a014-67fe8afa1b60"), "PB-NPK-250G", 1, 170, "Hũ 250g" },
                    { new Guid("01941f29-7c00-7228-8b3e-0b6618d9ca08"), 310000m, 260000m, new Guid("01941f29-7c00-7762-a122-23912aa85ecc"), "TB-NANO-500ML", 1, 45, "Chai 500ml siêu tiết kiệm" },
                    { new Guid("01941f29-7c00-7230-b646-16c8e895c731"), 65000m, 55000m, new Guid("01941f29-7c00-7cb7-8166-dbbf943e6897"), "PB-DOI-500G", 1, 100, "Túi 500g nguyên chất" },
                    { new Guid("01941f29-7c00-728b-a6dd-ef49a757d678"), 105000m, 85000m, new Guid("01941f29-7c00-7144-a23a-ac7ecbc840cc"), "HG-DB-20G", 1, 70, "Gói 20g (~250 hạt)" },
                    { new Guid("01941f29-7c00-72bc-82a0-5fbecbdcaa9f"), 390000m, 340000m, new Guid("01941f29-7c00-7c47-bd26-64ba229111e8"), "GT-DON-1KG", 1, 40, "Bánh ép 1kg (Nở 80L)" },
                    { new Guid("01941f29-7c00-72be-b264-81c98f407dc1"), 98000m, 82000m, new Guid("01941f29-7c00-762d-92cf-1f15622a009e"), "TB-TRI-1KG", 1, 100, "Túi 1kg vi sinh đối kháng" },
                    { new Guid("01941f29-7c00-72e2-b96a-eab395300c6b"), 90000m, 75000m, new Guid("01941f29-7c00-74c5-a5ab-b7de631a7d2b"), "TB-NEEM-100ML", 1, 160, "Chai 100ml đậm đặc" },
                    { new Guid("01941f29-7c00-72e5-9486-250adc2e4484"), 35000m, 28000m, new Guid("01941f29-7c00-7144-a23a-ac7ecbc840cc"), "HG-DB-5G", 1, 130, "Gói 5g (~60 hạt)" },
                    { new Guid("01941f29-7c00-72e5-96c4-35d68bad9022"), 55000m, 45000m, new Guid("01941f29-7c00-762d-92cf-1f15622a009e"), "TB-TRI-500G", 1, 190, "Gói 500g bột hòa nước" },
                    { new Guid("01941f29-7c00-7328-8bf1-afc7c89fdb59"), 150000m, 125000m, new Guid("01941f29-7c00-75b1-9669-0f85ff7447d4"), "PB-TQ-10KG", 1, 85, "Bao 10kg nguyên chất" },
                    { new Guid("01941f29-7c00-7339-9340-794a3fe1d698"), 210000m, 180000m, new Guid("01941f29-7c00-7dac-ab6d-5ad163c160fd"), "HG-DL-50H", 1, 50, "Gói 50 hạt F1" },
                    { new Guid("01941f29-7c00-734c-979f-479403833b4b"), 640000m, 520000m, new Guid("01941f29-7c00-7870-9244-4d69803a173b"), "CB-VR-4C", 1, 35, "Combo Đầy Đủ 4 Chậu Kèm Bình Tưới" },
                    { new Guid("01941f29-7c00-7356-96d5-b305ca1a108c"), 95000m, 78000m, new Guid("01941f29-7c00-7a14-9687-b965b20f98f9"), "HG-RM-500G", 1, 140, "Gói 500g" },
                    { new Guid("01941f29-7c00-7357-be44-96c124245fa4"), 90000m, 75000m, new Guid("01941f29-7c00-7795-a3e1-cec0cb38461b"), "DC-CN-L", 1, 120, "Size 65x25x20cm" },
                    { new Guid("01941f29-7c00-737b-b126-9ac18ed5007e"), 58000m, 48000m, new Guid("01941f29-7c00-7ef5-a7ee-e26a78fe979a"), "HG-DT-20H", 1, 110, "Gói 20 hạt F1" },
                    { new Guid("01941f29-7c00-738d-8ccf-88871f6cd83c"), 55000m, 45000m, new Guid("01941f29-7c00-7011-9dac-c2c6fb65589d"), "GT-PUM-2KG", 1, 175, "Túi 2kg hạt 3-6mm" },
                    { new Guid("01941f29-7c00-73aa-b0ca-3690feb5cf11"), 35000m, 28000m, new Guid("01941f29-7c00-71e5-8e76-193b1dd45ad2"), "HG-OT-1G", 1, 190, "Gói 1g (~50 hạt)" },
                    { new Guid("01941f29-7c00-73b7-b6cf-c01ddf5c77d0"), 55000m, 45000m, new Guid("01941f29-7c00-701e-a55c-1b3f18444b0d"), "GT-VER-5L", 1, 120, "Túi 5 Lít (Size 3-6mm)" },
                    { new Guid("01941f29-7c00-7423-bf11-304a6f87c420"), 230000m, 195000m, new Guid("01941f29-7c00-7cb7-8166-dbbf943e6897"), "PB-DOI-2KG", 1, 60, "Túi 2kg tiết kiệm" },
                    { new Guid("01941f29-7c00-7431-9803-505436cc105f"), 120000m, 95000m, new Guid("01941f29-7c00-78a5-b6e7-f1545898cdc3"), "GT-TH-50L", 1, 70, "Bao 50L" },
                    { new Guid("01941f29-7c00-7452-9d89-3d74caf53c59"), 45000m, 38000m, new Guid("01941f29-7c00-793a-82c3-90f7b30c8448"), "HG-KL-2G", 1, 140, "Gói 2g (~400 hạt)" },
                    { new Guid("01941f29-7c00-7472-851f-d0c75ebf14b3"), 195000m, 160000m, new Guid("01941f29-7c00-74c5-a5ab-b7de631a7d2b"), "TB-NEEM-250ML", 1, 80, "Chai 250ml kèm chất nhũ hóa" },
                    { new Guid("01941f29-7c00-749c-8029-527dcf4ecd5a"), 100000m, 80000m, new Guid("01941f29-7c00-7ac5-8d74-9852f5fe6739"), "DC-KHAY-10K", 1, 110, "Xấp 10 khay tặng kèm que cắm" },
                    { new Guid("01941f29-7c00-74be-ba9e-0fef55427e61"), 145000m, 120000m, new Guid("01941f29-7c00-7142-8c76-7522bb580c8d"), "GT-PER-20L", 1, 95, "Bao 20L tiết kiệm" },
                    { new Guid("01941f29-7c00-74d8-a8f8-df5c7c499953"), 45000m, 35000m, new Guid("01941f29-7c00-7606-b2a5-0eb3c75c979e"), "DC-TRC-15CM", 1, 160, "Đường kính 15cm" },
                    { new Guid("01941f29-7c00-75db-a9be-55be43d3d9fe"), 70000m, 55000m, new Guid("01941f29-7c00-7591-a472-1a16feabc20b"), "DC-TRU-80CM", 1, 120, "Cây đơn 80cm" },
                    { new Guid("01941f29-7c00-75e9-b6e0-a33909ca143b"), 310000m, 245000m, new Guid("01941f29-7c00-714d-a1cd-dc0b8647c618"), "CB-HH-3M", 1, 80, "Bộ Combo 3 Món Chăm Sóc" },
                    { new Guid("01941f29-7c00-7621-80dd-e45f76e2cddb"), 42000m, 35000m, new Guid("01941f29-7c00-7142-8c76-7522bb580c8d"), "GT-PER-5L", 1, 220, "Túi 5L tiện dụng" },
                    { new Guid("01941f29-7c00-7623-a68b-2ca7dff374ad"), 230000m, 195000m, new Guid("01941f29-7c00-7f4c-8ff1-6545dcaf71f9"), "GT-VT-15L", 1, 50, "Bao 15L hạt 15-25mm" },
                    { new Guid("01941f29-7c00-7628-994d-fcc7583fe932"), 55000m, 45000m, new Guid("01941f29-7c00-7795-a3e1-cec0cb38461b"), "DC-CN-M", 1, 180, "Size 48x20x16cm" },
                    { new Guid("01941f29-7c00-7631-acdf-4815fcfa55f8"), 45000m, 38000m, new Guid("01941f29-7c00-7364-a7f1-23a3a64826c6"), "HG-HT-20H", 1, 110, "Gói 20 hạt" },
                    { new Guid("01941f29-7c00-7633-97c4-8edd9a57f851"), 190000m, 165000m, new Guid("01941f29-7c00-7b51-90ef-821b1110838e"), "DS-NMX-50L", 1, 60, "Bao 50dm³ (~25kg)" },
                    { new Guid("01941f29-7c00-763a-bdb4-1dde59069212"), 150000m, 120000m, new Guid("01941f29-7c00-7cfa-9c79-ec66e90b5c29"), "DC-B3-PRO", 1, 80, "Bộ 3 món Inox 304 cao cấp" },
                    { new Guid("01941f29-7c00-7656-8a9f-5b3099d8a399"), 175000m, 150000m, new Guid("01941f29-7c00-701e-a55c-1b3f18444b0d"), "GT-VER-20L", 1, 50, "Bao 20 Lít (Size 3-6mm)" },
                    { new Guid("01941f29-7c00-7670-aaa3-01118538142e"), 80000m, 68000m, new Guid("01941f29-7c00-7634-b123-c6c14b073f78"), "DC-CTR-REU", 1, 100, "Chậu màu Xanh Rêu + Móc" },
                    { new Guid("01941f29-7c00-767e-a143-301429dcf9be"), 140000m, 115000m, new Guid("01941f29-7c00-7ce3-82b9-6a50a931665a"), "PB-BO-25L", 1, 80, "Bao 25dm³ (~15kg)" },
                    { new Guid("01941f29-7c00-76b9-845f-c7b0198a317d"), 36000m, 30000m, new Guid("01941f29-7c00-75b1-9669-0f85ff7447d4"), "PB-TQ-2KG", 1, 250, "Túi 2kg vi sinh" },
                    { new Guid("01941f29-7c00-76be-82ca-38ea3288c87e"), 85000m, 65000m, new Guid("01941f29-7c00-7cfa-9c79-ec66e90b5c29"), "DC-B3-STD", 1, 150, "Bộ 3 món tiêu chuẩn" },
                    { new Guid("01941f29-7c00-76cb-9cc2-1f54ce1de6a6"), 150000m, 125000m, new Guid("01941f29-7c00-7ac1-971a-ad29a4eadd1e"), "HG-DLC-100H", 1, 85, "Gói 100 hạt F1" },
                    { new Guid("01941f29-7c00-7745-be4f-143e95efa233"), 90000m, 75000m, new Guid("01941f29-7c00-75f8-a014-67fe8afa1b60"), "PB-NPK-500G", 1, 90, "Hũ 500g" },
                    { new Guid("01941f29-7c00-774c-bf4b-2030ced9258a"), 90000m, 75000m, new Guid("01941f29-7c00-7762-a122-23912aa85ecc"), "TB-NANO-100ML", 1, 110, "Chai 100ml đậm đặc" },
                    { new Guid("01941f29-7c00-7760-8bd7-596fd7aa32de"), 130000m, 100000m, new Guid("01941f29-7c00-7591-a472-1a16feabc20b"), "DC-TRU-2C", 1, 70, "Combo 2 cây kèm dây buộc" },
                    { new Guid("01941f29-7c00-776d-a551-1624bb7d80f1"), 75000m, 65000m, new Guid("01941f29-7c00-7c47-bd26-64ba229111e8"), "GT-DON-150G", 1, 95, "Gói ép 150g (Nở 12L)" },
                    { new Guid("01941f29-7c00-7794-bb99-1f694d8c0156"), 55000m, 45000m, new Guid("01941f29-7c00-7dac-ab6d-5ad163c160fd"), "HG-DL-10H", 1, 120, "Gói 10 hạt F1" },
                    { new Guid("01941f29-7c00-77bc-8571-ce8ffb16611c"), 140000m, 115000m, new Guid("01941f29-7c00-7646-ba70-77c2edcda589"), "DC-DO-PH-STD", 1, 85, "Bản tiêu chuẩn 3 trong 1" },
                    { new Guid("01941f29-7c00-780c-840f-f3aabb37fff1"), 115000m, 95000m, new Guid("01941f29-7c00-71e5-8e76-193b1dd45ad2"), "HG-OT-5G", 1, 75, "Gói 5g" },
                    { new Guid("01941f29-7c00-7810-8ab8-ef6c58c663c4"), 58000m, 48000m, new Guid("01941f29-7c00-7f4c-8ff1-6545dcaf71f9"), "GT-VT-3L", 1, 140, "Túi 3L hạt 10-15mm" },
                    { new Guid("01941f29-7c00-7842-b0d0-a10353dc1335"), 165000m, 135000m, new Guid("01941f29-7c00-720d-adf0-b80e03fb6e91"), "DC-KEO-CONG", 1, 140, "Lưỡi cong trợ lực" },
                    { new Guid("01941f29-7c00-7894-8676-b9db1524bb85"), 65000m, 55000m, new Guid("01941f29-7c00-771c-b612-6032560b6dac"), "GT-AKA-2L", 1, 110, "Túi 2L hạt trung" },
                    { new Guid("01941f29-7c00-78b3-8adb-e94e62afb1da"), 30000m, 25000m, new Guid("01941f29-7c00-7e45-9ebf-fdc53befbe67"), "GT-MD-500G", 1, 300, "Bánh nén 500g (nở 5L)" },
                    { new Guid("01941f29-7c00-78ca-a492-52a890f359e7"), 340000m, 290000m, new Guid("01941f29-7c00-771c-b612-6032560b6dac"), "GT-AKA-14L", 1, 35, "Bao 14L nhập khẩu" },
                    { new Guid("01941f29-7c00-7900-98e0-0df83ae69d5a"), 260000m, 220000m, new Guid("01941f29-7c00-7e45-9ebf-fdc53befbe67"), "GT-MD-10B", 1, 40, "Thùng 10 bánh nén" },
                    { new Guid("01941f29-7c00-7905-9f7d-551ed6e07e52"), 35000m, 29000m, new Guid("01941f29-7c00-749e-9ba5-c3ad2854001a"), "HG-BH-30H", 1, 130, "Gói 30 hạt" },
                    { new Guid("01941f29-7c00-7950-8a8c-8ae0c150ef92"), 90000m, 75000m, new Guid("01941f29-7c00-74a9-81ab-cd5b2d34257e"), "HG-XL-20G", 1, 90, "Gói 20g" },
                    { new Guid("01941f29-7c00-79b1-8352-9c660ff64869"), 350000m, 285000m, new Guid("01941f29-7c00-7870-9244-4d69803a173b"), "CB-VR-2C", 1, 60, "Combo Cơ Bản 2 Chậu" },
                    { new Guid("01941f29-7c00-79fd-a038-8968ea9a7fad"), 78000m, 65000m, new Guid("01941f29-7c00-779f-a49a-46da9d78bfbb"), "PB-DC-500ML", 1, 140, "Chai 500ml" },
                    { new Guid("01941f29-7c00-7a1b-9f4e-9287b6a8fd48"), 130000m, 110000m, new Guid("01941f29-7c00-7de2-8544-e236327a2eb7"), "DC-BX-3L", 1, 45, "Bình 3L áp suất cao" },
                    { new Guid("01941f29-7c00-7a42-bb90-6dbb5834f6f2"), 80000m, 65000m, new Guid("01941f29-7c00-7c7b-9a8e-dcbda4d80c88"), "HG-CN-100G", 1, 120, "Gói 100g" },
                    { new Guid("01941f29-7c00-7a4f-87f3-278c69cfc137"), 250000m, 210000m, new Guid("01941f29-7c00-720d-adf0-b80e03fb6e91"), "DC-KEO-TITAN", 1, 60, "Lưỡi thẳng mạ Titan vàng" },
                    { new Guid("01941f29-7c00-7a5d-9449-9523297bea1f"), 85000m, 75000m, new Guid("01941f29-7c00-7b51-90ef-821b1110838e"), "DS-NMX-20L", 1, 100, "Bao 20dm³ (~10kg)" },
                    { new Guid("01941f29-7c00-7af2-8740-37ecf8c0bc36"), 55000m, 45000m, new Guid("01941f29-7c00-7ac5-8d74-9852f5fe6739"), "DC-KHAY-5K", 1, 200, "Xấp 5 khay 50 lỗ" },
                    { new Guid("01941f29-7c00-7b13-b7c4-5347b7fd6f82"), 235000m, 185000m, new Guid("01941f29-7c00-785e-8192-670fb719293c"), "CB-SD-2C", 1, 90, "Set Trồng 2 Cây Mini" },
                    { new Guid("01941f29-7c00-7b50-9003-5164f3de0489"), 170000m, 145000m, new Guid("01941f29-7c00-7805-98a5-bd21104010b4"), "DS-MLS-50L", 1, 60, "Bao 50dm³" },
                    { new Guid("01941f29-7c00-7b8a-b63c-34224d4df12e"), 30000m, 25000m, new Guid("01941f29-7c00-78a5-b6e7-f1545898cdc3"), "GT-TH-10L", 1, 180, "Bao 10L" },
                    { new Guid("01941f29-7c00-7b8b-9eb4-0a4065eef7f6"), 40000m, 32000m, new Guid("01941f29-7c00-7ce3-82b9-6a50a931665a"), "PB-BO-5L", 1, 200, "Bao 5dm³ (~3kg)" },
                    { new Guid("01941f29-7c00-7bdb-b644-ad8e26988bcb"), 58000m, 48000m, new Guid("01941f29-7c00-7e6d-9c3a-db81b4bd38f8"), "HG-DT-20H", 1, 110, "Gói 20 hạt F1" },
                    { new Guid("01941f29-7c00-7c35-a997-99eeb723f4d5"), 28000m, 22000m, new Guid("01941f29-7c00-7a14-9687-b965b20f98f9"), "HG-RM-100G", 1, 300, "Gói 100g" },
                    { new Guid("01941f29-7c00-7ca2-a991-051ef0e8bae5"), 50000m, 42000m, new Guid("01941f29-7c00-7f0b-a3ef-2d4d345c011c"), "DC-KEP-100C", 1, 160, "Set 50 kẹp + 50 dây thít" },
                    { new Guid("01941f29-7c00-7ca9-a937-f33a1aca5a5b"), 80000m, 68000m, new Guid("01941f29-7c00-7634-b123-c6c14b073f78"), "DC-CTR-TRANG", 1, 120, "Chậu màu Trắng Sữa + Móc" },
                    { new Guid("01941f29-7c00-7cdf-96c3-f1e986ab8885"), 90000m, 75000m, new Guid("01941f29-7c00-7de2-8544-e236327a2eb7"), "DC-BX-2L", 1, 95, "Bình 2L áp suất" },
                    { new Guid("01941f29-7c00-7cf5-8fc5-1f738c07a717"), 230000m, 190000m, new Guid("01941f29-7c00-7ef5-a7ee-e26a78fe979a"), "HG-DT-100H", 1, 65, "Gói 100 hạt F1" },
                    { new Guid("01941f29-7c00-7d37-a9b6-4187fa2b62f2"), 25000m, 20000m, new Guid("01941f29-7c00-7c7b-9a8e-dcbda4d80c88"), "HG-CN-20G", 1, 250, "Gói 20g" },
                    { new Guid("01941f29-7c00-7d3f-893d-a379552e5ca3"), 65000m, 55000m, new Guid("01941f29-7c00-7364-a7f1-23a3a64826c6"), "CAY-HT-CHAU", 1, 60, "Chậu cây con ươm sẵn" },
                    { new Guid("01941f29-7c00-7d59-9ce7-b9bcb1d5d8f4"), 100000m, 85000m, new Guid("01941f29-7c00-7cca-ae59-c4a884011ae3"), "HG-HD-50H", 1, 90, "Gói 50 hạt" },
                    { new Guid("01941f29-7c00-7d6b-823f-17283754f30c"), 140000m, 115000m, new Guid("01941f29-7c00-779f-a49a-46da9d78bfbb"), "PB-DC-1000ML", 1, 70, "Chai 1000ml" },
                    { new Guid("01941f29-7c00-7d96-927b-3473c9810ae5"), 220000m, 185000m, new Guid("01941f29-7c00-7011-9dac-c2c6fb65589d"), "GT-PUM-10KG", 1, 65, "Bao 10kg hạt 5-8mm" },
                    { new Guid("01941f29-7c00-7db3-9ffb-cb609a173677"), 85000m, 70000m, new Guid("01941f29-7c00-70c4-a47d-66b7824cff72"), "PB-DC-500ML", 1, 120, "Chai 500ml" },
                    { new Guid("01941f29-7c00-7de6-b838-a50df605a001"), 100000m, 85000m, new Guid("01941f29-7c00-7af7-8686-53328313da8c"), "PB-OSM-500G", 1, 150, "Hũ 500g hạt vàng" },
                    { new Guid("01941f29-7c00-7e49-abda-dd49160f3c92"), 30000m, 25000m, new Guid("01941f29-7c00-74a9-81ab-cd5b2d34257e"), "HG-XL-5G", 1, 200, "Gói 5g" },
                    { new Guid("01941f29-7c00-7e6d-939b-d3399fa4ed35"), 42000m, 35000m, new Guid("01941f29-7c00-76a5-8f74-1350bc7741b7"), "HG-CCB-2G", 1, 150, "Gói 2g (~50 hạt)" },
                    { new Guid("01941f29-7c00-7e9e-af31-c923e1fe8007"), 90000m, 75000m, new Guid("01941f29-7c00-7f0b-a3ef-2d4d345c011c"), "DC-KEP-200C", 1, 90, "Set 100 kẹp + 100 dây thít" },
                    { new Guid("01941f29-7c00-7f0a-a9f8-26378544a718"), 145000m, 120000m, new Guid("01941f29-7c00-76a5-8f74-1350bc7741b7"), "HG-CCB-10G", 1, 80, "Gói 10g (~250 hạt)" },
                    { new Guid("01941f29-7c00-7f5b-98cb-58489ad7baaf"), 180000m, 145000m, new Guid("01941f29-7c00-70ab-befa-bd7ddc7a3214"), "DC-BT-XANH", 1, 85, "Màu Xanh Rêu Pastel" },
                    { new Guid("01941f29-7c00-7f96-ab2f-42fcd889c054"), 185000m, 155000m, new Guid("01941f29-7c00-7af7-8686-53328313da8c"), "PB-OSM-1KG", 1, 70, "Túi 1kg tiết kiệm" },
                    { new Guid("01941f29-7c00-7fde-baa6-619e4cf5cbbc"), 410000m, 320000m, new Guid("01941f29-7c00-785e-8192-670fb719293c"), "CB-SD-4C", 1, 45, "Set Trồng 4 Cây Đầy Đủ" }
                });

            migrationBuilder.InsertData(
                table: "ProductPriceHistories",
                columns: new[] { "Id", "EndDate", "Price", "ProductVariantId", "StartDate" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-7001-87e8-f7023a574837"), null, 30000m, new Guid("01941f29-7c00-7186-bd41-8cd0e34a4124"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-700d-92d1-0fd45b06e984"), null, 68000m, new Guid("01941f29-7c00-7ca9-a937-f33a1aca5a5b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-703c-8349-b18b849f4feb"), null, 75000m, new Guid("01941f29-7c00-7e9e-af31-c923e1fe8007"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7050-b265-137075348158"), null, 220000m, new Guid("01941f29-7c00-7900-98e0-0df83ae69d5a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7060-9812-b31e6358622d"), null, 285000m, new Guid("01941f29-7c00-79b1-8352-9c660ff64869"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7068-867b-de91ca5d6ca6"), null, 190000m, new Guid("01941f29-7c00-70b4-81dd-eb845f553078"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-706d-8294-481579d9442b"), null, 75000m, new Guid("01941f29-7c00-7cdf-96c3-f1e986ab8885"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-70a3-b059-dd1c72a78713"), null, 320000m, new Guid("01941f29-7c00-7fde-baa6-619e4cf5cbbc"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-70cc-8516-a6f04ee70cae"), null, 125000m, new Guid("01941f29-7c00-7328-8bf1-afc7c89fdb59"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-711e-9668-54c6c78cd04a"), null, 240000m, new Guid("01941f29-7c00-71a8-b70f-d56b020223df"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7133-8886-4ade1c733ae6"), null, 42000m, new Guid("01941f29-7c00-71e7-a949-a83b24abeada"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7142-84be-9fe0a97fc13d"), null, 75000m, new Guid("01941f29-7c00-72e2-b96a-eab395300c6b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-71a3-a0d3-3d07e4880dcc"), null, 160000m, new Guid("01941f29-7c00-7472-851f-d0c75ebf14b3"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7216-a662-3325fa072f89"), null, 195000m, new Guid("01941f29-7c00-7423-bf11-304a6f87c420"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7228-ba37-d8b108b431bc"), null, 35000m, new Guid("01941f29-7c00-74d8-a8f8-df5c7c499953"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-724b-9f07-79ed41656fd2"), null, 260000m, new Guid("01941f29-7c00-7228-8b3e-0b6618d9ca08"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-72a2-91ab-316cabe2f8e9"), null, 30000m, new Guid("01941f29-7c00-76b9-845f-c7b0198a317d"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-72e9-a3c4-f967cb3d57ab"), null, 65000m, new Guid("01941f29-7c00-76be-82ca-38ea3288c87e"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-72ed-9422-4ab2c4dde7c6"), null, 75000m, new Guid("01941f29-7c00-774c-bf4b-2030ced9258a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-72ff-8dbd-4da93c16d954"), null, 75000m, new Guid("01941f29-7c00-7a5d-9449-9523297bea1f"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7348-bde5-0f4225ce15ca"), null, 125000m, new Guid("01941f29-7c00-76cb-9cc2-1f54ce1de6a6"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7349-aa80-8a3f80f89b87"), null, 120000m, new Guid("01941f29-7c00-7f0a-a9f8-26378544a718"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7352-9f58-c1363d26a605"), null, 165000m, new Guid("01941f29-7c00-7026-8a6d-b4f5398b4f0d"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7366-92f2-d0e70c688cd5"), null, 85000m, new Guid("01941f29-7c00-7d59-9ce7-b9bcb1d5d8f4"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7392-920e-ecedf44f0c52"), null, 48000m, new Guid("01941f29-7c00-7810-8ab8-ef6c58c663c4"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-73e6-96f6-3d1889cdf5b0"), null, 28000m, new Guid("01941f29-7c00-72e5-9486-250adc2e4484"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7422-8bf4-3ce9a0a046a3"), null, 245000m, new Guid("01941f29-7c00-75e9-b6e0-a33909ca143b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7447-b964-1046454511ea"), null, 115000m, new Guid("01941f29-7c00-7d6b-823f-17283754f30c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-746f-a559-9491435d22dc"), null, 35000m, new Guid("01941f29-7c00-7e6d-939b-d3399fa4ed35"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7471-9a1a-ba2244b4b9c6"), null, 75000m, new Guid("01941f29-7c00-7745-be4f-143e95efa233"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-74b0-88d1-361ecfe61032"), null, 25000m, new Guid("01941f29-7c00-78b3-8adb-e94e62afb1da"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-74f1-a17c-15872633a5a6"), null, 185000m, new Guid("01941f29-7c00-7b13-b7c4-5347b7fd6f82"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-753a-a56a-2571134dd688"), null, 45000m, new Guid("01941f29-7c00-72e5-96c4-35d68bad9022"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-753d-8e83-a450f1567897"), null, 65000m, new Guid("01941f29-7c00-776d-a551-1624bb7d80f1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7559-9755-356c69b00aa0"), null, 55000m, new Guid("01941f29-7c00-7894-8676-b9db1524bb85"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-759c-a107-69f2de579d34"), null, 79000m, new Guid("01941f29-7c00-7093-9aed-13ccc7176e43"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-75c9-98b7-a56f107376ed"), null, 100000m, new Guid("01941f29-7c00-7760-8bd7-596fd7aa32de"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7621-9a37-028d1ac0cd7c"), null, 165000m, new Guid("01941f29-7c00-7019-bbb5-c40fe56022c2"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7632-8033-3114837ea468"), null, 85000m, new Guid("01941f29-7c00-728b-a6dd-ef49a757d678"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7638-81a2-94afc725382b"), null, 210000m, new Guid("01941f29-7c00-7a4f-87f3-278c69cfc137"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7639-a9a5-13f1449f4f01"), null, 180000m, new Guid("01941f29-7c00-7339-9340-794a3fe1d698"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-764a-8efd-9ceeb7e1c1bf"), null, 340000m, new Guid("01941f29-7c00-72bc-82a0-5fbecbdcaa9f"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-766f-ba0d-8f9b3ab68202"), null, 55000m, new Guid("01941f29-7c00-75db-a9be-55be43d3d9fe"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-767d-a6f8-4ac7181c6545"), null, 55000m, new Guid("01941f29-7c00-7d3f-893d-a379552e5ca3"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7686-8e1e-38e42b5a1ba6"), null, 95000m, new Guid("01941f29-7c00-780c-840f-f3aabb37fff1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-76a4-bd7c-d87cfde0ca3a"), null, 135000m, new Guid("01941f29-7c00-71af-81da-6b89c268c9dc"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-76c9-a7e1-0858425bb221"), null, 120000m, new Guid("01941f29-7c00-74be-ba9e-0fef55427e61"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-76cd-aa4e-acc12631fc31"), null, 45000m, new Guid("01941f29-7c00-738d-8ccf-88871f6cd83c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7723-ba2c-547f60e83978"), null, 65000m, new Guid("01941f29-7c00-79fd-a038-8968ea9a7fad"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7740-9946-84d864ffbe06"), null, 145000m, new Guid("01941f29-7c00-7b50-9003-5164f3de0489"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7745-9aad-40f868bf252d"), null, 55000m, new Guid("01941f29-7c00-7230-b646-16c8e895c731"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7773-aa1a-27ddbf226fe6"), null, 48000m, new Guid("01941f29-7c00-737b-b126-9ac18ed5007e"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7799-b90c-5b9b2ec2bf7d"), null, 78000m, new Guid("01941f29-7c00-7356-96d5-b305ca1a108c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-77a1-a9e9-4deab2f55daa"), null, 120000m, new Guid("01941f29-7c00-763a-bdb4-1dde59069212"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-77f2-be34-b343bab8d627"), null, 45000m, new Guid("01941f29-7c00-73b7-b6cf-c01ddf5c77d0"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7818-b4ac-789ecc81c052"), null, 95000m, new Guid("01941f29-7c00-7431-9803-505436cc105f"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7830-98ea-97ffb09617a9"), null, 35000m, new Guid("01941f29-7c00-7621-80dd-e45f76e2cddb"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7835-b370-658f8cd36432"), null, 68000m, new Guid("01941f29-7c00-7670-aaa3-01118538142e"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-78fe-9f68-8464510c1dc7"), null, 110000m, new Guid("01941f29-7c00-7a1b-9f4e-9287b6a8fd48"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7913-9b21-697b086e1da3"), null, 22000m, new Guid("01941f29-7c00-7c35-a997-99eeb723f4d5"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-791b-959e-c747f1c11202"), null, 32000m, new Guid("01941f29-7c00-7b8b-9eb4-0a4065eef7f6"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-794f-8ef7-09b74c8791ce"), null, 45000m, new Guid("01941f29-7c00-7af2-8740-37ecf8c0bc36"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7970-b4b6-8e2294e02e84"), null, 520000m, new Guid("01941f29-7c00-734c-979f-479403833b4b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7972-9d80-93c60160eb2b"), null, 115000m, new Guid("01941f29-7c00-77bc-8571-ce8ffb16611c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-79b2-92cd-50e305cd21c7"), null, 45000m, new Guid("01941f29-7c00-7794-bb99-1f694d8c0156"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-79cd-91cf-66e091991dbf"), null, 115000m, new Guid("01941f29-7c00-767e-a143-301429dcf9be"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-79eb-8e2c-8dea17fac955"), null, 75000m, new Guid("01941f29-7c00-7357-be44-96c124245fa4"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-79f7-afbf-275ad2912f38"), null, 25000m, new Guid("01941f29-7c00-7b8a-b63c-34224d4df12e"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7a28-9afe-01c2e911a4ca"), null, 68000m, new Guid("01941f29-7c00-715c-9a49-59f0408e80a2"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7a33-8ad5-6707d02c95a7"), null, 32000m, new Guid("01941f29-7c00-717b-992c-6d020a1a2257"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7a46-9281-358c578b6f13"), null, 25000m, new Guid("01941f29-7c00-7e49-abda-dd49160f3c92"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7a63-b636-9d1b44a03600"), null, 195000m, new Guid("01941f29-7c00-7623-a68b-2ca7dff374ad"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7acc-beaf-7d8328dc69b9"), null, 28000m, new Guid("01941f29-7c00-73aa-b0ca-3690feb5cf11"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7adc-9537-6bf2a1283c68"), null, 290000m, new Guid("01941f29-7c00-78ca-a492-52a890f359e7"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7b20-bbde-e9ba5c53452c"), null, 38000m, new Guid("01941f29-7c00-7452-9d89-3d74caf53c59"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7bb5-9856-b981a4ff09a7"), null, 190000m, new Guid("01941f29-7c00-7cf5-8fc5-1f738c07a717"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7bbe-a7bc-352a88be25c0"), null, 20000m, new Guid("01941f29-7c00-7d37-a9b6-4187fa2b62f2"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7bd8-8757-fd3bb6c866a8"), null, 85000m, new Guid("01941f29-7c00-7de6-b838-a50df605a001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7c17-b428-bd4d9780a9c5"), null, 38000m, new Guid("01941f29-7c00-7631-acdf-4815fcfa55f8"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7c76-908d-86844fdbb9ed"), null, 29000m, new Guid("01941f29-7c00-7905-9f7d-551ed6e07e52"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7c7d-8cf5-7bff81501d61"), null, 45000m, new Guid("01941f29-7c00-709f-8762-5eaa7e5a8725"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7c87-89ed-068854b2416c"), null, 185000m, new Guid("01941f29-7c00-7d96-927b-3473c9810ae5"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7cd0-8a22-2ad35ebed3a0"), null, 42000m, new Guid("01941f29-7c00-7ca2-a991-051ef0e8bae5"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7df7-932d-9d0cdae9e0ca"), null, 165000m, new Guid("01941f29-7c00-7633-97c4-8edd9a57f851"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7ec1-a9ad-d438a85bfbbc"), null, 80000m, new Guid("01941f29-7c00-749c-8029-527dcf4ecd5a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7ee2-ad24-bac1dc4f4667"), null, 82000m, new Guid("01941f29-7c00-72be-b264-81c98f407dc1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7ef0-a76c-798296fd3020"), null, 150000m, new Guid("01941f29-7c00-7656-8a9f-5b3099d8a399"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7f35-8b67-de2813d8b287"), null, 155000m, new Guid("01941f29-7c00-7f96-ab2f-42fcd889c054"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7f53-a9c2-401b50285080"), null, 70000m, new Guid("01941f29-7c00-7db3-9ffb-cb609a173677"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7fa6-a605-a34b27564009"), null, 145000m, new Guid("01941f29-7c00-7f5b-98cb-58489ad7baaf"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7fbb-b0c6-b4045d81303e"), null, 48000m, new Guid("01941f29-7c00-7bdb-b644-ad8e26988bcb"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7fc6-9938-433100566442"), null, 75000m, new Guid("01941f29-7c00-7950-8a8c-8ae0c150ef92"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7fc8-a3f2-72e5ddd30386"), null, 135000m, new Guid("01941f29-7c00-7842-b0d0-a10353dc1335"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7fdb-b571-e1cd3806c698"), null, 65000m, new Guid("01941f29-7c00-7a42-bb90-6dbb5834f6f2"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("01941f29-7c00-7ffb-b58b-4a02c31bb0fd"), null, 45000m, new Guid("01941f29-7c00-7628-994d-fcc7583fe932"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74d8-9e8d-60cd4d8b0233"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-757c-8882-9aef87c1b277"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-763d-8569-8224c03fe008"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7983-83a6-37c9961f62ed"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7001-87e8-f7023a574837"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-700d-92d1-0fd45b06e984"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-703c-8349-b18b849f4feb"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7050-b265-137075348158"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7060-9812-b31e6358622d"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7068-867b-de91ca5d6ca6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-706d-8294-481579d9442b"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-70a3-b059-dd1c72a78713"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-70cc-8516-a6f04ee70cae"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-711e-9668-54c6c78cd04a"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7133-8886-4ade1c733ae6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7142-84be-9fe0a97fc13d"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71a3-a0d3-3d07e4880dcc"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7216-a662-3325fa072f89"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7228-ba37-d8b108b431bc"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-724b-9f07-79ed41656fd2"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72a2-91ab-316cabe2f8e9"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72e9-a3c4-f967cb3d57ab"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72ed-9422-4ab2c4dde7c6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72ff-8dbd-4da93c16d954"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7348-bde5-0f4225ce15ca"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7349-aa80-8a3f80f89b87"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7352-9f58-c1363d26a605"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7366-92f2-d0e70c688cd5"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7392-920e-ecedf44f0c52"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-73e6-96f6-3d1889cdf5b0"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7422-8bf4-3ce9a0a046a3"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7447-b964-1046454511ea"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-746f-a559-9491435d22dc"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7471-9a1a-ba2244b4b9c6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74b0-88d1-361ecfe61032"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74f1-a17c-15872633a5a6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-753a-a56a-2571134dd688"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-753d-8e83-a450f1567897"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7559-9755-356c69b00aa0"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-759c-a107-69f2de579d34"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75c9-98b7-a56f107376ed"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7621-9a37-028d1ac0cd7c"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7632-8033-3114837ea468"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7638-81a2-94afc725382b"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7639-a9a5-13f1449f4f01"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-764a-8efd-9ceeb7e1c1bf"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-766f-ba0d-8f9b3ab68202"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-767d-a6f8-4ac7181c6545"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7686-8e1e-38e42b5a1ba6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76a4-bd7c-d87cfde0ca3a"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76c9-a7e1-0858425bb221"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76cd-aa4e-acc12631fc31"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7723-ba2c-547f60e83978"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7740-9946-84d864ffbe06"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7745-9aad-40f868bf252d"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7773-aa1a-27ddbf226fe6"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7799-b90c-5b9b2ec2bf7d"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-77a1-a9e9-4deab2f55daa"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-77f2-be34-b343bab8d627"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7818-b4ac-789ecc81c052"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7830-98ea-97ffb09617a9"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7835-b370-658f8cd36432"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78fe-9f68-8464510c1dc7"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7913-9b21-697b086e1da3"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-791b-959e-c747f1c11202"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-794f-8ef7-09b74c8791ce"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7970-b4b6-8e2294e02e84"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7972-9d80-93c60160eb2b"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79b2-92cd-50e305cd21c7"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79cd-91cf-66e091991dbf"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79eb-8e2c-8dea17fac955"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79f7-afbf-275ad2912f38"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a28-9afe-01c2e911a4ca"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a33-8ad5-6707d02c95a7"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a46-9281-358c578b6f13"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a63-b636-9d1b44a03600"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7acc-beaf-7d8328dc69b9"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7adc-9537-6bf2a1283c68"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b20-bbde-e9ba5c53452c"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bb5-9856-b981a4ff09a7"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bbe-a7bc-352a88be25c0"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bd8-8757-fd3bb6c866a8"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c17-b428-bd4d9780a9c5"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c76-908d-86844fdbb9ed"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c7d-8cf5-7bff81501d61"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c87-89ed-068854b2416c"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cd0-8a22-2ad35ebed3a0"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7df7-932d-9d0cdae9e0ca"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ec1-a9ad-d438a85bfbbc"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ee2-ad24-bac1dc4f4667"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ef0-a76c-798296fd3020"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f35-8b67-de2813d8b287"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f53-a9c2-401b50285080"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fa6-a605-a34b27564009"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fbb-b0c6-b4045d81303e"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fc6-9938-433100566442"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fc8-a3f2-72e5ddd30386"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fdb-b571-e1cd3806c698"));

            migrationBuilder.DeleteData(
                table: "ProductPriceHistories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ffb-b58b-4a02c31bb0fd"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-73da-a3a2-071b4dc7d552"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74fb-b176-b0912fe5cf43"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c1a-b9a2-4fb9ed882563"));

            migrationBuilder.DeleteData(
                table: "Users",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7de8-b90f-2fbfcea46a97"));

            migrationBuilder.DeleteData(
                table: "Vouchers",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7423-8c69-4d1cb756e168"));

            migrationBuilder.DeleteData(
                table: "Vouchers",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78e1-a5a0-c2597237dda0"));

            migrationBuilder.DeleteData(
                table: "Vouchers",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bf0-bfde-9e155c558f32"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7019-bbb5-c40fe56022c2"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7026-8a6d-b4f5398b4f0d"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7093-9aed-13ccc7176e43"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-709f-8762-5eaa7e5a8725"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-70b4-81dd-eb845f553078"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-715c-9a49-59f0408e80a2"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-717b-992c-6d020a1a2257"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7186-bd41-8cd0e34a4124"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71a8-b70f-d56b020223df"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71af-81da-6b89c268c9dc"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71e7-a949-a83b24abeada"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7228-8b3e-0b6618d9ca08"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7230-b646-16c8e895c731"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-728b-a6dd-ef49a757d678"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72bc-82a0-5fbecbdcaa9f"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72be-b264-81c98f407dc1"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72e2-b96a-eab395300c6b"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72e5-9486-250adc2e4484"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72e5-96c4-35d68bad9022"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7328-8bf1-afc7c89fdb59"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7339-9340-794a3fe1d698"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-734c-979f-479403833b4b"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7356-96d5-b305ca1a108c"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7357-be44-96c124245fa4"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-737b-b126-9ac18ed5007e"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-738d-8ccf-88871f6cd83c"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-73aa-b0ca-3690feb5cf11"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-73b7-b6cf-c01ddf5c77d0"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7423-bf11-304a6f87c420"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7431-9803-505436cc105f"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7452-9d89-3d74caf53c59"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7472-851f-d0c75ebf14b3"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-749c-8029-527dcf4ecd5a"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74be-ba9e-0fef55427e61"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74d8-a8f8-df5c7c499953"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75db-a9be-55be43d3d9fe"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75e9-b6e0-a33909ca143b"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7621-80dd-e45f76e2cddb"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7623-a68b-2ca7dff374ad"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7628-994d-fcc7583fe932"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7631-acdf-4815fcfa55f8"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7633-97c4-8edd9a57f851"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-763a-bdb4-1dde59069212"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7656-8a9f-5b3099d8a399"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7670-aaa3-01118538142e"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-767e-a143-301429dcf9be"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76b9-845f-c7b0198a317d"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76be-82ca-38ea3288c87e"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76cb-9cc2-1f54ce1de6a6"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7745-be4f-143e95efa233"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-774c-bf4b-2030ced9258a"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7760-8bd7-596fd7aa32de"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-776d-a551-1624bb7d80f1"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7794-bb99-1f694d8c0156"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-77bc-8571-ce8ffb16611c"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-780c-840f-f3aabb37fff1"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7810-8ab8-ef6c58c663c4"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7842-b0d0-a10353dc1335"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7894-8676-b9db1524bb85"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78b3-8adb-e94e62afb1da"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78ca-a492-52a890f359e7"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7900-98e0-0df83ae69d5a"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7905-9f7d-551ed6e07e52"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7950-8a8c-8ae0c150ef92"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79b1-8352-9c660ff64869"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79fd-a038-8968ea9a7fad"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a1b-9f4e-9287b6a8fd48"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a42-bb90-6dbb5834f6f2"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a4f-87f3-278c69cfc137"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a5d-9449-9523297bea1f"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7af2-8740-37ecf8c0bc36"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b13-b7c4-5347b7fd6f82"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b50-9003-5164f3de0489"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b8a-b63c-34224d4df12e"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b8b-9eb4-0a4065eef7f6"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bdb-b644-ad8e26988bcb"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c35-a997-99eeb723f4d5"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ca2-a991-051ef0e8bae5"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ca9-a937-f33a1aca5a5b"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cdf-96c3-f1e986ab8885"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cf5-8fc5-1f738c07a717"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d37-a9b6-4187fa2b62f2"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d3f-893d-a379552e5ca3"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d59-9ce7-b9bcb1d5d8f4"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d6b-823f-17283754f30c"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d96-927b-3473c9810ae5"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7db3-9ffb-cb609a173677"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7de6-b838-a50df605a001"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e49-abda-dd49160f3c92"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e6d-939b-d3399fa4ed35"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e9e-af31-c923e1fe8007"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f0a-a9f8-26378544a718"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f5b-98cb-58489ad7baaf"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f96-ab2f-42fcd889c054"));

            migrationBuilder.DeleteData(
                table: "ProductVariants",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fde-baa6-619e4cf5cbbc"));

            migrationBuilder.DeleteData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7385-aad6-9db1a2e42c34"));

            migrationBuilder.DeleteData(
                table: "Roles",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76b4-8199-88dc92e9b026"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7011-9dac-c2c6fb65589d"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-701e-a55c-1b3f18444b0d"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-70ab-befa-bd7ddc7a3214"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-70c4-a47d-66b7824cff72"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7142-8c76-7522bb580c8d"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7144-a23a-ac7ecbc840cc"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-714d-a1cd-dc0b8647c618"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71e5-8e76-193b1dd45ad2"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-720d-adf0-b80e03fb6e91"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7364-a7f1-23a3a64826c6"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-749e-9ba5-c3ad2854001a"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74a9-81ab-cd5b2d34257e"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74c5-a5ab-b7de631a7d2b"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7591-a472-1a16feabc20b"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75b1-9669-0f85ff7447d4"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75f8-a014-67fe8afa1b60"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7606-b2a5-0eb3c75c979e"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-762d-92cf-1f15622a009e"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7634-b123-c6c14b073f78"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7646-ba70-77c2edcda589"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76a5-8f74-1350bc7741b7"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-771c-b612-6032560b6dac"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7762-a122-23912aa85ecc"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7795-a3e1-cec0cb38461b"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-779f-a49a-46da9d78bfbb"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7805-98a5-bd21104010b4"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-785e-8192-670fb719293c"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7870-9244-4d69803a173b"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78a5-b6e7-f1545898cdc3"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-793a-82c3-90f7b30c8448"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a14-9687-b965b20f98f9"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ac1-971a-ad29a4eadd1e"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ac5-8d74-9852f5fe6739"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7af7-8686-53328313da8c"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b51-90ef-821b1110838e"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c47-bd26-64ba229111e8"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c7b-9a8e-dcbda4d80c88"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cb7-8166-dbbf943e6897"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cca-ae59-c4a884011ae3"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ce3-82b9-6a50a931665a"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cfa-9c79-ec66e90b5c29"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7dac-ab6d-5ad163c160fd"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7de2-8544-e236327a2eb7"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e45-9ebf-fdc53befbe67"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e6d-9c3a-db81b4bd38f8"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ef5-a7ee-e26a78fe979a"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f0b-a3ef-2d4d345c011c"));

            migrationBuilder.DeleteData(
                table: "Products",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f4c-8ff1-6545dcaf71f9"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-701c-8371-a7620387d607"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7176-96e8-312bc48d1d67"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71e4-ba35-a8a92511886d"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-72db-b4b3-1da9f51f2e32"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-737d-a8c9-9468e6e463ab"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75ce-90d4-d81eae65ec03"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75fe-996e-c05a2d9d8860"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-767e-afca-d2cb9eb69efa"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-76a9-835c-0bcc807bc5b1"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7707-8725-f29749cfc816"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78ab-aa28-c03a9fef9109"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-794a-b263-fcb97250b1bf"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-79ae-b421-292ec723c1a4"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ca8-93d3-864a877dbfce"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7cbb-934f-4ac66f86d1a1"));

            migrationBuilder.DeleteData(
                table: "Categories",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e3d-a54d-5ca251c68788"));

            migrationBuilder.InsertData(
                table: "Categories",
                columns: new[] { "Id", "Name", "ParentCategoryId", "ParentId" },
                values: new object[,]
                {
                    { new Guid("22222222-0000-0000-0000-000000000001"), "Hạt giống", null, null },
                    { new Guid("22222222-0000-0000-0000-000000000002"), "Đất trồng & Giá thể", null, null },
                    { new Guid("22222222-0000-0000-0000-000000000003"), "Phân bón & Thuốc", null, null },
                    { new Guid("22222222-0000-0000-0000-000000000004"), "Chậu & Dụng cụ", null, null },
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
                table: "Roles",
                columns: new[] { "Id", "RoleName" },
                values: new object[,]
                {
                    { new Guid("11111111-0000-0000-0000-000000000001"), "Admin" },
                    { new Guid("11111111-0000-0000-0000-000000000002"), "Customer" }
                });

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
                table: "Products",
                columns: new[] { "Id", "CategoryId", "CreatedProduct", "Description", "Embedding", "IsActive", "IsCombo", "Name", "UsageInstruction" },
                values: new object[,]
                {
                    { new Guid("44444444-0000-0000-0000-000000000001"), new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Hạt giống cà chua bi F1 giống ngọt, sai quả, quả đỏ mọng giòn tan, kháng bệnh héo xanh vi khuẩn cực tốt.", null, true, false, "Hạt giống Cà chua bi", "Ngâm hạt trong nước ấm 2 sôi 3 lạnh khoảng 4 tiếng, ủ khăn ẩm 24h trước khi gieo vào khay ươm." },
                    { new Guid("44444444-0000-0000-0000-000000000002"), new Guid("22222222-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Xà lách xoăn Lollo xanh & tím nhập khẩu, lá giòn ngọt không đắng, thích hợp trồng thủy canh hoặc thổ canh ban công.", null, true, false, "Hạt giống Xà lách lolo", "Gieo trực tiếp lên giá thể ẩm, che râm 2 ngày đầu, sau đó mang ra nơi có nắng nhẹ buổi sáng." },
                    { new Guid("44444444-0000-0000-0000-000000000003"), new Guid("22222222-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dưa lưới ruột cam giống F1 Nhật Bản, vân lưới dày đẹp, độ ngọt Brix > 14%, hương thơm ngào ngạt.", null, true, false, "Hạt giống Dưa lưới", "Gieo hạt vào bầu ươm viên nén, tưới ẩm vừa đủ, bấm ngọn giữ nhánh chính khi cây leo giàn đạt 1m." },
                    { new Guid("44444444-0000-0000-0000-000000000004"), new Guid("22222222-0000-0000-0002-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất sạch hữu cơ chuyên trồng rau ăn lá phối trộn mụn dừa, trùn quế, vỏ trấu hun và vi sinh vật đối kháng Trichoderma.", null, true, false, "Đất sạch Namix", "Đổ trực tiếp vào khay chậu và gieo hạt, không cần pha trộn thêm bất kỳ loại phân lót nào." },
                    { new Guid("44444444-0000-0000-0000-000000000005"), new Guid("22222222-0000-0000-0002-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Mụn dừa ép bánh tiện lợi được rửa sạch chất Tannin và Lignin gây chát, EC < 0.5mS/cm, xốp mềm giữ ẩm tối ưu.", null, true, false, "Mụn dừa đã xử lý Chát", "Ngâm 1 bánh mụn dừa với 4-5 lít nước sạch trong 10-15 phút, bánh sẽ nở bung gấp 5-6 lần." },
                    { new Guid("44444444-0000-0000-0000-000000000006"), new Guid("22222222-0000-0000-0002-000000000003"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Đất sét nung tự nhiên vùng núi lửa Nhật Bản, cấu trúc hạt xốp cứng giữ ẩm và dưỡng chất nhưng không hề ngập úng.", null, true, false, "Đất Akadama Nhật Bản", "Dùng nguyên chất hoặc trộn với đá Pumice tỉ lệ 6:4 để trồng sen đá, xương rồng, bonsai rễ trần." },
                    { new Guid("44444444-0000-0000-0000-000000000007"), new Guid("22222222-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Phân trùn quế nguyên chất 100% giàu Acid Humic, Fulvic và hệ vi sinh vật đối kháng, an toàn tuyệt đối cho rau sạch.", null, true, false, "Phân trùn quế", "Rải một lớp mỏng 1-2cm lên mặt chậu định kỳ 2 tuần/lần hoặc trộn 20% khi thay đất mới." },
                    { new Guid("44444444-0000-0000-0000-000000000008"), new Guid("22222222-0000-0000-0003-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Dịch chuối ủ men vi sinh hữu cơ cô đặc bổ sung Kali hữu cơ, Kích rễ bật mầm chồi, hoa nở to thắm màu lâu tàn.", null, true, false, "Dịch chuối Humic", "Pha 10-15ml dịch chuối với 1 lít nước sạch, tưới gốc hoặc phun lá vào sáng sớm định kỳ mỗi tuần." },
                    { new Guid("44444444-0000-0000-0000-000000000009"), new Guid("22222222-0000-0000-0004-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Chậu nhựa PP nguyên sinh cao cấp có vỉ thoát nước trữ nước chống úng rễ, chống tràn nước ra sàn ban công chung cư.", null, true, false, "Chậu nhựa thông minh", "Lắp lưới nhựa cách đáy chậu trước khi đổ đất, nút xả đáy có thể tháo linh hoạt khi mùa mưa nhiều." },
                    { new Guid("44444444-0000-0000-0000-000000000010"), new Guid("22222222-0000-0000-0004-000000000004"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "Bình tưới cây có bơm nén khí áp lực tay, đầu vòi đồng điều chỉnh tia phun sương mịn hoặc tia nước xa 5 mét.", null, true, false, "Bình xịt phun sương 2L", "Bơm piston 10-15 lần để nén áp lực, khóa cò tự động rảnh tay khi phun tưới diện tích rộng." },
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
                table: "Users",
                columns: new[] { "Id", "Address", "Avatar", "Created", "Email", "FacebookId", "FullName", "GoogleId", "IsActive", "IsDisable", "Password", "Phone", "RoleId", "TwoStep", "ZaloId" },
                values: new object[,]
                {
                    { new Guid("33333333-0000-0000-0000-000000000001"), "Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "admin@gardeners.vn", null, "Quản trị viên", null, true, false, "hashed_password_here", "0901234567", new Guid("11111111-0000-0000-0000-000000000001"), false, null },
                    { new Guid("33333333-0000-0000-0000-000000000002"), "Ninh Kiều, Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "nguyenvana@gmail.com", null, "Nguyễn Văn A", null, true, false, "hashed_password_here", "0987654321", new Guid("11111111-0000-0000-0000-000000000002"), false, null },
                    { new Guid("33333333-0000-0000-0000-000000000003"), "Bình Thủy, Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "tranthib@gmail.com", null, "Trần Thị B", null, true, false, "hashed_password_here", "0912345678", new Guid("11111111-0000-0000-0000-000000000002"), false, null },
                    { new Guid("33333333-0000-0000-0000-000000000004"), "Cái Răng, Cần Thơ", null, new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "lehoangc@gmail.com", null, "Lê Hoàng C", null, true, false, "hashed_password_here", "0933334444", new Guid("11111111-0000-0000-0000-000000000002"), false, null }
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
                    { new Guid("55555555-0000-0000-0011-000000000001"), 85000m, 75000m, new Guid("44444444-0000-0000-0000-000000000004"), "DS-NMX-20L", 1, 100, "Bao 20dm³ (~10kg)" },
                    { new Guid("55555555-0000-0000-0011-000000000002"), 190000m, 165000m, new Guid("44444444-0000-0000-0000-000000000004"), "DS-NMX-50L", 1, 60, "Bao 50dm³ (~25kg)" },
                    { new Guid("55555555-0000-0000-0012-000000000001"), 30000m, 25000m, new Guid("44444444-0000-0000-0000-000000000005"), "GT-MD-500G", 1, 300, "Bánh nén 500g (nở 5L)" },
                    { new Guid("55555555-0000-0000-0012-000000000002"), 260000m, 220000m, new Guid("44444444-0000-0000-0000-000000000005"), "GT-MD-10B", 1, 40, "Thùng 10 bánh nén" },
                    { new Guid("55555555-0000-0000-0013-000000000001"), 65000m, 55000m, new Guid("44444444-0000-0000-0000-000000000006"), "GT-AKA-2L", 1, 110, "Túi 2L hạt trung" },
                    { new Guid("55555555-0000-0000-0013-000000000002"), 340000m, 290000m, new Guid("44444444-0000-0000-0000-000000000006"), "GT-AKA-14L", 1, 35, "Bao 14L nhập khẩu" },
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
                    { new Guid("55555555-0000-0000-0019-000000000001"), 36000m, 30000m, new Guid("44444444-0000-0000-0000-000000000007"), "PB-TQ-2KG", 1, 250, "Túi 2kg vi sinh" },
                    { new Guid("55555555-0000-0000-0019-000000000002"), 150000m, 125000m, new Guid("44444444-0000-0000-0000-000000000007"), "PB-TQ-10KG", 1, 85, "Bao 10kg nguyên chất" },
                    { new Guid("55555555-0000-0000-0020-000000000001"), 78000m, 65000m, new Guid("44444444-0000-0000-0000-000000000008"), "PB-DC-500ML", 1, 140, "Chai 500ml" },
                    { new Guid("55555555-0000-0000-0020-000000000002"), 140000m, 115000m, new Guid("44444444-0000-0000-0000-000000000008"), "PB-DC-1000ML", 1, 70, "Chai 1000ml" },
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
                    { new Guid("55555555-0000-0000-0027-000000000001"), 55000m, 45000m, new Guid("44444444-0000-0000-0000-000000000009"), "DC-CN-M", 1, 180, "Size 48x20x16cm" },
                    { new Guid("55555555-0000-0000-0027-000000000002"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000009"), "DC-CN-L", 1, 120, "Size 65x25x20cm" },
                    { new Guid("55555555-0000-0000-0028-000000000001"), 90000m, 75000m, new Guid("44444444-0000-0000-0000-000000000010"), "DC-BX-2L", 1, 95, "Bình 2L áp suất" },
                    { new Guid("55555555-0000-0000-0028-000000000002"), 130000m, 110000m, new Guid("44444444-0000-0000-0000-000000000010"), "DC-BX-3L", 1, 45, "Bình 3L áp suất cao" },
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
                    { new Guid("66666666-0000-0000-0001-000000000001"), null, 35000m, new Guid("55555555-0000-0000-0001-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0001-000000000002"), null, 120000m, new Guid("55555555-0000-0000-0001-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0002-000000000001"), null, 25000m, new Guid("55555555-0000-0000-0002-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0002-000000000002"), null, 75000m, new Guid("55555555-0000-0000-0002-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0003-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0003-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0003-000000000002"), null, 180000m, new Guid("55555555-0000-0000-0003-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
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
                    { new Guid("66666666-0000-0000-0011-000000000001"), null, 75000m, new Guid("55555555-0000-0000-0011-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0011-000000000002"), null, 165000m, new Guid("55555555-0000-0000-0011-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0012-000000000001"), null, 25000m, new Guid("55555555-0000-0000-0012-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0012-000000000002"), null, 220000m, new Guid("55555555-0000-0000-0012-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0013-000000000001"), null, 55000m, new Guid("55555555-0000-0000-0013-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0013-000000000002"), null, 290000m, new Guid("55555555-0000-0000-0013-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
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
                    { new Guid("66666666-0000-0000-0019-000000000001"), null, 30000m, new Guid("55555555-0000-0000-0019-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0019-000000000002"), null, 125000m, new Guid("55555555-0000-0000-0019-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0020-000000000001"), null, 65000m, new Guid("55555555-0000-0000-0020-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0020-000000000002"), null, 115000m, new Guid("55555555-0000-0000-0020-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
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
                    { new Guid("66666666-0000-0000-0027-000000000001"), null, 45000m, new Guid("55555555-0000-0000-0027-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0027-000000000002"), null, 75000m, new Guid("55555555-0000-0000-0027-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0028-000000000001"), null, 75000m, new Guid("55555555-0000-0000-0028-000000000001"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
                    { new Guid("66666666-0000-0000-0028-000000000002"), null, 110000m, new Guid("55555555-0000-0000-0028-000000000002"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc) },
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
    }
}
