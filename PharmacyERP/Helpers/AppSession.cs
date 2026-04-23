using PharmacyERP.Models.Entities;

namespace PharmacyERP.Helpers
{
    public static class AppSession
    {
        public static User CurrentUser { get; set; }
        
        public static bool IsAdmin => CurrentUser != null && CurrentUser.Role.ToLower() == "admin";
    }
}
