using System;
using System.IO;
using System.Text.Json;
using System.Windows;
using System.Windows.Input;

namespace PharmacyERP.ViewModels
{
    public class PharmacySettings
    {
        public string PharmacyName { get; set; } = "My Pharmacy";
        public string Address { get; set; } = "123 Health St, City";
        public string Phone { get; set; } = "555-0199";
        public string CurrencySymbol { get; set; } = "$";
    }

    public class SettingsViewModel : BaseViewModel
    {
        private PharmacySettings _settings;
        private static readonly string SettingsPath = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "settings.json");

        public PharmacySettings Settings
        {
            get => _settings;
            set => SetProperty(ref _settings, value);
        }

        public ICommand SaveCommand { get; }
        public ICommand BackupDatabaseCommand { get; }

        public SettingsViewModel()
        {
            LoadSettings();
            SaveCommand = new RelayCommand(_ => SaveSettings());
            BackupDatabaseCommand = new RelayCommand(_ => BackupDatabase());
        }

        private void LoadSettings()
        {
            try
            {
                if (File.Exists(SettingsPath))
                {
                    string json = File.ReadAllText(SettingsPath);
                    Settings = JsonSerializer.Deserialize<PharmacySettings>(json) ?? new PharmacySettings();
                }
                else
                {
                    Settings = new PharmacySettings();
                    SaveSettings(); // Create default
                }
            }
            catch
            {
                Settings = new PharmacySettings();
            }
        }

        private void SaveSettings()
        {
            try
            {
                string json = JsonSerializer.Serialize(Settings, new JsonSerializerOptions { WriteIndented = true });
                File.WriteAllText(SettingsPath, json);
                MessageBox.Show("Settings saved successfully.", "Settings", MessageBoxButton.OK, MessageBoxImage.Information);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Failed to save settings: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        private void BackupDatabase()
        {
            try
            {
                string dbFileName = "pharmacy.db";
                if (!File.Exists(dbFileName))
                {
                    MessageBox.Show("Database file not found. Nothing to backup.", "Backup", MessageBoxButton.OK, MessageBoxImage.Warning);
                    return;
                }

                // Default backup folder in Documents
                string documentsPath = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
                string backupDir = Path.Combine(documentsPath, "PharmacyERP_Backups");
                if (!Directory.Exists(backupDir))
                {
                    Directory.CreateDirectory(backupDir);
                }

                string timestamp = DateTime.Now.ToString("yyyyMMdd_HHmmss");
                string backupFilePath = Path.Combine(backupDir, $"pharmacy_backup_{timestamp}.db");

                File.Copy(dbFileName, backupFilePath, overwrite: true);

                MessageBox.Show($"Backup successfully created at:\n{backupFilePath}", "Backup Success", MessageBoxButton.OK, MessageBoxImage.Information);
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Backup failed: {ex.Message}", "Backup Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }

        public static PharmacySettings GetCurrentSettings()
        {
            try
            {
                if (File.Exists(SettingsPath))
                {
                    string json = File.ReadAllText(SettingsPath);
                    return JsonSerializer.Deserialize<PharmacySettings>(json) ?? new PharmacySettings();
                }
            }
            catch { }
            return new PharmacySettings();
        }
    }
}
