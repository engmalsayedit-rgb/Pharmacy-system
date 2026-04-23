using PharmacyERP.ViewModels;
using System.Windows;

namespace PharmacyERP.Views
{
    public partial class LoginWindow : Window
    {
        public LoginWindow()
        {
            InitializeComponent();
            var vm = new LoginViewModel();
            // Securely pass the password to the ViewModel without binding
            vm.GetPassword = () => PasswordBox.Password;
            DataContext = vm;
        }
    }
}
