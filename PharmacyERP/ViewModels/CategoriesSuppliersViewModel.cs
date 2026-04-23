using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows;
using System.Windows.Input;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;

namespace PharmacyERP.ViewModels
{
    public class CategoriesSuppliersViewModel : BaseViewModel
    {
        private ObservableCollection<Category> _categories;
        private Category _selectedCategory;
        private string _newCategoryName;

        private ObservableCollection<Supplier> _suppliers;
        private Supplier _selectedSupplier;
        private string _newSupplierName;
        private string _supplierContact;
        private string _supplierPhone;
        private string _supplierEmail;

        public ObservableCollection<Category> Categories { get => _categories; set => SetProperty(ref _categories, value); }
        public Category SelectedCategory { get => _selectedCategory; set => SetProperty(ref _selectedCategory, value); }
        public string NewCategoryName { get => _newCategoryName; set => SetProperty(ref _newCategoryName, value); }

        public ObservableCollection<Supplier> Suppliers { get => _suppliers; set => SetProperty(ref _suppliers, value); }
        public Supplier SelectedSupplier { get => _selectedSupplier; set => SetProperty(ref _selectedSupplier, value); }
        public string NewSupplierName { get => _newSupplierName; set => SetProperty(ref _newSupplierName, value); }
        public string SupplierContact { get => _supplierContact; set => SetProperty(ref _supplierContact, value); }
        public string SupplierPhone { get => _supplierPhone; set => SetProperty(ref _supplierPhone, value); }
        public string SupplierEmail { get => _supplierEmail; set => SetProperty(ref _supplierEmail, value); }

        public ICommand AddCategoryCommand { get; }
        public ICommand DeleteCategoryCommand { get; }
        public ICommand AddSupplierCommand { get; }
        public ICommand DeleteSupplierCommand { get; }

        public CategoriesSuppliersViewModel()
        {
            AddCategoryCommand = new RelayCommand(_ => AddCategory());
            DeleteCategoryCommand = new RelayCommand(_ => DeleteCategory());
            AddSupplierCommand = new RelayCommand(_ => AddSupplier());
            DeleteSupplierCommand = new RelayCommand(_ => DeleteSupplier());

            RefreshData();
        }

        private void RefreshData()
        {
            using var context = new AppDbContext();
            context.Database.EnsureCreated();
            Categories = new ObservableCollection<Category>(context.Categories.ToList());
            Suppliers = new ObservableCollection<Supplier>(context.Suppliers.ToList());
        }

        private void AddCategory()
        {
            if (string.IsNullOrWhiteSpace(NewCategoryName)) return;
            using var context = new AppDbContext();
            context.Categories.Add(new Category { Name = NewCategoryName });
            context.SaveChanges();
            NewCategoryName = string.Empty;
            RefreshData();
        }

        private void DeleteCategory()
        {
            if (SelectedCategory == null) return;
            using var context = new AppDbContext();
            var item = context.Categories.Find(SelectedCategory.Id);
            if (item != null)
            {
                context.Categories.Remove(item);
                context.SaveChanges();
            }
            RefreshData();
        }

        private void AddSupplier()
        {
            if (string.IsNullOrWhiteSpace(NewSupplierName)) return;
            using var context = new AppDbContext();
            context.Suppliers.Add(new Supplier 
            { 
                Name = NewSupplierName,
                ContactPerson = SupplierContact,
                Phone = SupplierPhone,
                Email = SupplierEmail
            });
            context.SaveChanges();
            NewSupplierName = string.Empty;
            SupplierContact = string.Empty;
            SupplierPhone = string.Empty;
            SupplierEmail = string.Empty;
            RefreshData();
        }

        private void DeleteSupplier()
        {
            if (SelectedSupplier == null) return;
            using var context = new AppDbContext();
            var item = context.Suppliers.Find(SelectedSupplier.Id);
            if (item != null)
            {
                context.Suppliers.Remove(item);
                context.SaveChanges();
            }
            RefreshData();
        }
    }
}
