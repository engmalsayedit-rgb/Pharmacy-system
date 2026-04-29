using System.Windows.Controls;
using PharmacyERP.ViewModels;

namespace PharmacyERP.Views
{
    public partial class RefundsView : UserControl
    {
        public RefundsView()
        {
            InitializeComponent();
            DataContext = new RefundsViewModel();
        }
    }
}
