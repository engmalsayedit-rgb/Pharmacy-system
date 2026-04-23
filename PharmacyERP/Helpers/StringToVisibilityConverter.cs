using System;
using System.Globalization;
using System.Windows;
using System.Windows.Data;

namespace PharmacyERP.Helpers
{
    /// <summary>
    /// Converts a string to Visibility: returns Visible if the string is non-null and non-empty,
    /// otherwise returns Collapsed.
    /// </summary>
    public class StringToVisibilityConverter : IValueConverter
    {
        public object Convert(object value, Type targetType, object parameter, CultureInfo culture)
        {
            return value is string s && !string.IsNullOrEmpty(s)
                ? Visibility.Visible
                : Visibility.Collapsed;
        }

        public object ConvertBack(object value, Type targetType, object parameter, CultureInfo culture)
            => throw new NotImplementedException();
    }
}
