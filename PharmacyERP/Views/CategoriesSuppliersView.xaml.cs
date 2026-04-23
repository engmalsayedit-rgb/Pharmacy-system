using System.Windows.Controls;
using PharmacyERP.ViewModels;

namespace PharmacyERP.Views
{
    public partial class CategoriesSuppliersView : UserControl
    {
        public CategoriesSuppliersView()
        {
            InitializeComponent();
            DataContext = new CategoriesSuppliersViewModel();
        }
    }
}
