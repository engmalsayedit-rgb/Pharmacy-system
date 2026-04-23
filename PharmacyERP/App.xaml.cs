using System.Windows;
using PharmacyERP.Views;

namespace PharmacyERP
{
    public partial class App : Application
    {
        protected override void OnStartup(StartupEventArgs e)
        {
            base.OnStartup(e);

            // Show login window on startup instead of going straight to main window
            var loginWindow = new LoginWindow();
            loginWindow.Show();
        }
    }
}
