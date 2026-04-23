using System;
using System.Windows.Input;
using PharmacyERP.Helpers;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;
using PharmacyERP.Views;

namespace PharmacyERP.ViewModels
{
    public class LoginViewModel : BaseViewModel
    {
        private string _username = string.Empty;
        private string _errorMessage = string.Empty;
        private bool _isLoggingIn = false;

        public string Username
        {
            get => _username;
            set => SetProperty(ref _username, value);
        }

        // Password is NOT stored as a bound property for security.
        // The view passes it directly via a callback.
        public Func<string> GetPassword { get; set; }

        public string ErrorMessage
        {
            get => _errorMessage;
            set => SetProperty(ref _errorMessage, value);
        }

        public bool IsLoggingIn
        {
            get => _isLoggingIn;
            set => SetProperty(ref _isLoggingIn, value);
        }

        public ICommand LoginCommand { get; }

        public LoginViewModel()
        {
            LoginCommand = new RelayCommand(_ => DoLogin(), _ => !IsLoggingIn);
            EnsureAdminExists();
        }

        /// <summary>
        /// Seeds a default admin user on first launch if no users exist.
        /// Credentials: admin / admin123
        /// </summary>
        private void EnsureAdminExists()
        {
            try
            {
                using var context = new AppDbContext();
                context.Database.EnsureCreated();

                // 1. Seed Admin
                if (!context.Users.Any())
                {
                    context.Users.Add(new User
                    {
                        Username = "admin",
                        PasswordHash = PasswordHelper.Hash("admin123"),
                        Role = "Admin"
                    });
                }

                // 2. Seed Sample Categories
                if (!context.Categories.Any())
                {
                    context.Categories.AddRange(
                        new Category { Name = "Antibiotics" },
                        new Category { Name = "Pain Relief" },
                        new Category { Name = "Vitamins" },
                        new Category { Name = "Chronic Diseases" }
                    );
                }

                // 3. Seed Sample Suppliers
                if (!context.Suppliers.Any())
                {
                    context.Suppliers.AddRange(
                        new Supplier { Name = "Global Pharma Solutions", ContactPerson = "John Doe", Phone = "555-0101", Email = "contact@globalpharma.com" },
                        new Supplier { Name = "Local Medics Distribution", ContactPerson = "Jane Smith", Phone = "555-0102", Email = "sales@localmedics.com" }
                    );
                }

                context.SaveChanges();

                // 4. Seed Sample Medicines if none exist
                if (!context.Medicines.Any())
                {
                    var antibioticCat = context.Categories.FirstOrDefault(c => c.Name == "Antibiotics");
                    var painCat = context.Categories.FirstOrDefault(c => c.Name == "Pain Relief");
                    var supplier = context.Suppliers.FirstOrDefault();

                    var meds = new List<Medicine>
                    {
                        new Medicine 
                        { 
                            CommercialName = "Panadol Advance", 
                            ActiveIngredient = "Paracetamol 500mg", 
                            Barcode = "628123456789", 
                            PurchasePrice = 2.50m, 
                            SellingPrice = 4.00m, 
                            StockQuantity = 50, 
                            CategoryId = painCat?.Id, 
                            SupplierId = supplier?.Id,
                            Batches = new List<MedicineBatch>
                            {
                                new MedicineBatch { BatchNumber = "B001", ExpiryDate = DateTime.Now.AddMonths(18), Quantity = 50 }
                            }
                        },
                        new Medicine 
                        { 
                            CommercialName = "Augmentin 1g", 
                            ActiveIngredient = "Amoxicillin + Clavulanic Acid", 
                            Barcode = "628987654321", 
                            PurchasePrice = 12.00m, 
                            SellingPrice = 18.50m, 
                            StockQuantity = 20, 
                            CategoryId = antibioticCat?.Id, 
                            SupplierId = supplier?.Id,
                            Batches = new List<MedicineBatch>
                            {
                                new MedicineBatch { BatchNumber = "B002", ExpiryDate = DateTime.Now.AddMonths(12), Quantity = 20 }
                            }
                        },
                        new Medicine 
                        { 
                            CommercialName = "Vitamin C Effervescent", 
                            ActiveIngredient = "Ascorbic Acid 1000mg", 
                            Barcode = "628555444333", 
                            PurchasePrice = 3.00m, 
                            SellingPrice = 5.50m, 
                            StockQuantity = 35, 
                            CategoryId = context.Categories.FirstOrDefault(c => c.Name == "Vitamins")?.Id, 
                            SupplierId = supplier?.Id,
                            Batches = new List<MedicineBatch>
                            {
                                new MedicineBatch { BatchNumber = "B003", ExpiryDate = DateTime.Now.AddMonths(24), Quantity = 35 }
                            }
                        }
                    };

                    context.Medicines.AddRange(meds);
                    context.SaveChanges();
                }
            }
            catch { /* DB will be created on next attempt */ }
        }

        private void DoLogin()
        {
            ErrorMessage = string.Empty;

            if (string.IsNullOrWhiteSpace(Username))
            {
                ErrorMessage = "Please enter your username.";
                return;
            }

            string password = GetPassword?.Invoke() ?? string.Empty;
            if (string.IsNullOrWhiteSpace(password))
            {
                ErrorMessage = "Please enter your password.";
                return;
            }

            try
            {
                IsLoggingIn = true;
                using var context = new AppDbContext();

                var user = context.Users
                    .FirstOrDefault(u => u.Username.ToLower() == Username.ToLower().Trim());

                if (user == null || !PasswordHelper.Verify(password, user.PasswordHash))
                {
                    ErrorMessage = "Incorrect username or password.";
                    return;
                }

                // Success — open MainWindow and close Login
                AppSession.CurrentUser = user;
                var mainWindow = new MainWindow();
                mainWindow.Show();

                // Close the login window
                foreach (System.Windows.Window w in System.Windows.Application.Current.Windows)
                {
                    if (w is LoginWindow)
                    {
                        w.Close();
                        break;
                    }
                }
            }
            catch (Exception ex)
            {
                ErrorMessage = $"System error: {ex.Message}";
            }
            finally
            {
                IsLoggingIn = false;
            }
        }
    }
}
