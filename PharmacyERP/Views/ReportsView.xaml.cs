using System.Windows.Controls;
using PharmacyERP.ViewModels;

namespace PharmacyERP.Views
{
    public partial class ReportsView : UserControl
    {
        public ReportsView()
        {
            InitializeComponent();
            DataContext = new ReportsViewModel();
        }
    }
}
