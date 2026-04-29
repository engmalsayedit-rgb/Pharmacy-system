using System.Windows.Input;

namespace PharmacyERP.ViewModels
{
    public class MainViewModel : BaseViewModel
    {
        private object _currentView;

        public object CurrentView
        {
            get => _currentView;
            set => SetProperty(ref _currentView, value);
        }

        private string _connectionStatus = "Checking Connection...";
        public string ConnectionStatus
        {
            get => _connectionStatus;
            set => SetProperty(ref _connectionStatus, value);
        }

        private string _syncStatus = "Up to date";
        public string SyncStatus
        {
            get => _syncStatus;
            set => SetProperty(ref _syncStatus, value);
        }
        
        public string CurrentUserName => PharmacyERP.Helpers.AppSession.CurrentUser?.Username ?? "Unknown";

        public System.Windows.Visibility IsAdminVisible => 
            PharmacyERP.Helpers.AppSession.IsAdmin ? System.Windows.Visibility.Visible : System.Windows.Visibility.Collapsed;

        public ICommand NavigateDashboardCommand { get; }
        public ICommand NavigateInventoryCommand { get; }
        public ICommand NavigatePOSCommand { get; }
        public ICommand NavigateUsersCommand { get; }
        public ICommand NavigateCategoriesCommand { get; }
        public ICommand NavigateSettingsCommand { get; }
        public ICommand NavigateReportsCommand { get; }
        public ICommand NavigateRefundsCommand { get; }

        public MainViewModel()
        {
            NavigateDashboardCommand = new RelayCommand(_ => CurrentView = new DashboardViewModel());
            NavigateInventoryCommand = new RelayCommand(_ => CurrentView = new InventoryViewModel());
            NavigatePOSCommand = new RelayCommand(_ => CurrentView = new POSViewModel());
            NavigateUsersCommand = new RelayCommand(_ => CurrentView = new UsersViewModel());
            NavigateCategoriesCommand = new RelayCommand(_ => CurrentView = new CategoriesSuppliersViewModel());
            NavigateSettingsCommand = new RelayCommand(_ => CurrentView = new SettingsViewModel());
            NavigateReportsCommand = new RelayCommand(_ => CurrentView = new ReportsViewModel());
            NavigateRefundsCommand = new RelayCommand(_ => CurrentView = new RefundsViewModel());

            // Default startup view based on roles
            if (PharmacyERP.Helpers.AppSession.IsAdmin)
            {
                CurrentView = new DashboardViewModel();
            }
            else
            {
                CurrentView = new POSViewModel(); // Cashier only gets POS
            }

            // Setup offline sync service
            PharmacyERP.Services.OfflineSyncService.Instance.OnConnectionStatusChanged += isOnline =>
            {
                System.Windows.Application.Current.Dispatcher.Invoke(() =>
                {
                    ConnectionStatus = isOnline ? "Online" : "Offline";
                });
            };

            PharmacyERP.Services.OfflineSyncService.Instance.OnSyncProgressChanged += (synced, total) =>
            {
                System.Windows.Application.Current.Dispatcher.Invoke(() =>
                {
                    SyncStatus = $"Syncing {synced}/{total}...";
                    if (synced == total)
                    {
                        System.Threading.Tasks.Task.Delay(2000).ContinueWith(_ => 
                        {
                            System.Windows.Application.Current.Dispatcher.Invoke(() => SyncStatus = "Up to date");
                        });
                    }
                });
            };

            PharmacyERP.Services.OfflineSyncService.Instance.Start();
        }
    }
}
