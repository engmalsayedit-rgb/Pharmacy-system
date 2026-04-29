using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows;
using System.Windows.Input;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;
using Microsoft.EntityFrameworkCore;

namespace PharmacyERP.ViewModels
{
    public class InventoryViewModel : BaseViewModel
    {
        private ObservableCollection<Medicine> _medicines;
        private Medicine _selectedMedicine;

        // Collections for the selected medicine
        private ObservableCollection<MedicineBatch> _medicineBatches;
        private ObservableCollection<MedicineBarcode> _medicineBarcodes;
        private MedicineBatch _selectedBatch;
        private MedicineBarcode _selectedBarcode;
        private string _newBarcode;

        // Form Fields
        private string _searchQuery;
        private string _commercialName;
        private string _activeIngredient;
        private string _barcode;
        private decimal _purchasePrice;
        private decimal _sellingPrice;
        private int _stockQuantity;
        private DateTime _expiryDate = DateTime.Now.AddYears(1);
        private string _manufacturer;
        private Category _selectedCategory;
        private Supplier _selectedSupplier;
        private ObservableCollection<Category> _allCategories;
        private ObservableCollection<Supplier> _allSuppliers;

        public ObservableCollection<Medicine> Medicines
        {
            get => _medicines;
            set => SetProperty(ref _medicines, value);
        }

        public ObservableCollection<Category> AllCategories { get => _allCategories; set => SetProperty(ref _allCategories, value); }
        public ObservableCollection<Supplier> AllSuppliers { get => _allSuppliers; set => SetProperty(ref _allSuppliers, value); }

        public Category SelectedCategory { get => _selectedCategory; set => SetProperty(ref _selectedCategory, value); }
        public Supplier SelectedSupplier { get => _selectedSupplier; set => SetProperty(ref _selectedSupplier, value); }

        public Medicine SelectedMedicine
        {
            get => _selectedMedicine;
            set
            {
                if (SetProperty(ref _selectedMedicine, value))
                {
                    if (_selectedMedicine != null)
                    {
                        // Copy values to form
                        CommercialName = _selectedMedicine.CommercialName;
                        ActiveIngredient = _selectedMedicine.ActiveIngredient;
                        Barcode = _selectedMedicine.Barcode;
                        PurchasePrice = _selectedMedicine.PurchasePrice;
                        SellingPrice = _selectedMedicine.SellingPrice;
                        StockQuantity = 0; // Reset to 0 so saving will just add stock if > 0
                        ExpiryDate = DateTime.Now.AddYears(1);
                        Manufacturer = _selectedMedicine.Manufacturer;

                        // Find category and supplier in lists
                        SelectedCategory = AllCategories?.FirstOrDefault(c => c.Id == _selectedMedicine.CategoryId);
                        SelectedSupplier = AllSuppliers?.FirstOrDefault(s => s.Id == _selectedMedicine.SupplierId);

                        // Load Batches and Barcodes
                        using var context = new AppDbContext();
                        var med = context.Medicines.Include(m => m.Batches).Include(m => m.Barcodes).FirstOrDefault(m => m.Id == _selectedMedicine.Id);
                        if (med != null)
                        {
                            MedicineBatches = new ObservableCollection<MedicineBatch>(med.Batches ?? new System.Collections.Generic.List<MedicineBatch>());
                            MedicineBarcodes = new ObservableCollection<MedicineBarcode>(med.Barcodes ?? new System.Collections.Generic.List<MedicineBarcode>());
                        }
                    }
                    else
                    {
                        MedicineBatches = new ObservableCollection<MedicineBatch>();
                        MedicineBarcodes = new ObservableCollection<MedicineBarcode>();
                    }
                }
            }
        }

        public ObservableCollection<MedicineBatch> MedicineBatches { get => _medicineBatches; set => SetProperty(ref _medicineBatches, value); }
        public ObservableCollection<MedicineBarcode> MedicineBarcodes { get => _medicineBarcodes; set => SetProperty(ref _medicineBarcodes, value); }
        public MedicineBatch SelectedBatch { get => _selectedBatch; set => SetProperty(ref _selectedBatch, value); }
        public MedicineBarcode SelectedBarcode { get => _selectedBarcode; set => SetProperty(ref _selectedBarcode, value); }
        public string NewBarcode { get => _newBarcode; set => SetProperty(ref _newBarcode, value); }

        // Properties
        public string SearchQuery
        {
            get => _searchQuery;
            set
            {
                if (SetProperty(ref _searchQuery, value))
                {
                    LoadMedicines();
                }
            }
        }

        public string CommercialName { get => _commercialName; set => SetProperty(ref _commercialName, value); }
        public string ActiveIngredient { get => _activeIngredient; set => SetProperty(ref _activeIngredient, value); }
        public string Barcode { get => _barcode; set => SetProperty(ref _barcode, value); }
        public decimal PurchasePrice { get => _purchasePrice; set => SetProperty(ref _purchasePrice, value); }
        public decimal SellingPrice { get => _sellingPrice; set => SetProperty(ref _sellingPrice, value); }
        public int StockQuantity { get => _stockQuantity; set => SetProperty(ref _stockQuantity, value); }
        public DateTime ExpiryDate { get => _expiryDate; set => SetProperty(ref _expiryDate, value); }
        public string Manufacturer { get => _manufacturer; set => SetProperty(ref _manufacturer, value); }

        // Commands
        public ICommand LoadMedicinesCommand { get; }
        public ICommand SaveMedicineCommand { get; }
        public ICommand DeleteMedicineCommand { get; }
        public ICommand ClearFormCommand { get; }
        public ICommand AddBarcodeCommand { get; }
        public ICommand DeleteBarcodeCommand { get; }
        public ICommand DeleteBatchCommand { get; }

        public InventoryViewModel()
        {
            LoadMedicinesCommand = new RelayCommand(_ => LoadMedicines());
            SaveMedicineCommand = new RelayCommand(_ => SaveMedicine(), _ => CanSaveMedicine());
            DeleteMedicineCommand = new RelayCommand(_ => DeleteMedicine(), _ => SelectedMedicine != null);
            ClearFormCommand = new RelayCommand(_ => ClearForm());
            AddBarcodeCommand = new RelayCommand(_ => AddBarcode(), _ => SelectedMedicine != null && !string.IsNullOrWhiteSpace(NewBarcode));
            DeleteBarcodeCommand = new RelayCommand(_ => DeleteBarcode(), _ => SelectedBarcode != null);
            DeleteBatchCommand = new RelayCommand(_ => DeleteBatch(), _ => SelectedBatch != null);

            // Load initial data
            LoadMedicines();
        }

        private void LoadMedicines()
        {
            try
            {
                using (var context = new AppDbContext())
                {
                    context.Database.EnsureCreated(); // Ensure DB exists for now
                    AllCategories = new ObservableCollection<Category>(context.Categories.ToList());
                    AllSuppliers = new ObservableCollection<Supplier>(context.Suppliers.ToList());
                    
                    var query = context.Medicines.Include(m => m.Barcodes).Include(m => m.Batches).AsQueryable();
                    
                    if (!string.IsNullOrWhiteSpace(SearchQuery))
                    {
                        var lowerQuery = SearchQuery.ToLower();
                        query = query.Where(m => m.CommercialName.ToLower().Contains(lowerQuery) || 
                                               m.ActiveIngredient.ToLower().Contains(lowerQuery) ||
                                               m.Barcode == lowerQuery);
                    }
                    
                    Medicines = new ObservableCollection<Medicine>(query.ToList());
                }
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Failed to load data: {ex.Message}", "Database Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private bool CanSaveMedicine()
        {
            return !string.IsNullOrWhiteSpace(CommercialName) &&
                   !string.IsNullOrWhiteSpace(ActiveIngredient) &&
                   PurchasePrice >= 0 && SellingPrice >= 0 &&
                   StockQuantity >= 0;
        }

        private void SaveMedicine()
        {
            try
            {
                using (var context = new AppDbContext())
                {
                    if (SelectedMedicine == null)
                    {
                        // Add new
                        var newMed = new Medicine
                        {
                            CommercialName = CommercialName,
                            ActiveIngredient = ActiveIngredient,
                            Barcode = Barcode,
                            PurchasePrice = PurchasePrice,
                            SellingPrice = SellingPrice,
                            StockQuantity = StockQuantity,
                            Manufacturer = Manufacturer,
                            CategoryId = SelectedCategory?.Id,
                            SupplierId = SelectedSupplier?.Id,
                            Batches = new System.Collections.Generic.List<MedicineBatch>()
                        };
                        
                        if (StockQuantity > 0)
                        {
                            newMed.Batches.Add(new MedicineBatch
                            {
                                BatchNumber = $"B-{DateTime.Now:yyMMdd}-{new Random().Next(100, 999)}",
                                ExpiryDate = ExpiryDate,
                                Quantity = StockQuantity
                            });
                        }
                        
                        context.Medicines.Add(newMed);
                    }
                    else
                    {
                        // Update existing
                        var existingMed = context.Medicines.Include(m => m.Batches).FirstOrDefault(m => m.Id == SelectedMedicine.Id);
                        if (existingMed != null)
                        {
                            existingMed.CommercialName = CommercialName;
                            existingMed.ActiveIngredient = ActiveIngredient;
                            existingMed.Barcode = Barcode;
                            existingMed.PurchasePrice = PurchasePrice;
                            existingMed.SellingPrice = SellingPrice;
                            existingMed.Manufacturer = Manufacturer;
                            existingMed.CategoryId = SelectedCategory?.Id;
                            existingMed.SupplierId = SelectedSupplier?.Id;
                            
                            // Add new stock as a new batch
                            if (StockQuantity > 0)
                            {
                                existingMed.Batches ??= new System.Collections.Generic.List<MedicineBatch>();
                                existingMed.Batches.Add(new MedicineBatch
                                {
                                    BatchNumber = $"B-{DateTime.Now:yyMMdd}-{new Random().Next(100, 999)}",
                                    ExpiryDate = ExpiryDate,
                                    Quantity = StockQuantity
                                });
                                existingMed.StockQuantity += StockQuantity;
                            }
                        }
                    }
                    context.SaveChanges();
                }

                LoadMedicines(); // Refresh grid
                ClearForm();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Error saving medicine: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void DeleteMedicine()
        {
            if (SelectedMedicine == null) return;

            var result = MessageBox.Show($"Are you sure you want to delete {SelectedMedicine.CommercialName}?", "Confirm Delete", MessageBoxButton.YesNo, MessageBoxImage.Warning);
            if (result == MessageBoxResult.Yes)
            {
                try
                {
                    using (var context = new AppDbContext())
                    {
                        var medToRemove = context.Medicines.Find(SelectedMedicine.Id);
                        if (medToRemove != null)
                        {
                            context.Medicines.Remove(medToRemove);
                            context.SaveChanges();
                        }
                    }
                    LoadMedicines();
                    ClearForm();
                }
                catch (Exception ex)
                {
                    MessageBox.Show($"Error deleting medicine: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
                }
            }
        }

        private void AddBarcode()
        {
            if (SelectedMedicine == null || string.IsNullOrWhiteSpace(NewBarcode)) return;
            try
            {
                using var context = new AppDbContext();
                context.MedicineBarcodes.Add(new MedicineBarcode { MedicineId = SelectedMedicine.Id, Barcode = NewBarcode });
                context.SaveChanges();
                NewBarcode = string.Empty;
                
                // Refresh barcodes
                var med = context.Medicines.Include(m => m.Barcodes).FirstOrDefault(m => m.Id == SelectedMedicine.Id);
                MedicineBarcodes = new ObservableCollection<MedicineBarcode>(med?.Barcodes ?? new System.Collections.Generic.List<MedicineBarcode>());
            }
            catch { }
        }

        private void DeleteBarcode()
        {
            if (SelectedBarcode == null) return;
            try
            {
                using var context = new AppDbContext();
                var bc = context.MedicineBarcodes.Find(SelectedBarcode.Id);
                if (bc != null)
                {
                    context.MedicineBarcodes.Remove(bc);
                    context.SaveChanges();
                }
                MedicineBarcodes.Remove(SelectedBarcode);
            }
            catch { }
        }

        private void DeleteBatch()
        {
            if (SelectedBatch == null) return;
            try
            {
                using var context = new AppDbContext();
                var b = context.MedicineBatches.Find(SelectedBatch.Id);
                if (b != null)
                {
                    context.MedicineBatches.Remove(b);
                    // Also deduct from global stock quantity
                    var med = context.Medicines.Find(b.MedicineId);
                    if (med != null)
                    {
                        med.StockQuantity -= b.Quantity;
                        if (med.StockQuantity < 0) med.StockQuantity = 0;
                    }
                    context.SaveChanges();
                }
                MedicineBatches.Remove(SelectedBatch);
                LoadMedicines(); // Refresh grid
            }
            catch { }
        }

        private void ClearForm()
        {
            SelectedMedicine = null;
            CommercialName = string.Empty;
            ActiveIngredient = string.Empty;
            Barcode = string.Empty;
            PurchasePrice = 0;
            SellingPrice = 0;
            StockQuantity = 0;
            ExpiryDate = DateTime.Now.AddYears(1);
            Manufacturer = string.Empty;
            MedicineBatches?.Clear();
            MedicineBarcodes?.Clear();
            NewBarcode = string.Empty;
        }
    }
}
