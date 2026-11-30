import React, { forwardRef, useImperativeHandle, useRef } from "react";

export interface ReceiptData {
  pharmacyName: string;
  address: string;
  phone: string;
  receiptNo: string;
  date: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  paymentMethod: string;
  qrCodeUrl?: string;
}

export interface ReceiptPrinterRef {
  printReceipt: (data: ReceiptData) => void;
}

const ReceiptPrinter = forwardRef<ReceiptPrinterRef, {}>((props, ref) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);

  useImperativeHandle(ref, () => ({
    printReceipt: (data: ReceiptData) => {
      const iframe = iframeRef.current;
      if (!iframe || !iframe.contentWindow) return;

      const doc = iframe.contentWindow.document;
      
      const itemsHtml = data.items.map(item => `
        <div class="item">
          <div class="item-name">${item.name}</div>
          <div class="item-details">
            <span>${item.quantity}x @ $${item.price.toFixed(2)}</span>
            <span>$${(item.quantity * item.price).toFixed(2)}</span>
          </div>
        </div>
      `).join("");

      const htmlContent = `
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            @page { margin: 0; size: 80mm auto; }
            body {
              font-family: 'Courier New', Courier, monospace;
              width: 80mm;
              margin: 0 auto;
              padding: 5mm;
              font-size: 12px;
              color: #000;
              background: #fff;
            }
            .header { text-align: center; margin-bottom: 15px; }
            .header h1 { font-size: 16px; margin: 0 0 5px 0; text-transform: uppercase; }
            .header p { margin: 2px 0; font-size: 11px; }
            .divider { border-top: 1px dashed #000; margin: 10px 0; }
            .info { font-size: 11px; margin-bottom: 10px; }
            .info div { display: flex; justify-content: space-between; margin-bottom: 3px; }
            .items { margin-bottom: 15px; }
            .item { margin-bottom: 8px; }
            .item-name { font-weight: bold; font-size: 11px; margin-bottom: 2px; }
            .item-details { display: flex; justify-content: space-between; font-size: 11px; }
            .totals { margin-top: 15px; }
            .totals div { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px; }
            .totals .grand-total { font-weight: bold; font-size: 14px; border-top: 1px dashed #000; padding-top: 5px; }
            .footer { text-align: center; margin-top: 20px; font-size: 11px; font-weight: bold; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>${data.pharmacyName}</h1>
            <p>${data.address}</p>
            <p>Tel: ${data.phone}</p>
          </div>
          
          <div class="divider"></div>
          
          <div class="info">
            <div><span>Receipt:</span> <span>#${data.receiptNo}</span></div>
            <div><span>Date:</span> <span>${data.date}</span></div>
            <div><span>Payment:</span> <span>${data.paymentMethod}</span></div>
          </div>
          
          <div class="divider"></div>
          
          <div class="items">
            ${itemsHtml}
          </div>
          
          <div class="divider"></div>
          
          <div class="totals">
            <div><span>Subtotal</span> <span>$${data.total.toFixed(2)}</span></div>
            <div><span>Tax</span> <span>$0.00</span></div>
            <div class="grand-total"><span>TOTAL</span> <span>$${data.total.toFixed(2)}</span></div>
          </div>
          
          <div class="divider"></div>
          
          ${data.qrCodeUrl ? `
            <div class="qr-container" style="text-align: center; margin: 15px 0;">
              <img src="${data.qrCodeUrl}" alt="Receipt QR" style="width: 120px; height: 120px;" />
            </div>
            <div class="divider"></div>
          ` : ""}

          <div class="footer">
            <p>Thank you for your visit!</p>
            <p>Please come again.</p>
          </div>
          <script>
            window.onload = function() {
              window.print();
            };
          </script>
        </body>
        </html>
      `;

      doc.open();
      doc.write(htmlContent);
      doc.close();
    }
  }));

  return (
    <iframe
      ref={iframeRef}
      style={{ display: "none", width: "0", height: "0", position: "absolute" }}
      title="Receipt Printer"
    />
  );
});

ReceiptPrinter.displayName = "ReceiptPrinter";

export default ReceiptPrinter;
