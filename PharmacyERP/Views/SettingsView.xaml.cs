using System.Windows.Controls;
using PharmacyERP.ViewModels;

namespace PharmacyERP.Views
{
    public partial class SettingsView : UserControl
    {
        public SettingsView()
        {
            InitializeComponent();
            DataContext = new SettingsViewModel();
        }
    }
}
