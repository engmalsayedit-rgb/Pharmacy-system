using System.Windows;
using System.Windows.Controls;
using System.Windows.Input;

namespace PharmacyERP.Views
{
    public partial class POSView : UserControl
    {
        public POSView()
        {
            InitializeComponent();
        }

        private void UserControl_PreviewKeyDown(object sender, KeyEventArgs e)
        {
            if (e.Key == Key.F2)
            {
                SearchBox.Focus();
                e.Handled = true;
            }
        }
    }
}
