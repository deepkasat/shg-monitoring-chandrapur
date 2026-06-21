using Microsoft.EntityFrameworkCore;
using SHG.Api.Models;

namespace SHG.Api.Data
{
 public class ApplicationDbContext : DbContext
 {
  public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

  public DbSet<Shg> Shgs { get; set; }
  public DbSet<User> Users { get; set; }
  public DbSet<Taluka> Talukas { get; set; }
  public DbSet<Activity> Activities { get; set; }
  public DbSet<Bank> Banks { get; set; }

  protected override void OnModelCreating(ModelBuilder modelBuilder)
  {
   // Seed admin user — password is Admin@1234
   modelBuilder.Entity<User>().HasData(new User
   {
    Id = 1,
    Username = "admin",
    PasswordHash = BCrypt.Net.BCrypt.HashPassword("Admin@1234"),
    Role = "Admin",
    FullName = "System Administrator",
    Email = "admin@chandrapur.gov.in",
    Taluka = null,
    IsActive = true,
    CreatedAt = new DateTime(2026, 1, 1)
   });

   // seed all 15 Cahndrapur talukas
   modelBuilder.Entity<Taluka>().HasData(
    new Taluka { Id = 1, Name = "Chandrapur", IsActive = true },
    new Taluka { Id = 2, Name = "Ballarpur", IsActive = true },
    new Taluka { Id = 3, Name = "Bhadravati", IsActive = true },
    new Taluka { Id = 4, Name = "Brahmapuri", IsActive = true },
    new Taluka { Id = 5, Name = "Chimur", IsActive = true },
    new Taluka { Id = 6, Name = "Gadchandur", IsActive = true },
    new Taluka { Id = 7, Name = "Gondpipri", IsActive = true },
    new Taluka { Id = 8, Name = "Jivati", IsActive = true },
    new Taluka { Id = 9, Name = "Korpana", IsActive = true },
    new Taluka { Id = 10, Name = "Mul", IsActive = true },
    new Taluka { Id = 11, Name = "Nagbhid", IsActive = true },
    new Taluka { Id = 12, Name = "Pombhurna", IsActive = true },
    new Taluka { Id = 13, Name = "Rajura", IsActive = true },
    new Taluka { Id = 14, Name = "Sawoli", IsActive = true },
    new Taluka { Id = 15, Name = "Sindewahi", IsActive = true }
   );

   // seed activities - current + potential
   modelBuilder.Entity<Activity>().HasData(
    new Activity { Id = 1, Name = "Dairy Farming", Description = "Milk production and dairy products", IsActive = true },
    new Activity { Id = 2, Name = "Poultry Farming", Description = "Egg and broiler production", IsActive = true },
    new Activity { Id = 3, Name = "Tailoring", Description = "Stitching and garment making", IsActive = true },
    new Activity { Id = 4, Name = "Goat Rearing", Description = "Goat farming for milk and meat", IsActive = true },
    new Activity { Id = 5, Name = "Agriculture", Description = "Crop farming and cultivation", IsActive = true },
    new Activity { Id = 6, Name = "Handicrafts", Description = "Traditional handmade crafts", IsActive = true },
    new Activity { Id = 7, Name = "Food Processing", Description = "Papad, pickle, masala making", IsActive = true },
    new Activity { Id = 8, Name = "Weaving", Description = "Cloth and textile weaving", IsActive = true },

    new Activity { Id = 9, Name = "Mushroom Cultivation", Description = "Oyster and button mushroom farming", IsActive = true },
    new Activity { Id = 10, Name = "Vermiculture", Description = "Vermicompost and earthworm farming", IsActive = true },
    new Activity { Id = 11, Name = "Candle Making", Description = "Decorative and utility candle production", IsActive = true },
    new Activity { Id = 12, Name = "Soap Making", Description = "Handmade soap and detergent production", IsActive = true },
    new Activity { Id = 13, Name = "Bamboo Products", Description = "Baskets, furniture and crafts from bamboo", IsActive = true },
    new Activity { Id = 14, Name = "Bakery", Description = "Bread, biscuits and bakery items", IsActive = true },
    new Activity { Id = 15, Name = "Beauty & Wellness", Description = "Parlour and personal care services", IsActive = true },
    new Activity { Id = 16, Name = "Fish Farming", Description = "Aquaculture and fish rearing", IsActive = true },
    new Activity { Id = 17, Name = "Organic Farming", Description = "Chemical-free crop production", IsActive = true },
    new Activity { Id = 18, Name = "Nursery", Description = "Plant and sapling cultivation", IsActive = true },
    new Activity { Id = 19, Name = "Honey Production", Description = "Beekeeping and honey extraction", IsActive = true },
    new Activity { Id = 20, Name = "Papad & Pickle", Description = "Traditional food preservation", IsActive = true },
    new Activity { Id = 21, Name = "Cloth Bag Making", Description = "Eco-friendly bag production", IsActive = true },
    new Activity { Id = 22, Name = "Agarbatti Making", Description = "Incense stick production", IsActive = true },
    new Activity { Id = 23, Name = "Computer Training", Description = "Digital literacy and IT services", IsActive = true },
    new Activity { Id = 24, Name = "Phenyl & Cleaner Making", Description = "Household cleaning product manufacturing", IsActive = true },
    new Activity { Id = 25, Name = "Turmeric Processing", Description = "Turmeric grinding and powder making", IsActive = true }
   );

   // Seed Banks
   modelBuilder.Entity<Bank>().HasData(
    new Bank { Id = 1, Name = "State Bank of India", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 2, Name = "Bank of Maharashtra", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 3, Name = "Bank of India", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 4, Name = "Central Bank of India", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 5, Name = "Union Bank of India", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 6, Name = "Punjab National Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 7, Name = "Canara Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 8, Name = "Indian Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 9, Name = "Vidarbha Konkan Gramin Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 10, Name = "Chandrapur District Central Co-op Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 11, Name = "Maharashtra Gramin Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 12, Name = "HDFC Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 13, Name = "ICICI Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 14, Name = "Axis Bank", BranchName = "Chandrapur", IsActive = true },
    new Bank { Id = 15, Name = "Kotak Mahindra Bank", BranchName = "Chandrapur", IsActive = true }

   );
  }
 }
}