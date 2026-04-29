using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows.Input;
using Microsoft.EntityFrameworkCore;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;

namespace PharmacyERP.ViewModels
{
    public class ReportsViewModel : BaseViewModel
    {
        private ObservableCollection<Sale> _salesHistory;
        private Sale _selectedSale;
        private ObservableCollection<SaleItem> _selectedSaleItems;
        private DateTime _startDate = DateTime.Today.AddDays(-30);
        private DateTime _endDate = DateTime.Today;
        private decimal _totalRevenue;
        private int _totalSalesCount;

        public ObservableCollection<Sale> SalesHistory
        {
            get => _salesHistory;
            set => SetProperty(ref _salesHistory, value);
        }

        public Sale SelectedSale
        {
            get => _selectedSale;
            set
            {
                if (SetProperty(ref _selectedSale, value))
                {
                    LoadSelectedSaleItems();
                }
            }
        }

        public ObservableCollection<SaleItem> SelectedSaleItems
        {
            get => _selectedSaleItems;
            set => SetProperty(ref _selectedSaleItems, value);
        }

        public DateTime StartDate
        {
            get => _startDate;
            set
            {
                if (SetProperty(ref _startDate, value))
                    LoadReports();
            }
        }

        public DateTime EndDate
        {
            get => _endDate;
            set
            {
                if (SetProperty(ref _endDate, value))
                    LoadReports();
            }
        }

        public decimal TotalRevenue
        {
            get => _totalRevenue;
            set => SetProperty(ref _totalRevenue, value);
        }

        public int TotalSalesCount
        {
            get => _totalSalesCount;
            set => SetProperty(ref _totalSalesCount, value);
        }

        public ICommand RefreshCommand { get; }

        public ReportsViewModel()
        {
            RefreshCommand = new RelayCommand(_ => LoadReports());
            LoadReports();
        }

        private void LoadReports()
        {
            try
            {
                using var context = new AppDbContext();
                // Ensure the datetimes include the full EndDate
                var targetEndDate = EndDate.Date.AddDays(1).AddTicks(-1);
                var targetStartDate = StartDate.Date;

                var query = context.Sales
                    .Include(s => s.User)
                    .Where(s => s.SaleDate >= targetStartDate && s.SaleDate <= targetEndDate)
                    .OrderByDescending(s => s.SaleDate);

                var sales = query.ToList();
                SalesHistory = new ObservableCollection<Sale>(sales);

                TotalSalesCount = sales.Count;
                TotalRevenue = sales.Sum(s => s.TotalAmount);
            }
            catch { }
        }

        private void LoadSelectedSaleItems()
        {
            if (SelectedSale == null)
            {
                SelectedSaleItems = new ObservableCollection<SaleItem>();
                return;
            }

            try
            {
                using var context = new AppDbContext();
                var saleWithItems = context.Sales
                    .Include(s => s.SaleItems)
                    .ThenInclude(i => i.Medicine)
                    .FirstOrDefault(s => s.Id == SelectedSale.Id);

                if (saleWithItems != null)
                {
                    SelectedSaleItems = new ObservableCollection<SaleItem>(saleWithItems.SaleItems);
                }
            }
            catch { }
        }
    }
}
