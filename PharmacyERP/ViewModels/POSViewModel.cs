using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows;
using System.Windows.Controls;
using System.Windows.Documents;
using System.Windows.Media;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;
using PharmacyERP.Services;

namespace PharmacyERP.ViewModels
{
    public class POSViewModel : BaseViewModel
    {
        private string _searchQuery;
        private ObservableCollection<Medicine> _searchResultMedicines;
        private Medicine _selectedSearchMedicine;
        
        private ObservableCollection<SaleItem> _cartItems;
        private SaleItem _selectedCartItem;
        
        private decimal _totalAmount;
        private string _interactionWarnings;
        private readonly DrugInteractionService _interactionService;

        public string SearchQuery
        {
            get => _searchQuery;
            set
            {
                if (SetProperty(ref _searchQuery, value))
                {
                    PerformSearch();
                }
            }
        }

        public ObservableCollection<Medicine> SearchResultMedicines
        {
            get => _searchResultMedicines;
            set => SetProperty(ref _searchResultMedicines, value);
        }

        public Medicine SelectedSearchMedicine
        {
            get => _selectedSearchMedicine;
            set => SetProperty(ref _selectedSearchMedicine, value);
        }

        public ObservableCollection<SaleItem> CartItems
        {
            get => _cartItems;
            set => SetProperty(ref _cartItems, value);
        }

        public SaleItem SelectedCartItem
        {
            get => _selectedCartItem;
            set => SetProperty(ref _selectedCartItem, value);
        }

        public decimal TotalAmount
        {
            get => _totalAmount;
            set => SetProperty(ref _totalAmount, value);
        }

        public string InteractionWarnings
        {
            get => _interactionWarnings;
            set => SetProperty(ref _interactionWarnings, value);
        }

        public ICommand AddToCartCommand { get; }
        public ICommand RemoveFromCartCommand { get; }
        public ICommand CheckoutCommand { get; }
        public ICommand ClearCartCommand { get; }

        public POSViewModel()
        {
            CartItems = new ObservableCollection<SaleItem>();
            SearchResultMedicines = new ObservableCollection<Medicine>();
            _interactionService = new DrugInteractionService();

            AddToCartCommand = new RelayCommand(_ => AddToCart(), _ => SelectedSearchMedicine != null);
            RemoveFromCartCommand = new RelayCommand(_ => RemoveFromCart(), _ => SelectedCartItem != null);
            CheckoutCommand = new RelayCommand(_ => Checkout(), _ => CartItems.Any());
            ClearCartCommand = new RelayCommand(_ => ClearCart());

            LoadAllMedicines();
        }

        private void LoadAllMedicines()
        {
            try
            {
                using (var context = new AppDbContext())
                {
                    context.Database.EnsureCreated();
                    var allMeds = context.Medicines.Include(m => m.Barcodes).Include(m => m.Batches).Where(m => m.StockQuantity > 0).ToList();
                    SearchResultMedicines = new ObservableCollection<Medicine>(allMeds);
                }
            }
            catch { }
        }

        private void PerformSearch()
        {
            try
            {
                using (var context = new AppDbContext())
                {
                    if (string.IsNullOrWhiteSpace(SearchQuery))
                    {
                        LoadAllMedicines();
                        return;
                    }

                    var query = SearchQuery.ToLower();
                    var altQuery = PharmacyERP.Helpers.FuzzySearchHelper.GetAlternativeKeyboardLayoutString(query).ToLower();

                    // Since Fuzzy Match requires memory evaluation, we fetch available stock.
                    var availableStock = context.Medicines.Include(m => m.Barcodes).Include(m => m.Batches).Where(m => m.StockQuantity > 0).ToList();
                    
                    var results = availableStock.Where(m => 
                        // Exact or Contains match on original query
                        m.CommercialName.ToLower().Contains(query) || 
                        m.Barcode == query || 
                        (m.Barcodes != null && m.Barcodes.Any(b => b.Barcode == query)) ||
                        (!string.IsNullOrEmpty(m.ActiveIngredient) && m.ActiveIngredient.ToLower().Contains(query)) ||
                        
                        // Exact or Contains match on alternative layout query
                        m.CommercialName.ToLower().Contains(altQuery) || 
                        m.Barcode == altQuery || 
                        (m.Barcodes != null && m.Barcodes.Any(b => b.Barcode == altQuery)) ||
                        (!string.IsNullOrEmpty(m.ActiveIngredient) && m.ActiveIngredient.ToLower().Contains(altQuery)) ||
                        
                        // Fuzzy Match
                        PharmacyERP.Helpers.FuzzySearchHelper.IsFuzzyMatch(query, m.CommercialName) ||
                        PharmacyERP.Helpers.FuzzySearchHelper.IsFuzzyMatch(altQuery, m.CommercialName)
                    ).ToList();

                    SearchResultMedicines = new ObservableCollection<Medicine>(results);
                }
            }
            catch { }
        }

        private void AddToCart()
        {
            if (SelectedSearchMedicine == null) return;

            // Check if already in cart
            var existingItem = CartItems.FirstOrDefault(c => c.MedicineId == SelectedSearchMedicine.Id);
            if (existingItem != null)
            {
                if (existingItem.Quantity < SelectedSearchMedicine.StockQuantity)
                {
                    existingItem.Quantity++;
                    existingItem.TotalPrice = existingItem.Quantity * existingItem.UnitPrice;
                }
                else
                {
                    MessageBox.Show("Cannot add more than available stock.", "Stock Limit", MessageBoxButton.OK, MessageBoxImage.Warning);
                }
            }
            else
            {
                var earliestBatch = SelectedSearchMedicine.Batches?
                    .Where(b => b.Quantity > 0)
                    .OrderBy(b => b.ExpiryDate)
                    .FirstOrDefault();

                if (earliestBatch == null)
                {
                    MessageBox.Show("No active batches available for this medicine.", "Out of Stock", MessageBoxButton.OK, MessageBoxImage.Warning);
                    return;
                }

                if (earliestBatch.ExpiryDate < DateTime.Now)
                {
                    MessageBox.Show($"Cannot add {SelectedSearchMedicine.CommercialName}! The available batch expired on {earliestBatch.ExpiryDate:d}.", "Expired Medicine", MessageBoxButton.OK, MessageBoxImage.Error);
                    return;
                }

                if (earliestBatch.ExpiryDate < DateTime.Now.AddDays(30))
                {
                    MessageBox.Show($"Warning: {SelectedSearchMedicine.CommercialName} batch will expire soon (on {earliestBatch.ExpiryDate:d}). Ensure proper handling.", "Expiring Soon", MessageBoxButton.OK, MessageBoxImage.Warning);
                }

                var newItem = new SaleItem
                {
                    MedicineId = SelectedSearchMedicine.Id,
                    Medicine = SelectedSearchMedicine,
                    Quantity = 1,
                    UnitPrice = SelectedSearchMedicine.SellingPrice,
                    TotalPrice = SelectedSearchMedicine.SellingPrice
                };
                CartItems.Add(newItem);
            }
            
            CartItems = new ObservableCollection<SaleItem>(CartItems); // Force trigger UI update
            UpdateTotal();
            CheckInteractions();
        }

        private void RemoveFromCart()
        {
            if (SelectedCartItem != null)
            {
                CartItems.Remove(SelectedCartItem);
                UpdateTotal();
                CheckInteractions();
            }
        }

        private void ClearCart()
        {
            CartItems.Clear();
            UpdateTotal();
            CheckInteractions();
        }

        private void CheckInteractions()
        {
            var medicines = CartItems.Select(c => c.Medicine).ToList();
            var warnings = _interactionService.CheckInteractions(medicines);
            
            if (warnings.Any())
            {
                InteractionWarnings = string.Join("\n", warnings);
            }
            else
            {
                InteractionWarnings = string.Empty;
            }
        }

        private void UpdateTotal()
        {
            TotalAmount = CartItems.Sum(item => item.TotalPrice);
        }

        private void Checkout()
        {
            if (!CartItems.Any()) return;

            try
            {
                using (var context = new AppDbContext())
                {
                    var sale = new Sale
                    {
                        SaleDate = DateTime.Now,
                        TotalAmount = TotalAmount,
                        UserId = PharmacyERP.Helpers.AppSession.CurrentUser?.Id ?? 1
                    };

                    context.Sales.Add(sale);
                    context.SaveChanges();

                    foreach (var item in CartItems)
                    {
                        // Deduct stock using FEFO (First Expire First Out)
                        var dbMedicine = context.Medicines.Include(m => m.Batches).FirstOrDefault(m => m.Id == item.MedicineId);
                        if (dbMedicine != null)
                        {
                            dbMedicine.StockQuantity -= item.Quantity;
                            var remainingToDeduct = item.Quantity;

                            if (dbMedicine.Batches != null)
                            {
                                var activeBatches = dbMedicine.Batches.Where(b => b.Quantity > 0).OrderBy(b => b.ExpiryDate).ToList();
                                foreach (var batch in activeBatches)
                                {
                                    if (remainingToDeduct <= 0) break;

                                    if (batch.Quantity >= remainingToDeduct)
                                    {
                                        batch.Quantity -= remainingToDeduct;
                                        remainingToDeduct = 0;
                                    }
                                    else
                                    {
                                        remainingToDeduct -= batch.Quantity;
                                        batch.Quantity = 0;
                                    }
                                }
                            }
                        }

                        // Detach medicine navigation property before adding to avoid EF tracking conflicts
                        item.Medicine = null; 
                        item.SaleId = sale.Id;
                        context.SaleItems.Add(item);
                    }
                    
                    context.SaveChanges();
                    
                    MessageBox.Show($"Sale completed successfully. Total: {TotalAmount:C}", "Checkout", MessageBoxButton.OK, MessageBoxImage.Information);
                    
                    // Show receipt preview/print
                    PrintReceipt(sale);

                    ClearCart();
                    LoadAllMedicines(); // Refresh stock
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Checkout failed: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void PrintReceipt(Sale sale)
        {
            try
            {
                using var context = new AppDbContext();
                var fullSale = context.Sales
                    .Include(s => s.User)
                    .Include(s => s.SaleItems)
                        .ThenInclude(si => si.Medicine)
                    .FirstOrDefault(s => s.Id == sale.Id);

                if (fullSale == null) return;

                var pharmacyInfo = SettingsViewModel.GetCurrentSettings();
                
                // Build a FlowDocument representing the thermal receipt block
                FlowDocument receiptDoc = new FlowDocument
                {
                    FontFamily = new FontFamily("Courier New"),
                    FontSize = 12,
                    PagePadding = new Thickness(0),
                    ColumnWidth = 300 // Standard 80mm thermal paper width approx
                };

                Paragraph header = new Paragraph();
                header.TextAlignment = TextAlignment.Center;
                header.Inlines.Add(new Bold(new Run(pharmacyInfo.PharmacyName + "\n")));
                header.Inlines.Add(new Run(pharmacyInfo.Address + "\n"));
                header.Inlines.Add(new Run("Tel: " + pharmacyInfo.Phone + "\n"));
                header.Inlines.Add(new Run("--------------------------------\n"));
                header.Inlines.Add(new Run($"Invoice No: {fullSale.Id}\n"));
                header.Inlines.Add(new Run($"Date: {fullSale.SaleDate:g}\n"));
                header.Inlines.Add(new Run($"Cashier: {fullSale.User?.Username}\n"));
                header.Inlines.Add(new Run("--------------------------------\n"));
                receiptDoc.Blocks.Add(header);

                Paragraph itemsPara = new Paragraph();
                foreach (var item in fullSale.SaleItems)
                {
                    string name = item.Medicine?.CommercialName ?? "Unknown";
                    if (name.Length > 20) name = name.Substring(0, 17) + "...";
                    
                    itemsPara.Inlines.Add(new Run($"{name.PadRight(20)} x{item.Quantity}\n"));
                    itemsPara.Inlines.Add(new Run($"   {item.UnitPrice:C}          {item.TotalPrice:C}\n"));
                }
                itemsPara.Inlines.Add(new Run("--------------------------------\n"));
                receiptDoc.Blocks.Add(itemsPara);

                Paragraph footer = new Paragraph();
                footer.TextAlignment = TextAlignment.Right;
                footer.Inlines.Add(new Bold(new Run($"TOTAL: {fullSale.TotalAmount:C}\n")));
                footer.Inlines.Add(new Run("\n"));
                footer.Inlines.Add(new Run("Thank You & Get Well Soon!\n"));
                footer.TextAlignment = TextAlignment.Center;
                receiptDoc.Blocks.Add(footer);

                var pd = new PrintDialog();
                // We ask user for printer selection
                if (pd.ShowDialog() == true)
                {
                    IDocumentPaginatorSource idpSource = receiptDoc;
                    pd.PrintDocument(idpSource.DocumentPaginator, "Pharmacy Receipt_" + fullSale.Id);
                }
                else
                {
                    // If user cancels printing dialog, we can fallback to save txt or just show a message
                    MessageBox.Show("Printing was cancelled.", "Print Cancelled", MessageBoxButton.OK, MessageBoxImage.Information);
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Failed to print receipt: {ex.Message}", "Printing Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }
    }
}
