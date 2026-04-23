using System;
using System.Collections.ObjectModel;
using System.Linq;
using System.Windows;
using System.Windows.Input;
using PharmacyERP.Models;
using PharmacyERP.Models.Entities;
using PharmacyERP.Helpers;

namespace PharmacyERP.ViewModels
{
    public class UsersViewModel : BaseViewModel
    {
        private ObservableCollection<User> _users;
        private string _username;
        private string _password;
        private string _selectedRole;

        public ObservableCollection<User> Users
        {
            get => _users;
            set => SetProperty(ref _users, value);
        }

        public string Username
        {
            get => _username;
            set => SetProperty(ref _username, value);
        }

        public string Password
        {
            get => _password;
            set => SetProperty(ref _password, value);
        }

        public string SelectedRole
        {
            get => _selectedRole;
            set => SetProperty(ref _selectedRole, value);
        }

        public ObservableCollection<string> Roles { get; } = new ObservableCollection<string> { "Cashier", "Admin" };

        public ICommand SaveUserCommand { get; }
        public ICommand LoadUsersCommand { get; }

        public UsersViewModel()
        {
            Users = new ObservableCollection<User>();
            SelectedRole = "Cashier"; // default
            
            SaveUserCommand = new RelayCommand(_ => SaveUser());
            LoadUsersCommand = new RelayCommand(_ => LoadUsers());

            LoadUsers();
        }

        private void LoadUsers()
        {
            try
            {
                using var context = new AppDbContext();
                context.Database.EnsureCreated();
                var allUsers = context.Users.ToList();
                Users = new ObservableCollection<User>(allUsers);
            }
            catch { }
        }

        private void SaveUser()
        {
            if (string.IsNullOrWhiteSpace(Username) || string.IsNullOrWhiteSpace(Password) || string.IsNullOrWhiteSpace(SelectedRole))
            {
                MessageBox.Show("Please fill all fields.", "Validation Error", MessageBoxButton.OK, MessageBoxImage.Warning);
                return;
            }

            try
            {
                using var context = new AppDbContext();
                
                // Check if username exists
                if (context.Users.Any(u => u.Username.ToLower() == Username.ToLower().Trim()))
                {
                    MessageBox.Show("Username already exists.", "Validation Error", MessageBoxButton.OK, MessageBoxImage.Warning);
                    return;
                }

                var newUser = new User
                {
                    Username = Username.Trim(),
                    PasswordHash = PasswordHelper.Hash(Password),
                    Role = SelectedRole
                };

                context.Users.Add(newUser);
                context.SaveChanges();
                
                MessageBox.Show("User added successfully.", "Success", MessageBoxButton.OK, MessageBoxImage.Information);
                
                Username = string.Empty;
                Password = string.Empty;
                LoadUsers();
            }
            catch (Exception ex)
            {
                MessageBox.Show($"Failed to save user: {ex.Message}", "Error", MessageBoxButton.OK, MessageBoxImage.Error);
            }
        }
    }
}
