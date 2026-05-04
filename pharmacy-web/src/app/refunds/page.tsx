"use client";

import React, { useState } from "react";
import { 
  Undo2, 
  Search, 
  Receipt, 
  AlertCircle,
  CheckCircle2,
  Calendar,
  DollarSign
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock Transactions
const MOCK_TRANSACTION = {
  id: "#TR-9042",
  date: "2026-05-02 12:45 PM",
  cashier: "Ahmed Admin",
  total: 45.00,
  items: [
    { id: "1", name: "Panadol Advance 500mg", qty: 2, price: 5.50, subtotal: 11.00, refundable: 2 },
    { id: "2", name: "Vitamin C 1000mg", qty: 1, price: 8.50, subtotal: 8.50, refundable: 1 },
    { id: "3", name: "Amoxicillin 500mg", qty: 1, price: 25.50, subtotal: 25.50, refundable: 1 },
  ]
};

const RECENT_REFUNDS = [
  { id: "#RF-1022", originalTrx: "#TR-9021", amount: 15.00, items: 1, date: "Today, 10:15 AM", status: "Completed" },
  { id: "#RF-1021", originalTrx: "#TR-8890", amount: 8.50, items: 1, date: "Yesterday", status: "Completed" },
];

export default function RefundsPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [transaction, setTransaction] = useState<any>(null);
  const [refundItems, setRefundItems] = useState<Record<string, number>>({});

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) return;
    
    setIsSearching(true);
    // Simulate API search
    setTimeout(() => {
      setTransaction(MOCK_TRANSACTION);
      setRefundItems({});
      setIsSearching(false);
    }, 600);
  };

  const handleQtyChange = (itemId: string, val: number, max: number) => {
    if (val < 0) val = 0;
    if (val > max) val = max;
    setRefundItems(prev => ({ ...prev, [itemId]: val }));
  };

  const refundTotal = transaction?.items.reduce((acc: number, item: any) => {
    return acc + (refundItems[item.id] || 0) * item.price;
  }, 0) || 0;

  const [isProcessing, setIsProcessing] = useState(false);
  const [success, setSuccess] = useState(false);

  const processRefund = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setSuccess(true);
      setTimeout(() => {
        setSuccess(false);
        setTransaction(null);
        setSearchQuery("");
      }, 3000);
    }, 1000);
  };

  return (
    <div className="p-8 space-y-8 animate-fade-in">
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">Return & Refunds</h2>
          <p className="text-muted-foreground">Process customer returns and restore items to inventory.</p>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Left Col: Search & Process */}
        <div className="lg:col-span-2 space-y-6">
          {/* Search Bar */}
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <h3 className="font-bold mb-4">Find Transaction</h3>
            <form onSubmit={handleSearch} className="flex gap-4">
              <div className="relative flex-1 group">
                <Receipt className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5" />
                <input
                  type="text"
                  placeholder="Scan receipt barcode or enter Transaction ID (e.g. TR-9042)"
                  className="w-full bg-background border border-border rounded-xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium uppercase shadow-sm"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
              <button 
                type="submit"
                disabled={isSearching || !searchQuery}
                className="px-8 py-4 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-70 disabled:scale-100 active:scale-95 flex items-center gap-2"
              >
                {isSearching ? "Searching..." : <><Search className="w-5 h-5" /> Search</>}
              </button>
            </form>
          </div>

          {/* Refund Flow */}
          {transaction && !success && (
            <div className="bg-card border border-border rounded-2xl shadow-sm overflow-hidden animate-fade-in" style={{ animationDuration: '0.3s' }}>
              <div className="p-6 border-b border-border bg-muted/10 flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg flex items-center gap-2">
                    Transaction {transaction.id}
                  </h3>
                  <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                    <Calendar className="w-3.5 h-3.5" /> {transaction.date} &nbsp;•&nbsp; Cashier: {transaction.cashier}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm text-muted-foreground uppercase tracking-widest font-bold">Original Total</p>
                  <p className="text-2xl font-black">${transaction.total.toFixed(2)}</p>
                </div>
              </div>

              <div className="p-6">
                <h4 className="font-bold mb-4">Select Items to Return</h4>
                <div className="border border-border rounded-xl overflow-hidden">
                  <table className="w-full text-left">
                    <thead className="bg-muted/50 border-b border-border">
                      <tr className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">
                        <th className="px-4 py-3">Item</th>
                        <th className="px-4 py-3 text-center">Purchased</th>
                        <th className="px-4 py-3 text-center">Unit Price</th>
                        <th className="px-4 py-3 bg-primary/5 text-primary text-center">Return Qty</th>
                        <th className="px-4 py-3 text-right">Refund Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {transaction.items.map((item: any) => {
                        const rQty = refundItems[item.id] || 0;
                        return (
                          <tr key={item.id} className={cn(rQty > 0 ? "bg-primary/5" : "hover:bg-muted/30")}>
                            <td className="px-4 py-4 font-bold text-sm">{item.name}</td>
                            <td className="px-4 py-4 text-center text-muted-foreground">{item.qty}</td>
                            <td className="px-4 py-4 text-center font-medium">${item.price.toFixed(2)}</td>
                            <td className="px-4 py-4">
                              <div className="flex items-center justify-center gap-2">
                                <button 
                                  onClick={() => handleQtyChange(item.id, rQty - 1, item.refundable)}
                                  className="w-6 h-6 rounded bg-card border border-border flex items-center justify-center hover:bg-muted font-bold text-lg"
                                >-</button>
                                <span className="w-6 text-center font-bold text-primary">{rQty}</span>
                                <button 
                                  onClick={() => handleQtyChange(item.id, rQty + 1, item.refundable)}
                                  className="w-6 h-6 rounded bg-card border border-border flex items-center justify-center hover:bg-muted font-bold text-lg"
                                >+</button>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right font-bold text-primary">
                              ${(rQty * item.price).toFixed(2)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="mt-6 flex items-end justify-between bg-amber-500/5 border border-amber-500/20 p-4 rounded-xl">
                  <div className="flex gap-3 text-amber-600">
                    <AlertCircle className="w-5 h-5 shrink-0" />
                    <p className="text-sm font-medium">Items marked for return will be added back to inventory automatically using FEFO order matching.</p>
                  </div>
                </div>

                <div className="mt-8 border-t border-border pt-6 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-widest">Total Refund Amount</p>
                    <p className="text-4xl font-black text-rose-500">${refundTotal.toFixed(2)}</p>
                  </div>
                  <button 
                    onClick={processRefund}
                    disabled={refundTotal === 0 || isProcessing}
                    className="px-8 py-4 bg-rose-500 text-white rounded-xl font-bold shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all disabled:opacity-50 disabled:scale-100 active:scale-95 flex items-center gap-2 text-lg"
                  >
                    <Undo2 className="w-6 h-6" />
                    {isProcessing ? "Processing..." : "Issue Refund"}
                  </button>
                </div>
              </div>
            </div>
          )}

          {success && (
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-2xl p-12 flex flex-col items-center justify-center text-center animate-fade-in">
              <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/30 animate-pulse">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-emerald-500 mb-2">Refund Processed!</h3>
              <p className="text-muted-foreground font-medium">The amount has been refunded and items restored to inventory.</p>
            </div>
          )}
        </div>

        {/* Right Col: History */}
        <div className="space-y-6">
          <div className="bg-card border border-border p-6 rounded-2xl shadow-sm">
            <h3 className="font-bold mb-4 flex items-center gap-2">
              <Undo2 className="text-primary w-5 h-5" />
              Recent Refunds
            </h3>
            <div className="space-y-3">
              {RECENT_REFUNDS.map((rf) => (
                <div key={rf.id} className="p-4 bg-muted/30 rounded-xl border border-border hover:bg-muted/50 transition-colors cursor-pointer">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <span className="font-bold block text-sm">{rf.id}</span>
                      <span className="text-[10px] text-muted-foreground">Original: {rf.originalTrx}</span>
                    </div>
                    <span className="text-rose-500 font-black">${rf.amount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs text-muted-foreground font-medium">
                    <span>{rf.items} item(s)</span>
                    <span>{rf.date}</span>
                  </div>
                </div>
              ))}
            </div>
            <button className="w-full mt-4 text-xs font-bold text-primary hover:underline uppercase tracking-widest">
              View All History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
