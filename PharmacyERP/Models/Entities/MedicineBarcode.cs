using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace PharmacyERP.Models.Entities
{
    public class MedicineBarcode
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public string Barcode { get; set; }

        public int MedicineId { get; set; }
        
        [ForeignKey("MedicineId")]
        public virtual Medicine Medicine { get; set; }
    }
}
