using System;
using System.Linq;
using System.Net.NetworkInformation;
using System.Threading;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using PharmacyERP.Models;

namespace PharmacyERP.Services
{
    public class OfflineSyncService
    {
        private static OfflineSyncService _instance;
        private Timer _syncTimer;
        private bool _isSyncing = false;
        private bool _isOnline = false;

        public event Action<bool> OnConnectionStatusChanged;
        public event Action<int, int> OnSyncProgressChanged; // Synced Count, Total Pending

        public static OfflineSyncService Instance => _instance ??= new OfflineSyncService();

        private OfflineSyncService()
        {
        }

        public void Start()
        {
            // Run sync every minute
            _syncTimer = new Timer(async _ => await CheckAndSync(), null, TimeSpan.Zero, TimeSpan.FromMinutes(1));
        }

        public void Stop()
        {
            _syncTimer?.Change(Timeout.Infinite, 0);
        }

        private async Task CheckAndSync()
        {
            if (_isSyncing) return;
            _isSyncing = true;

            try
            {
                // 1. Check Internet/Network Connection
                bool isNetworkConnected = CheckConnection();
                if (isNetworkConnected != _isOnline)
                {
                    _isOnline = isNetworkConnected;
                    OnConnectionStatusChanged?.Invoke(_isOnline);
                }

                if (!_isOnline) return;

                // 2. Perform Sync
                using (var context = new AppDbContext())
                {
                    var unsyncedSales = await context.Sales.Where(s => !s.IsSynced).ToListAsync();
                    int totalPending = unsyncedSales.Count;
                    
                    if (totalPending == 0) return;

                    int syncedCount = 0;
                    foreach (var sale in unsyncedSales)
                    {
                        // Simulate API call to central server
                        bool syncSuccess = await SyncSaleToCentralServer(sale);

                        if (syncSuccess)
                        {
                            sale.IsSynced = true;
                            syncedCount++;
                            OnSyncProgressChanged?.Invoke(syncedCount, totalPending);
                        }
                    }

                    if (syncedCount > 0)
                    {
                        await context.SaveChangesAsync();
                    }
                }
            }
            catch (Exception)
            {
                // Handle or log error
            }
            finally
            {
                _isSyncing = false;
            }
        }

        private bool CheckConnection()
        {
            try
            {
                Ping ping = new Ping();
                PingReply reply = ping.Send("8.8.8.8", 3000);
                return reply.Status == IPStatus.Success;
            }
            catch
            {
                return false;
            }
        }

        private async Task<bool> SyncSaleToCentralServer(Models.Entities.Sale sale)
        {
            // Simulate network delay for sync
            await Task.Delay(500);
            
            // In a real system, you would post this data to an API endpoint
            // Console.WriteLine($"Syncing Sale #{sale.Id} - Total: {sale.TotalAmount}");

            return true; // Return true to indicate successful sync
        }
    }
}
