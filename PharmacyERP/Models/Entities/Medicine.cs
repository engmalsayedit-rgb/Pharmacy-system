using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PharmacyERP.Models.Entities
{
    public class Medicine
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(200)]
        public string CommercialName { get; set; }

        [Required]
        [MaxLength(200)]
        public string ActiveIngredient { get; set; }

        [MaxLength(100)]
        public string Barcode { get; set; }

        [Required]
        public decimal PurchasePrice { get; set; }

        [Required]
        public decimal SellingPrice { get; set; }

        [Required]
        public int StockQuantity { get; set; }

        [MaxLength(200)]
        public string Manufacturer { get; set; }

        public int? CategoryId { get; set; }
        [ForeignKey("CategoryId")]
        public virtual Category Category { get; set; }

        public int? SupplierId { get; set; }
        [ForeignKey("SupplierId")]
        public virtual Supplier Supplier { get; set; }

        public virtual System.Collections.Generic.ICollection<MedicineBarcode> Barcodes { get; set; }
        public virtual System.Collections.Generic.ICollection<MedicineBatch> Batches { get; set; }

        [NotMapped]
        public DateTime? EarliestExpiryDate => Batches != null && Batches.Count > 0 
            ? Batches.Where(b => b.Quantity > 0).OrderBy(b => b.ExpiryDate).FirstOrDefault()?.ExpiryDate 
            : null;
    }
}
