using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PharmacyERP.Models.Entities
{
    public class MedicineBatch
    {
        [Key]
        public int Id { get; set; }

        public int MedicineId { get; set; }
        
        [ForeignKey("MedicineId")]
        public virtual Medicine Medicine { get; set; }

        [Required]
        [MaxLength(100)]
        public string BatchNumber { get; set; }

        [Required]
        public DateTime ExpiryDate { get; set; }

        [Required]
        public int Quantity { get; set; }
    }
}
