"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  ShoppingCart, 
  Trash2, 
  Plus, 
  Minus, 
  CreditCard, 
  Banknote, 
  Printer,
  Pill,
  X,
  Keyboard,
  CheckCircle2,
  Wifi,
  WifiOff
} from "lucide-react";
import { isFuzzyMatch } from "@/lib/fuzzy-search";
import { db } from "@/lib/dexie";
import { useLanguage } from "@/components/LanguageProvider";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import ReceiptPrinter, { ReceiptPrinterRef } from "@/components/ReceiptPrinter";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}


export default function POSPage() {
  const { t, isRTL, settings } = useLanguage();
  const [query, setQuery] = useState("");
  const [cart, setCart] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<any[]>([]);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const printerRef = useRef<ReceiptPrinterRef>(null);
  
  const [paymentMethod, setPaymentMethod] = useState<"Cash" | "Card">("Cash");
  const [isCheckoutModalOpen, setIsCheckoutModalOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  const [receiptTrx, setReceiptTrx] = useState("");

  const [isOnline, setIsOnline] = useState(true);

  useEffect(() => {
    setIsOnline(navigator.onLine);
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  const fetchProducts = async () => {
    try {
      // 1. Instantly load from local IndexedDB
      const localProducts = await db.medicines.toArray();
      if (localProducts.length > 0) {
        setProducts(localProducts);
        setFilteredProducts(localProducts);
      }

      // 2. Silently trigger background sync if online
      if (navigator.onLine) {
        import('@/lib/sync').then(({ syncCatalogToLocal }) => {
          syncCatalogToLocal().then(() => {
            // After sync finishes, quietly update the UI with fresh data if query is empty
            db.medicines.toArray().then(freshData => {
              setProducts(freshData);
              // Only update filtered if user hasn't typed anything, so we don't interrupt their search
              setFilteredProducts(current => current.length === localProducts.length ? freshData : current);
            });
          }).catch(console.error);
        });
      }
    } catch (e) {
      console.error("Failed to load products from local storage", e);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  useEffect(() => {
    if (!query) {
      setFilteredProducts(products);
      return;
    }
    const results = products.filter(p => 
      isFuzzyMatch(query, p.name) || 
      isFuzzyMatch(query, p.sku) || 
      (p.genericName && isFuzzyMatch(query, p.genericName)) ||
      (p.category?.name && isFuzzyMatch(query, p.category.name))
    );
    setFilteredProducts(results);
  }, [query, products]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "F2") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
      if (e.key === "F5" && cart.length > 0 && !isCheckoutModalOpen) {
        e.preventDefault();
        handleCheckout();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [cart, isCheckoutModalOpen]);

  const addToCart = (product: any) => {
    const existing = cart.find(item => item.id === product.id);
    if (existing) {
      setCart(cart.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item));
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (id: string) => {
    setCart(cart.filter(item => item.id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(cart.map(item => {
      if (item.id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const total = cart.reduce((acc, item) => acc + ((item.batches?.[0]?.sellingPrice || 0) * item.quantity), 0);

  const handleCheckout = async () => {
    setIsCheckoutModalOpen(true);
    setIsProcessing(true);
    setCheckoutComplete(false);
    
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart,
          totalAmount: total,
          paymentMethod
        }),
      });
      
      const data = await res.json();
      
      if (data.success) {
        setIsProcessing(false);
        setCheckoutComplete(true);
        const receiptNo = data.sale.id.slice(-8).toUpperCase();
        setReceiptTrx(receiptNo);
        
        // Trigger direct print
        if (printerRef.current) {
          printerRef.current.printReceipt({
            pharmacyName: settings?.pharmacyName || t('pharmacy_name') || "Pharmacy",
            address: settings?.address || "",
            phone: settings?.phone || "",
            receiptNo,
            date: new Date().toLocaleString(),
            items: cart.map(i => ({ 
              name: i.name, 
              quantity: i.quantity, 
              price: i.batches?.[0]?.sellingPrice || 0 
            })),
            total,
            paymentMethod
          });
        }
      } else {
        throw new Error(data.error);
      }
    } catch (e) {
      console.error("Online checkout failed", e);
      // Save to pending sales if offline or server is down
      try {
        const pendingId = await db.pendingSales.add({
          items: cart,
          totalAmount: total,
          paymentMethod,
          createdAt: Date.now()
        });
        
        setIsProcessing(false);
        setCheckoutComplete(true);
        const receiptNo = `OFF-${pendingId}`;
        setReceiptTrx(receiptNo);
        // Notify user it's saved locally
        console.log("Sale saved locally for later sync");
        
        // Trigger direct print
        if (printerRef.current) {
          printerRef.current.printReceipt({
            pharmacyName: settings?.pharmacyName || t('pharmacy_name') || "Pharmacy",
            address: settings?.address || "",
            phone: settings?.phone || "",
            receiptNo,
            date: new Date().toLocaleString(),
            items: cart.map(i => ({ 
              name: i.name, 
              quantity: i.quantity, 
              price: i.batches?.[0]?.sellingPrice || 0 
            })),
            total,
            paymentMethod
          });
        }
      } catch (localErr) {
        alert("Failed to process transaction: " + (e as Error).message);
        setIsCheckoutModalOpen(false);
      }
    }
  };

  const finishTransaction = () => {
    setCart([]);
    setIsCheckoutModalOpen(false);
    setCheckoutComplete(false);
    fetchProducts(); // Refresh stock
  };

  return (
    <div className="flex h-screen bg-muted/30 overflow-hidden animate-fade-in relative">
      {/* Left Side: Product Search & Grid */}
      <div className="flex-1 flex flex-col p-6 space-y-6 overflow-hidden">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{t('pos')}</h2>
            <p className="text-sm text-muted-foreground flex items-center gap-1">
              <Keyboard className="w-3 h-3" /> {t('search_placeholder')}
            </p>
          </div>
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs font-medium transition-colors",
            isOnline 
              ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20" 
              : "bg-amber-500/10 text-amber-500 border-amber-500/20"
          )}>
            <span className={cn(
              "w-2 h-2 rounded-full",
              isOnline ? "bg-emerald-500 animate-pulse" : "bg-amber-500"
            )}></span> 
            {isOnline ? (
              <span className="flex items-center gap-1"><Wifi className="w-3 h-3" /> {t('system_online')}</span>
            ) : (
              <span className="flex items-center gap-1"><WifiOff className="w-3 h-3" /> {t('offline_mode')}</span>
            )}
          </div>
        </div>

        {/* Search Bar */}
        <div className="relative group">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search by medicine name, SKU, or use barcode scanner..."
            className="w-full bg-card border border-border rounded-2xl py-4 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg shadow-sm"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        {/* Product Grid */}
        <div className="flex-1 overflow-y-auto pr-2 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredProducts.map((product) => {
            const price = product.batches?.[0]?.sellingPrice || 0;
            const stock = product.batches?.reduce((acc: number, b: any) => acc + b.quantity, 0) || 0;
            
            return (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                disabled={stock <= 0}
                className="bg-card border border-border p-4 rounded-2xl text-left hover:border-primary hover:shadow-lg hover:shadow-primary/5 transition-all group relative overflow-hidden disabled:opacity-50 disabled:grayscale"
              >
                <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Plus className="text-primary w-5 h-5" />
                </div>
                <div className="flex items-start gap-3">
                  <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                    <Pill className="text-muted-foreground group-hover:text-primary w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm line-clamp-1">{product.name}</h3>
                    <p className="text-xs text-muted-foreground mb-2">{product.category?.name || "General"}</p>
                    <div className="flex justify-between items-end">
                      <p className="text-lg font-bold text-primary">${price.toFixed(2)}</p>
                      <p className={cn(
                        "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider",
                        stock > 20 ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                      )}>
                        {stock} in stock
                      </p>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
          {filteredProducts.length === 0 && (
            <div className="col-span-full flex flex-col items-center justify-center py-12 text-muted-foreground">
              <Search className="w-12 h-12 mb-4 opacity-20" />
              <p>No medicines found for "{query}"</p>
              <button onClick={() => setQuery("")} className="text-primary font-medium hover:underline mt-2">
                Clear search
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Right Side: Cart / Billing */}
      <div className="w-[400px] bg-card border-l border-border flex flex-col shadow-2xl">
        <div className="p-6 border-b border-border flex items-center justify-between bg-muted/20">
          <div className="flex items-center gap-2">
            <ShoppingCart className="w-5 h-5 text-primary" />
            <h3 className="font-bold text-lg">{t('cart')}</h3>
          </div>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} className="text-rose-500 text-xs font-bold hover:underline">
              Clear All
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-muted-foreground opacity-40">
              <ShoppingCart className="w-16 h-16 mb-4" />
              <p className="font-medium">Cart is empty</p>
              <p className="text-xs">Add products to start a sale</p>
            </div>
          ) : (
            cart.map((item) => {
              const price = item.batches?.[0]?.sellingPrice || 0;
              return (
                <div key={item.id} className="bg-muted/30 p-3 rounded-xl border border-border flex items-center gap-3 animate-fade-in">
                  <div className="flex-1">
                    <h4 className="text-xs font-bold line-clamp-1">{item.name}</h4>
                    <p className="text-[10px] text-muted-foreground">${price.toFixed(2)} / unit</p>
                  </div>
                  <div className="flex items-center gap-2 bg-white dark:bg-slate-800 rounded-lg border border-border p-1">
                    <button onClick={() => updateQuantity(item.id, -1)} className="p-1 hover:bg-muted rounded transition-colors">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold min-w-[20px] text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, 1)} className="p-1 hover:bg-muted rounded transition-colors">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="text-right min-w-[60px]">
                    <p className="text-sm font-bold">${(price * item.quantity).toFixed(2)}</p>
                    <button onClick={() => removeFromCart(item.id)} className="text-rose-500 hover:text-rose-600 transition-colors mt-1">
                      <Trash2 className="w-3.5 h-3.5 ml-auto" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-6 bg-muted/20 border-t border-border space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Subtotal</span>
              <span className="font-medium">${total.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Tax (0%)</span>
              <span className="font-medium">$0.00</span>
            </div>
            <div className="flex justify-between items-end pt-2 border-t border-border/50">
              <span className="font-bold text-lg">{t('total')}</span>
              <span className="font-bold text-3xl text-primary">${total.toFixed(2)}</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button 
              onClick={() => setPaymentMethod("Card")}
              className={cn(
                "flex flex-col items-center justify-center p-3 border rounded-xl transition-all",
                paymentMethod === "Card" ? "border-primary bg-primary/5 shadow-inner" : "border-border hover:bg-muted"
              )}
            >
              <CreditCard className={cn("w-5 h-5 mb-1", paymentMethod === "Card" ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-[10px] font-bold uppercase", paymentMethod === "Card" ? "text-primary" : "")}>Card</span>
            </button>
            <button 
              onClick={() => setPaymentMethod("Cash")}
              className={cn(
                "flex flex-col items-center justify-center p-3 border rounded-xl transition-all",
                paymentMethod === "Cash" ? "border-primary bg-primary/5 shadow-inner" : "border-border hover:bg-muted"
              )}
            >
              <Banknote className={cn("w-5 h-5 mb-1", paymentMethod === "Cash" ? "text-primary" : "text-muted-foreground")} />
              <span className={cn("text-[10px] font-bold uppercase", paymentMethod === "Cash" ? "text-primary" : "")}>Cash</span>
            </button>
          </div>

          <button 
            disabled={cart.length === 0}
            onClick={handleCheckout}
            className="w-full bg-primary text-white py-4 rounded-2xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 disabled:opacity-50 disabled:shadow-none transition-all flex items-center justify-center gap-2 text-lg hover:scale-[1.02] active:scale-[0.98]"
          >
            <Printer className="w-5 h-5" />
            {t('checkout')}
          </button>
        </div>
      </div>

      {/* Checkout Modal */}
      {isCheckoutModalOpen && (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-3xl shadow-2xl w-full max-w-sm overflow-hidden flex flex-col relative">
            {!checkoutComplete ? (
              <div className="p-12 flex flex-col items-center justify-center text-center">
                <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin mb-6"></div>
                <h3 className="text-xl font-bold">Processing Payment...</h3>
                <p className="text-muted-foreground text-sm mt-2">Connecting to {paymentMethod} terminal</p>
              </div>
            ) : (
              <div className="p-8 flex flex-col items-center justify-center text-center animate-fade-in">
                <div className="w-20 h-20 bg-emerald-500 text-white rounded-full flex items-center justify-center mb-6 shadow-xl shadow-emerald-500/30">
                  <CheckCircle2 className="w-10 h-10" />
                </div>
                <h3 className="text-2xl font-black text-emerald-500 mb-1">Transaction Successful!</h3>
                <p className="font-bold text-xl mb-4">${total.toFixed(2)} via {paymentMethod}</p>
                
                <div className="w-full bg-muted/30 border border-border border-dashed rounded-xl p-4 mb-6 text-left" dir={isRTL ? "rtl" : "ltr"}>
                  <div className="mb-4 pb-2 border-b border-border/50">
                    <p className="font-black text-sm uppercase">{settings.pharmacyName || t('pharmacy_name')}</p>
                    <p className="text-[10px] text-muted-foreground">{settings.address}</p>
                    <p className="text-[10px] text-muted-foreground">{settings.phone}</p>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>{isRTL ? "رقم الفاتورة:" : "Receipt No:"}</span>
                    <span className="font-bold text-foreground">#{receiptTrx}</span>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{isRTL ? "عدد الأصناف:" : "Items:"}</span>
                    <span className="font-bold text-foreground">{cart.reduce((a,c) => a + c.quantity, 0)}</span>
                  </div>
                </div>

                <button 
                  onClick={finishTransaction}
                  className="w-full py-4 bg-muted hover:bg-muted/80 text-foreground rounded-2xl font-bold transition-all text-lg"
                >
                  Start New Sale
                </button>
              </div>
            )}
          </div>
        </div>
      )}
      
      <ReceiptPrinter ref={printerRef} />
    </div>
  );
}

