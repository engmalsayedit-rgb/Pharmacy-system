using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows;
using System.Windows.Input;
using Microsoft.EntityFrameworkCore;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;

namespace PharmacyERP.ViewModels
{
    public class RefundsViewModel : BaseViewModel
    {
        private string _invoiceIdSearch;
        private Sale _currentSale;
        private ObservableCollection<SaleItem> _saleItems;
        private SaleItem _selectedItem;

        public string InvoiceIdSearch
        {
            get => _invoiceIdSearch;
            set => SetProperty(ref _invoiceIdSearch, value);
        }

        public Sale CurrentSale
        {
            get => _currentSale;
            set => SetProperty(ref _currentSale, value);
        }

        public ObservableCollection<SaleItem> SaleItems
        {
            get => _saleItems;
            set => SetProperty(ref _saleItems, value);
        }

        public SaleItem SelectedItem
        {
            get => _selectedItem;
            set => SetProperty(ref _selectedItem, value);
        }

        public ICommand SearchInvoiceCommand { get; }
        public ICommand RefundItemCommand { get; }

        public RefundsViewModel()
        {
            SearchInvoiceCommand = new RelayCommand(_ => SearchInvoice());
            RefundItemCommand = new RelayCommand(_ => RefundItem(), _ => SelectedItem != null);
        }

        private void SearchInvoice()
        {
            if (!int.TryParse(InvoiceIdSearch, out int invoiceId))
            {
                MessageBox.Show("Please enter a valid numeric Invoice ID.", "Invalid format", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            try
            {
                using var context = new AppDbContext();
                var sale = context.Sales
                    .Include(s => s.User)
                    .Include(s => s.SaleItems)
                        .ThenInclude(si => si.Medicine)
                    .FirstOrDefault(s => s.Id == invoiceId);

                if (sale == null)
                {
                    MessageBox.Show("Invoice not found.", "Search Result", MessageBoxButton.OK, MessageBoxImage.Information);
                    CurrentSale = null;
                    SaleItems = null;
                    return;
                }

                CurrentSale = sale;
                SaleItems = new ObservableCollection<SaleItem>(sale.SaleItems);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Search failed: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void RefundItem()
        {
            if (SelectedItem == null || CurrentSale == null) return;

            var confirm = MessageBox.Show($"Are you sure you want to refund {SelectedItem.Quantity}x of {SelectedItem.Medicine.CommercialName}?", 
                "Confirm Refund", MessageBoxButton.YesNo, MessageBoxImage.Warning);
            
            if (confirm != MessageBoxResult.Yes) return;

            try
            {
                using var context = new AppDbContext();
                
                // Fetch the actual record
                var saleItem = context.SaleItems.Find(SelectedItem.Id);
                var sale = context.Sales.Include(s => s.SaleItems).FirstOrDefault(s => s.Id == CurrentSale.Id);
                var medicine = context.Medicines.Include(m => m.Batches).FirstOrDefault(m => m.Id == SelectedItem.MedicineId);

                if (saleItem != null && sale != null && medicine != null)
                {
                    // Subtract amount from sale total
                    sale.TotalAmount -= saleItem.TotalPrice;

                    // Re-add stock quantity globally
                    medicine.StockQuantity += saleItem.Quantity;

                    // Add quantity back to the first available batch (or create a refund batch)
                    var activeBatch = medicine.Batches?.OrderByDescending(b => b.ExpiryDate).FirstOrDefault();
                    if (activeBatch != null)
                    {
                        activeBatch.Quantity += saleItem.Quantity;
                    }
                    else
                    {
                        // Create a generic batch for refunded items with 1 Year expiry
                        medicine.Batches ??= new System.Collections.Generic.List<MedicineBatch>();
                        medicine.Batches.Add(new MedicineBatch
                        {
                            BatchNumber = $"REFUND-{DateTime.Now:MMddHHmm}",
                            Quantity = saleItem.Quantity,
                            ExpiryDate = DateTime.Now.AddYears(1)
                        });
                    }

                    // Remove item from DB
                    context.SaleItems.Remove(saleItem);
                    context.SaveChanges();

                    MessageBox.Show("Refund processed successfully. Stock has been updated.", "Refund Success", MessageBoxButton.OK, MessageBoxImage.Information);
                    
                    // Refresh view
                    SearchInvoice();
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Refund process failed: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }
    }
}
