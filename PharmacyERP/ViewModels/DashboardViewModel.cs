using System;
using System.Linq;
using System.Collections.Generic;
using System.Windows.Input;
using PharmacyERP.Models;
using LiveChartsCore;
using LiveChartsCore.SkiaSharpView;
using LiveChartsCore.SkiaSharpView.Painting;
using SkiaSharp;
using Microsoft.EntityFrameworkCore;

namespace PharmacyERP.ViewModels
{
    public class DashboardViewModel : BaseViewModel
    {
        private decimal _totalSalesToday;
        private int _totalMedicinesInStock;
        private int _lowStockAlerts;
        private int _expiredMedicinesAlerts;
        private ObservableCollection<MedicineBatch> _expiringBatches;
        
        public ObservableCollection<MedicineBatch> ExpiringBatches
        {
            get => _expiringBatches;
            set => SetProperty(ref _expiringBatches, value);
        }
        
        public decimal TotalSalesToday
        {
            get => _totalSalesToday;
            set => SetProperty(ref _totalSalesToday, value);
        }

        public int TotalMedicinesInStock
        {
            get => _totalMedicinesInStock;
            set => SetProperty(ref _totalMedicinesInStock, value);
        }

        public int LowStockAlerts
        {
            get => _lowStockAlerts;
            set => SetProperty(ref _lowStockAlerts, value);
        }

        public int ExpiredMedicinesAlerts
        {
            get => _expiredMedicinesAlerts;
            set => SetProperty(ref _expiredMedicinesAlerts, value);
        }

        private ISeries[] _salesTrendSeries;
        public ISeries[] SalesTrendSeries
        {
            get => _salesTrendSeries;
            set => SetProperty(ref _salesTrendSeries, value);
        }

        private Axis[] _salesXAxes;
        public Axis[] SalesXAxes
        {
            get => _salesXAxes;
            set => SetProperty(ref _salesXAxes, value);
        }

        private ISeries[] _topSellingSeries;
        public ISeries[] TopSellingSeries
        {
            get => _topSellingSeries;
            set => SetProperty(ref _topSellingSeries, value);
        }

        public ICommand RefreshCommand { get; }

        public DashboardViewModel()
        {
            RefreshCommand = new RelayCommand(_ => LoadDashboardMetrics());
            LoadDashboardMetrics();
        }

        public void LoadDashboardMetrics()
        {
            try
            {
                using (var context = new AppDbContext())
                {
                    context.Database.EnsureCreated();

                    var today = DateTime.Today;

                    TotalSalesToday = context.Sales
                        .Where(s => s.SaleDate >= today)
                        .Sum(s => s.TotalAmount);

                    TotalMedicinesInStock = context.Medicines.Count();

                    LowStockAlerts = context.Medicines.Count(m => m.StockQuantity <= 5 && m.StockQuantity > 0);

                    ExpiredMedicinesAlerts = context.MedicineBatches.Count(m => m.Quantity > 0 && m.ExpiryDate <= DateTime.Now.AddDays(30));

                    var expiring = context.MedicineBatches
                        .Include(m => m.Medicine)
                        .Where(m => m.Quantity > 0 && m.ExpiryDate <= DateTime.Now.AddDays(30))
                        .OrderBy(m => m.ExpiryDate)
                        .ToList();
                    ExpiringBatches = new ObservableCollection<MedicineBatch>(expiring);

                    // Charts Data
                    var sevenDaysAgo = today.AddDays(-6);
                    var recentSales = context.Sales.Where(s => s.SaleDate >= sevenDaysAgo).ToList();
                    var salesByDay = recentSales.GroupBy(s => s.SaleDate.Date)
                                                .ToDictionary(g => g.Key, g => (double)g.Sum(s => s.TotalAmount));

                    var salesValues = new double[7];
                    var daysLabels = new string[7];

                    for (int i = 0; i < 7; i++)
                    {
                        var d = sevenDaysAgo.AddDays(i);
                        daysLabels[i] = d.ToString("dd MMM");
                        salesValues[i] = salesByDay.ContainsKey(d) ? salesByDay[d] : 0;
                    }

                    SalesTrendSeries = new ISeries[]
                    {
                        new LineSeries<double>
                        {
                            Values = salesValues,
                            Name = "Sales ($)",
                            Fill = new SolidColorPaint(SKColors.LightBlue) { StrokeThickness = 0 },
                            Stroke = new SolidColorPaint(SKColors.DodgerBlue) { StrokeThickness = 3 },
                            GeometrySize = 8,
                            GeometryStroke = new SolidColorPaint(SKColors.White) { StrokeThickness = 2 }
                        }
                    };

                    SalesXAxes = new Axis[]
                    {
                        new Axis
                        {
                            Labels = daysLabels,
                            LabelsRotation = 15
                        }
                    };

                    var topMedicines = context.SaleItems
                        .Include(si => si.Medicine)
                        .AsEnumerable()
                        .GroupBy(si => si.Medicine.CommercialName)
                        .Select(g => new { MedicineName = g.Key, TotalQty = g.Sum(si => si.Quantity) })
                        .OrderByDescending(x => x.TotalQty)
                        .Take(5)
                        .ToList();

                    var pieSeries = new List<ISeries>();
                    foreach (var item in topMedicines)
                    {
                        pieSeries.Add(new PieSeries<int>
                        {
                            Values = new[] { item.TotalQty },
                            Name = item.MedicineName,
                            DataLabelsPosition = LiveChartsCore.Measure.PolarLabelsPosition.Middle,
                            DataLabelsFormatter = point => $"{point.Coordinate.PrimaryValue} Unit"
                        });
                    }

                    if (!pieSeries.Any())
                    {
                        pieSeries.Add(new PieSeries<int> { Values = new[] { 1 }, Name = "No Data Yet" });
                    }

                    TopSellingSeries = pieSeries.ToArray();
                }
            }
            catch { }
        }
    }
}
