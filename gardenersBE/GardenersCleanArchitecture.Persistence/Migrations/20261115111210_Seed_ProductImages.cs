using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace GardenersCleanArchitecture.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Seed_ProductImages : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.InsertData(
                table: "ProductImages",
                columns: new[] { "Id", "CreatedAt", "ImageUrl", "IsMain", "ProductId", "SortOrder" },
                values: new object[,]
                {
                    { new Guid("01941f29-7c00-7130-be84-a4588bbaab31"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464965911861-746a04b4bca6?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7e6d-9c3a-db81b4bd38f8"), 0 },
                    { new Guid("01941f29-7c00-7143-a98b-9d360fda84e5"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7762-a122-23912aa85ecc"), 0 },
                    { new Guid("01941f29-7c00-7199-95bd-3b1e7f9c26f7"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7b51-90ef-821b1110838e"), 0 },
                    { new Guid("01941f29-7c00-71c9-b699-f94a305b3570"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-71e5-8e76-193b1dd45ad2"), 0 },
                    { new Guid("01941f29-7c00-71e4-9163-736f6dccd5b7"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7c47-bd26-64ba229111e8"), 0 },
                    { new Guid("01941f29-7c00-7200-9ed4-c701ee180b65"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1598880940371-c756e015fea1?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-701e-a55c-1b3f18444b0d"), 0 },
                    { new Guid("01941f29-7c00-7314-bffd-46adfffe81ed"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-70ab-befa-bd7ddc7a3214"), 0 },
                    { new Guid("01941f29-7c00-73a0-8487-d55b3e6233d7"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7cca-ae59-c4a884011ae3"), 0 },
                    { new Guid("01941f29-7c00-73c7-a307-73afdfebb29a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-70c4-a47d-66b7824cff72"), 0 },
                    { new Guid("01941f29-7c00-7468-9190-799b03be4450"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7795-a3e1-cec0cb38461b"), 0 },
                    { new Guid("01941f29-7c00-74d8-979b-8c2cdf3b8ae6"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-76a5-8f74-1350bc7741b7"), 0 },
                    { new Guid("01941f29-7c00-74eb-bb5a-1249018d1427"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1585320806297-9794b3e4eeae?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7870-9244-4d69803a173b"), 0 },
                    { new Guid("01941f29-7c00-7558-83d4-3baf6f20df3c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7cfa-9c79-ec66e90b5c29"), 0 },
                    { new Guid("01941f29-7c00-7567-9dbf-ece7486c5b6e"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7142-8c76-7522bb580c8d"), 0 },
                    { new Guid("01941f29-7c00-756a-bfb9-0c4fcd73605d"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7805-98a5-bd21104010b4"), 0 },
                    { new Guid("01941f29-7c00-75b7-afab-00fc9239e1a5"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7ac1-971a-ad29a4eadd1e"), 0 },
                    { new Guid("01941f29-7c00-75fc-8370-a84a4cfbf3f5"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7606-b2a5-0eb3c75c979e"), 0 },
                    { new Guid("01941f29-7c00-7641-8542-0d1a90dcb8b1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7646-ba70-77c2edcda589"), 0 },
                    { new Guid("01941f29-7c00-7667-a5ed-164c1d26b29c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7a14-9687-b965b20f98f9"), 0 },
                    { new Guid("01941f29-7c00-7671-b67b-b75f4cdeda78"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7cb7-8166-dbbf943e6897"), 0 },
                    { new Guid("01941f29-7c00-770d-bfbd-f7518d54c5db"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-779f-a49a-46da9d78bfbb"), 0 },
                    { new Guid("01941f29-7c00-77c7-87dd-74d68b323ca3"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=800&q=80", false, new Guid("01941f29-7c00-7870-9244-4d69803a173b"), 1 },
                    { new Guid("01941f29-7c00-782c-ac5c-3332d5fddb1f"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7c7b-9a8e-dcbda4d80c88"), 0 },
                    { new Guid("01941f29-7c00-78cd-b4f7-c799ccf5d4cd"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7f4c-8ff1-6545dcaf71f9"), 0 },
                    { new Guid("01941f29-7c00-791f-9886-679a110ec00b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-75f8-a014-67fe8afa1b60"), 0 },
                    { new Guid("01941f29-7c00-7963-892a-bf9671e39efc"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7011-9dac-c2c6fb65589d"), 0 },
                    { new Guid("01941f29-7c00-796d-ac5c-1a63421d5a9b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-762d-92cf-1f15622a009e"), 0 },
                    { new Guid("01941f29-7c00-7978-9b22-0f0c8bb91c96"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-720d-adf0-b80e03fb6e91"), 0 },
                    { new Guid("01941f29-7c00-7a59-8d3a-7eba1d901f76"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7f0b-a3ef-2d4d345c011c"), 0 },
                    { new Guid("01941f29-7c00-7b5b-ac9f-4c171e3caed3"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-78a5-b6e7-f1545898cdc3"), 0 },
                    { new Guid("01941f29-7c00-7ba1-8722-76367eb9cbd4"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7ef5-a7ee-e26a78fe979a"), 0 },
                    { new Guid("01941f29-7c00-7bb6-ad74-44bf59f2b1ff"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7de2-8544-e236327a2eb7"), 0 },
                    { new Guid("01941f29-7c00-7bff-bac8-9bd098cdad1a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-74c5-a5ab-b7de631a7d2b"), 0 },
                    { new Guid("01941f29-7c00-7c2f-a564-41fb6983dcea"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7e45-9ebf-fdc53befbe67"), 0 },
                    { new Guid("01941f29-7c00-7c8b-bcf0-087f513d007b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-749e-9ba5-c3ad2854001a"), 0 },
                    { new Guid("01941f29-7c00-7c91-bde5-ba7e2f32298c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1591857177580-dc82b9ac4e1e?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7ac5-8d74-9852f5fe6739"), 0 },
                    { new Guid("01941f29-7c00-7d44-aa71-32dca61bcaf1"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-771c-b612-6032560b6dac"), 0 },
                    { new Guid("01941f29-7c00-7d49-adf2-7f71a0b7ba23"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7af7-8686-53328313da8c"), 0 },
                    { new Guid("01941f29-7c00-7d8c-95dd-eb80393ee8cb"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-75b1-9669-0f85ff7447d4"), 0 },
                    { new Guid("01941f29-7c00-7d96-83ff-4db723441654"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7144-a23a-ac7ecbc840cc"), 0 },
                    { new Guid("01941f29-7c00-7dbd-9f06-cda82add769c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1614594975525-e45190c55d0b?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7591-a472-1a16feabc20b"), 0 },
                    { new Guid("01941f29-7c00-7dc9-91f6-68921b5fd55a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7dac-ab6d-5ad163c160fd"), 0 },
                    { new Guid("01941f29-7c00-7e1f-875e-0a6a94613d80"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1524179091875-bf99a9a6af57?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-793a-82c3-90f7b30c8448"), 0 },
                    { new Guid("01941f29-7c00-7e1f-9001-0dfe5a768c54"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1592841200221-a6898f307baa?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7364-a7f1-23a3a64826c6"), 0 },
                    { new Guid("01941f29-7c00-7f1e-8232-c6dc10fb221b"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1617173944883-6ffbd35d584d?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-714d-a1cd-dc0b8647c618"), 0 },
                    { new Guid("01941f29-7c00-7f5d-ad05-9b6d32366699"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1485955900006-10f4d324d411?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7634-b123-c6c14b073f78"), 0 },
                    { new Guid("01941f29-7c00-7f7a-8db6-ed19116e7e4a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1622206151226-18ca2c9ab4a1?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-74a9-81ab-cd5b2d34257e"), 0 },
                    { new Guid("01941f29-7c00-7f8f-8782-92a84d6e375c"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1509423350716-97f9360b4e09?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-785e-8192-670fb719293c"), 0 },
                    { new Guid("01941f29-7c00-7fe4-8b0e-e16b05f1960a"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1594498653385-d5172c532c00?auto=format&fit=crop&w=800&q=80", true, new Guid("01941f29-7c00-7ce3-82b9-6a50a931665a"), 0 },
                    { new Guid("01941f29-7c00-7ff1-9c68-412f32d3a50f"), new DateTime(2024, 1, 1, 0, 0, 0, 0, DateTimeKind.Utc), "https://images.unsplash.com/photo-1546470427-e26264be0b11?auto=format&fit=crop&w=800&q=80", false, new Guid("01941f29-7c00-76a5-8f74-1350bc7741b7"), 1 }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7130-be84-a4588bbaab31"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7143-a98b-9d360fda84e5"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7199-95bd-3b1e7f9c26f7"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71c9-b699-f94a305b3570"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-71e4-9163-736f6dccd5b7"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7200-9ed4-c701ee180b65"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7314-bffd-46adfffe81ed"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-73a0-8487-d55b3e6233d7"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-73c7-a307-73afdfebb29a"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7468-9190-799b03be4450"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74d8-979b-8c2cdf3b8ae6"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-74eb-bb5a-1249018d1427"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7558-83d4-3baf6f20df3c"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7567-9dbf-ece7486c5b6e"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-756a-bfb9-0c4fcd73605d"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75b7-afab-00fc9239e1a5"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-75fc-8370-a84a4cfbf3f5"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7641-8542-0d1a90dcb8b1"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7667-a5ed-164c1d26b29c"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7671-b67b-b75f4cdeda78"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-770d-bfbd-f7518d54c5db"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-77c7-87dd-74d68b323ca3"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-782c-ac5c-3332d5fddb1f"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-78cd-b4f7-c799ccf5d4cd"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-791f-9886-679a110ec00b"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7963-892a-bf9671e39efc"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-796d-ac5c-1a63421d5a9b"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7978-9b22-0f0c8bb91c96"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7a59-8d3a-7eba1d901f76"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7b5b-ac9f-4c171e3caed3"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ba1-8722-76367eb9cbd4"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bb6-ad74-44bf59f2b1ff"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7bff-bac8-9bd098cdad1a"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c2f-a564-41fb6983dcea"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c8b-bcf0-087f513d007b"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7c91-bde5-ba7e2f32298c"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d44-aa71-32dca61bcaf1"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d49-adf2-7f71a0b7ba23"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d8c-95dd-eb80393ee8cb"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7d96-83ff-4db723441654"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7dbd-9f06-cda82add769c"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7dc9-91f6-68921b5fd55a"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e1f-875e-0a6a94613d80"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7e1f-9001-0dfe5a768c54"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f1e-8232-c6dc10fb221b"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f5d-ad05-9b6d32366699"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f7a-8db6-ed19116e7e4a"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7f8f-8782-92a84d6e375c"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7fe4-8b0e-e16b05f1960a"));

            migrationBuilder.DeleteData(
                table: "ProductImages",
                keyColumn: "Id",
                keyValue: new Guid("01941f29-7c00-7ff1-9c68-412f32d3a50f"));
        }
    }
}
