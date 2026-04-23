using System.ComponentModel.DataAnnotations;

namespace PharmacyERP.Models.Entities
{
    public class User
    {
        [Key]
        public int Id { get; set; }

        [Required]
        [MaxLength(100)]
        public string Username { get; set; }

        [Required]
        [MaxLength(256)]
        public string PasswordHash { get; set; }

        [Required]
        [MaxLength(50)]
        public string Role { get; set; } // e.g., "Admin", "Pharmacist", "Cashier"
    }
}
