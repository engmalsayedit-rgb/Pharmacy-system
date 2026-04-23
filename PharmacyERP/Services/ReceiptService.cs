using System;
using System.Text;
using System.IO;
using System.Collections.Generic;
using PharmacyERP.Models.Entities;
using System.Linq;

namespace PharmacyERP.Services
{
    public class ReceiptService
    {
        private static ReceiptService _instance;
        public static ReceiptService Instance => _instance ??= new ReceiptService();

        private ReceiptService() { }

        public string GenerateReceiptText(Sale sale, string pharmacyName, string address, string phone)
        {
            var sb = new StringBuilder();
            
            // Header
            sb.AppendLine("========================================");
            sb.AppendLineCentered(pharmacyName.ToUpper(), 40);
            sb.AppendLineCentered(address, 40);
            sb.AppendLineCentered($"Phone: {phone}", 40);
            sb.AppendLine("========================================");
            sb.AppendLine($"Receipt #: {sale.Id.ToString("D6")}");
            sb.AppendLine($"Date: {sale.SaleDate:yyyy-MM-dd HH:mm:ss}");
            sb.AppendLine($"Cashier: {sale.User?.Username ?? "System"}");
            sb.AppendLine("----------------------------------------");
            
            // Items Header
            sb.AppendLine(string.Format("{0,-20} {1,5} {2,12}", "Item", "Qty", "Price"));
            
            // Items
            foreach (var item in sale.SaleItems)
            {
                string name = item.Medicine?.CommercialName ?? "Unknown Item";
                if (name.Length > 19) name = name.Substring(0, 16) + "...";
                
                sb.AppendLine(string.Format("{0,-20} {1,5} {2,12:C}", name, item.Quantity, item.TotalPrice));
            }
            
            // Footer
            sb.AppendLine("----------------------------------------");
            sb.AppendLine(string.Format("{0,26} {1,12:C}", "TOTAL:", sale.TotalAmount));
            sb.AppendLine("========================================");
            sb.AppendLineCentered("THANK YOU FOR YOUR VISIT!", 40);
            sb.AppendLineCentered("Get well soon!", 40);
            sb.AppendLine("========================================");

            return sb.ToString();
        }

        public void SaveReceiptToFile(string content, string saleId)
        {
            try
            {
                string folder = Path.Combine(AppDomain.CurrentDomain.BaseDirectory, "Receipts");
                if (!Directory.Exists(folder)) Directory.CreateDirectory(folder);
                
                string fileName = Path.Combine(folder, $"Receipt_{saleId}.txt");
                File.WriteAllText(fileName, content);
            }
            catch { /* Ignore errors in receipt saving for now */ }
        }
    }

    public static class StringBuilderExtensions
    {
        public static void AppendLineCentered(this StringBuilder sb, string text, int width)
        {
            if (string.IsNullOrEmpty(text)) return;
            if (text.Length >= width)
            {
                sb.AppendLine(text.Substring(0, width));
            }
            else
            {
                int leftPadding = (width - text.Length) / 2;
                sb.AppendLine(new string(' ', leftPadding) + text);
            }
        }
    }
}
