using Microsoft.EntityFrameworkCore;
using PharmacyERP.Models.Entities;

namespace PharmacyERP.Models
{
    public class AppDbContext : DbContext
    {
        public DbSet<Medicine> Medicines { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<Sale> Sales { get; set; }
        public DbSet<SaleItem> SaleItems { get; set; }
        public DbSet<Category> Categories { get; set; }
        public DbSet<Supplier> Suppliers { get; set; }
        public DbSet<MedicineBarcode> MedicineBarcodes { get; set; }
        public DbSet<MedicineBatch> MedicineBatches { get; set; }

        protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
        {
            if (!optionsBuilder.IsConfigured)
            {
                // SQLite: creates pharmacy.db in the application's working directory
                optionsBuilder.UseSqlite("Data Source=pharmacy.db");
            }
        }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // Decimal precision config
            modelBuilder.Entity<Medicine>()
                .Property(m => m.PurchasePrice)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Medicine>()
                .Property(m => m.SellingPrice)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<Sale>()
                .Property(s => s.TotalAmount)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<SaleItem>()
                .Property(si => si.UnitPrice)
                .HasColumnType("decimal(18,2)");

            modelBuilder.Entity<SaleItem>()
                .Property(si => si.TotalPrice)
                .HasColumnType("decimal(18,2)");
        }
    }
}
