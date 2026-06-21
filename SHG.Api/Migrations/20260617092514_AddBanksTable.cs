using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace SHG.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddBanksTable : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "Banks",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Name = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    BranchName = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Banks", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "Banks",
                columns: new[] { "Id", "BranchName", "IsActive", "Name" },
                values: new object[,]
                {
                    { 1, "Chandrapur", true, "State Bank of India" },
                    { 2, "Chandrapur", true, "Bank of Maharashtra" },
                    { 3, "Chandrapur", true, "Bank of India" },
                    { 4, "Chandrapur", true, "Central Bank of India" },
                    { 5, "Chandrapur", true, "Union Bank of India" },
                    { 6, "Chandrapur", true, "Punjab National Bank" },
                    { 7, "Chandrapur", true, "Canara Bank" },
                    { 8, "Chandrapur", true, "Indian Bank" },
                    { 9, "Chandrapur", true, "Vidarbha Konkan Gramin Bank" },
                    { 10, "Chandrapur", true, "Chandrapur District Central Co-op Bank" },
                    { 11, "Chandrapur", true, "Maharashtra Gramin Bank" },
                    { 12, "Chandrapur", true, "HDFC Bank" },
                    { 13, "Chandrapur", true, "ICICI Bank" },
                    { 14, "Chandrapur", true, "Axis Bank" },
                    { 15, "Chandrapur", true, "Kotak Mahindra Bank" }
                });

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$J3WhkN93kmjpTCmWfleYg.R.3c276qCKQ7kkSN01AezQuiTF3iiNu");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Banks");

            migrationBuilder.UpdateData(
                table: "Users",
                keyColumn: "Id",
                keyValue: 1,
                column: "PasswordHash",
                value: "$2a$11$kbhwjoC.0Uscb5KlXXitMu5hPnHqGcqrys629TaNNyJaLV./05yHu");
        }
    }
}
