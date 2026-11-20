using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace GardenersCleanArchitecture.Persistence.Migrations
{
    /// <inheritdoc />
    public partial class Add_ChatSession_IpAddress : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "IpAddress",
                table: "ChatSessions",
                type: "text",
                nullable: true);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "IpAddress",
                table: "ChatSessions");
        }
    }
}
