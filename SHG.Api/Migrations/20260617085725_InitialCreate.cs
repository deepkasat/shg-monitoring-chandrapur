using System;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace SHG.Api.Migrations
{
    /// <inheritdoc />
    public partial class InitialCreate : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterDatabase()
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Activities",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Name = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Description = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Activities", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Shgs",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Name = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Taluka = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Village = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Address = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ContactPerson = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    ContactPhone = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Members = table.Column<int>(type: "int", nullable: false),
                    YearFormed = table.Column<int>(type: "int", nullable: false),
                    Activity = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    BankLinked = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    BankName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    AccountNumber = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    LoanAmount = table.Column<decimal>(type: "decimal(65,30)", nullable: false),
                    LoanStatus = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Grade = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false),
                    UpdatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: true),
                    CreatedBy = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    UpdatedBy = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4")
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Shgs", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Talukas",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Name = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Talukas", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.CreateTable(
                name: "Users",
                columns: table => new
                {
                    Id = table.Column<int>(type: "int", nullable: false)
                        .Annotation("MySql:ValueGenerationStrategy", MySqlValueGenerationStrategy.IdentityColumn),
                    Username = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    PasswordHash = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Role = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Taluka = table.Column<string>(type: "longtext", nullable: true)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    FullName = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    Email = table.Column<string>(type: "longtext", nullable: false)
                        .Annotation("MySql:CharSet", "utf8mb4"),
                    IsActive = table.Column<bool>(type: "tinyint(1)", nullable: false),
                    CreatedAt = table.Column<DateTime>(type: "datetime(6)", nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_Users", x => x.Id);
                })
                .Annotation("MySql:CharSet", "utf8mb4");

            migrationBuilder.InsertData(
                table: "Activities",
                columns: new[] { "Id", "Description", "IsActive", "Name" },
                values: new object[,]
                {
                    { 1, "Milk production and dairy products", true, "Dairy Farming" },
                    { 2, "Egg and broiler production", true, "Poultry Farming" },
                    { 3, "Stitching and garment making", true, "Tailoring" },
                    { 4, "Goat farming for milk and meat", true, "Goat Rearing" },
                    { 5, "Crop farming and cultivation", true, "Agriculture" },
                    { 6, "Traditional handmade crafts", true, "Handicrafts" },
                    { 7, "Papad, pickle, masala making", true, "Food Processing" },
                    { 8, "Cloth and textile weaving", true, "Weaving" },
                    { 9, "Oyster and button mushroom farming", true, "Mushroom Cultivation" },
                    { 10, "Vermicompost and earthworm farming", true, "Vermiculture" },
                    { 11, "Decorative and utility candle production", true, "Candle Making" },
                    { 12, "Handmade soap and detergent production", true, "Soap Making" },
                    { 13, "Baskets, furniture and crafts from bamboo", true, "Bamboo Products" },
                    { 14, "Bread, biscuits and bakery items", true, "Bakery" },
                    { 15, "Parlour and personal care services", true, "Beauty & Wellness" },
                    { 16, "Aquaculture and fish rearing", true, "Fish Farming" },
                    { 17, "Chemical-free crop production", true, "Organic Farming" },
                    { 18, "Plant and sapling cultivation", true, "Nursery" },
                    { 19, "Beekeeping and honey extraction", true, "Honey Production" },
                    { 20, "Traditional food preservation", true, "Papad & Pickle" },
                    { 21, "Eco-friendly bag production", true, "Cloth Bag Making" },
                    { 22, "Incense stick production", true, "Agarbatti Making" },
                    { 23, "Digital literacy and IT services", true, "Computer Training" },
                    { 24, "Household cleaning product manufacturing", true, "Phenyl & Cleaner Making" },
                    { 25, "Turmeric grinding and powder making", true, "Turmeric Processing" }
                });

            migrationBuilder.InsertData(
                table: "Talukas",
                columns: new[] { "Id", "IsActive", "Name" },
                values: new object[,]
                {
                    { 1, true, "Chandrapur" },
                    { 2, true, "Ballarpur" },
                    { 3, true, "Bhadravati" },
                    { 4, true, "Brahmapuri" },
                    { 5, true, "Chimur" },
                    { 6, true, "Gadchandur" },
                    { 7, true, "Gondpipri" },
                    { 8, true, "Jivati" },
                    { 9, true, "Korpana" },
                    { 10, true, "Mul" },
                    { 11, true, "Nagbhid" },
                    { 12, true, "Pombhurna" },
                    { 13, true, "Rajura" },
                    { 14, true, "Sawoli" },
                    { 15, true, "Sindewahi" }
                });

            migrationBuilder.InsertData(
                table: "Users",
                columns: new[] { "Id", "CreatedAt", "Email", "FullName", "IsActive", "PasswordHash", "Role", "Taluka", "Username" },
                values: new object[] { 1, new DateTime(2026, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified), "admin@chandrapur.gov.in", "System Administrator", true, "$2a$11$kbhwjoC.0Uscb5KlXXitMu5hPnHqGcqrys629TaNNyJaLV./05yHu", "Admin", null, "admin" });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "Activities");

            migrationBuilder.DropTable(
                name: "Shgs");

            migrationBuilder.DropTable(
                name: "Talukas");

            migrationBuilder.DropTable(
                name: "Users");
        }
    }
}
