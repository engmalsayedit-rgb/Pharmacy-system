"use client";

import React, { useState } from "react";
import { 
  Plus, 
  Search, 
  Filter, 
  Pill, 
  ChevronRight, 
  Package, 
  Calendar, 
  DollarSign, 
  AlertTriangle, 
  Check, 
  X, 
  MoreVertical, 
  Edit3, 
  Trash2,
  ArrowRight,
  Layers,
  History,
  Banknote,
  Tag
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import FormattedDate from "@/components/FormattedDate";
import { useToast } from "@/components/Toast";
import { useLanguage } from "@/components/LanguageProvider";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// Mock Inventory Data

export default function InventoryPage() {
  const { t, isRTL, language } = useLanguage();
  const [inventory, setInventory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMedicine, setSelectedMedicine] = useState<any>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    category: "General",
    initialStock: "0",
    expiryDate: "",
    price: "0",
    genericName: "",
    additionalBarcodes: ""
  });
  const [isAddBatchModalOpen, setIsAddBatchModalOpen] = useState(false);
  const [batchFormData, setBatchFormData] = useState({
    batchNumber: "",
    quantity: "0",
    expiryDate: "",
    purchasePrice: "0",
    sellingPrice: "0"
  });

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 15;

  const { showToast } = useToast();

  const fetchInventory = async () => {
    setLoading(true);
    try {
      // 1. Instantly load from local IndexedDB
      const { db } = await import('@/lib/dexie');
      const localProducts = await db.medicines.toArray();
      if (localProducts.length > 0) {
        setInventory(localProducts);
      }

      // 2. Silently trigger background sync if online
      if (navigator.onLine) {
        import('@/lib/sync').then(({ syncCatalogToLocal }) => {
          syncCatalogToLocal().then(() => {
            db.medicines.toArray().then(freshData => setInventory(freshData));
          }).catch(console.error);
        });
      }
    } catch (e) {
      console.error("Failed to load inventory from local storage", e);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchInventory();
  }, []);

  const handleAddMedicine = async () => {
    if (!formData.name) return;
    
    try {
      await fetch("/api/medicines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          genericName: formData.genericName,
          sku: formData.sku || `SKU-${Date.now()}`,
          additionalBarcodes: formData.additionalBarcodes || undefined,
          initialStock: formData.initialStock,
          expiryDate: formData.expiryDate,
          price: formData.price
        }),
      });
      showToast(`${formData.name} added to inventory successfully`);
      setIsAddModalOpen(false);
      fetchInventory();
      setFormData({ name: "", sku: "", category: "General", initialStock: "0", expiryDate: "", price: "0", genericName: "", additionalBarcodes: "" });
    } catch (e) {
      showToast("Failed to add medicine", "error");
    }
  };

  const handleAddBatch = async () => {
    if (!selectedMedicine || !batchFormData.expiryDate) return;

    try {
      const res = await fetch(`/api/medicines/${selectedMedicine.id}/batches`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(batchFormData),
      });
      
      if (res.ok) {
        showToast(`New batch added for ${selectedMedicine.name}`);
        setIsAddBatchModalOpen(false);
        fetchInventory();
        // Refresh selected medicine data
        const updatedMedicine = inventory.find(m => m.id === selectedMedicine.id);
        if (updatedMedicine) setSelectedMedicine(updatedMedicine);
      }
    } catch (e) {
      showToast("Failed to add batch", "error");
    }
  };

  const [searchTerm, setSearchTerm] = useState("");

  const filteredInventory = inventory.filter(item => 
    !searchTerm || 
    item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (item.genericName && item.genericName.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const totalPages = Math.ceil(filteredInventory.length / itemsPerPage) || 1;
  const paginatedInventory = filteredInventory.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div className="p-8 space-y-8 animate-fade-in relative" dir={isRTL ? "rtl" : "ltr"}>
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t('inventory')}</h2>
          <p className="text-muted-foreground">{isRTL ? "إدارة المخزون والتشغيلات ومراقبة تواريخ الانتهاء." : "Manage your stock, batches, and monitor expiry dates."}</p>
        </div>
        <button 
          onClick={() => setIsAddModalOpen(true)}
          className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
        >
          <Plus className="w-5 h-5" /> {t('add_medicine')}
        </button>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Medicine List */}
        <div className="lg:col-span-3 space-y-6">
          <div className="flex gap-4">
            <div className="flex-1 relative group">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1); // Reset to page 1 on search
                }}
                placeholder="Search inventory by name, ingredient, or SKU..."
                className="w-full bg-card border border-border rounded-2xl py-3 pl-12 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all shadow-sm"
              />
            </div>
            <button className="px-4 py-3 bg-card border border-border rounded-2xl hover:bg-muted transition-colors">
              <Filter className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>

          <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
            <table className="w-full text-left">
              <thead className="bg-muted/50 border-b border-border">
                <tr className="text-muted-foreground text-[10px] uppercase font-bold tracking-widest">
                  <th className="px-6 py-4">{t('medicine_name')} & {t('generic_name')}</th>
                  <th className="px-6 py-4">{t('category')}</th>
                  <th className="px-6 py-4 text-center">{isRTL ? "التشغيلات" : "Batches"}</th>
                  <th className="px-6 py-4 text-center">{isRTL ? "المخزون" : "Stock"}</th>
                  <th className="px-6 py-4">{t('price')}</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {paginatedInventory.map((item) => {
                  const totalStock = item.batches?.reduce((acc: number, b: any) => acc + b.quantity, 0) || 0;
                  const categoryName = item.category?.name || "General";
                  const sellingPrice = item.batches?.[0]?.sellingPrice || 0;
                  
                  return (
                    <tr 
                      key={item.id} 
                      className={cn(
                        "hover:bg-muted/30 transition-colors cursor-pointer",
                        selectedMedicine?.id === item.id && "bg-primary/5"
                      )}
                      onClick={() => setSelectedMedicine(item)}
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center">
                            <Pill className="w-5 h-5 text-primary" />
                          </div>
                          <div>
                            <span className="font-bold text-sm block">{item.name}</span>
                            <span className="text-[10px] text-muted-foreground uppercase font-medium">
                              {item.genericName ? `${item.genericName} • ` : ""}{item.sku}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">{categoryName}</td>
                      <td className="px-6 py-4 text-center">
                        <span className="bg-muted px-2 py-1 rounded text-xs font-bold">{item.batches?.length || 0}</span>
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span className="font-bold">{totalStock}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-bold text-primary">${sellingPrice.toFixed(2)}</span>
                      </td>
                      <td className="px-6 py-4">
                        {item.batches?.some((b:any) => new Date(b.expiryDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)) ? (
                          <span className="flex items-center gap-1.5 text-rose-500 text-[10px] font-bold uppercase tracking-wider bg-rose-500/10 px-2 py-1 rounded-full">
                            <AlertTriangle className="w-3 h-3" /> {t('stats_expired')}
                          </span>
                        ) : totalStock <= 10 ? (
                          <span className="flex items-center gap-1.5 text-amber-500 text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 px-2 py-1 rounded-full">
                            <AlertTriangle className="w-3 h-3" /> {t('stats_low_stock')}
                          </span>
                        ) : (
                          <span className="text-emerald-500 text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 px-2 py-1 rounded-full inline-flex items-center gap-1">
                            <Check className="w-3 h-3" /> {isRTL ? "سليم" : "Healthy"}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button className="p-2 hover:bg-muted rounded-lg transition-colors">
                          <MoreVertical className="w-5 h-5 text-muted-foreground" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="p-4 border-t border-border flex items-center justify-between bg-muted/20">
                <span className="text-xs text-muted-foreground">
                  Showing {(currentPage - 1) * itemsPerPage + 1} to {Math.min(currentPage * itemsPerPage, filteredInventory.length)} of {filteredInventory.length} entries
                </span>
                <div className="flex gap-2">
                  <button 
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1 text-sm border border-border rounded-lg hover:bg-muted disabled:opacity-50 transition-colors"
                  >
                    {isRTL ? "السابق" : "Previous"}
                  </button>
                  <button 
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-3 py-1 text-sm border border-border rounded-lg hover:bg-muted disabled:opacity-50 transition-colors"
                  >
                    {isRTL ? "التالي" : "Next"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Batch Details Sidebar */}
        <div className="lg:col-span-1">
          {selectedMedicine ? (
            <div className="bg-card border border-border rounded-2xl shadow-lg p-6 space-y-6 animate-fade-in sticky top-8">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="font-bold text-xl">{selectedMedicine.name}</h3>
                  <p className="text-sm text-muted-foreground">{selectedMedicine.category}</p>
                </div>
                <button onClick={() => setSelectedMedicine(null)} className="p-1 hover:bg-muted rounded-lg">
                  <ArrowRight className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-muted/30 rounded-xl border border-border">
                  <div className="flex items-center gap-3">
                    <Layers className="text-primary w-5 h-5" />
                    <span className="text-sm font-medium">{isRTL ? "إجمالي المخزون" : "Total Inventory"}</span>
                  </div>
                  <span className="font-bold text-lg">
                    {selectedMedicine.batches?.reduce((acc: number, b: any) => acc + b.quantity, 0) || 0}
                  </span>
                </div>
                
                <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mt-6">{isRTL ? "تتبع التشغيلات (FEFO)" : "Batch Tracking (FEFO)"}</h4>
                <div className="space-y-3">
                  {(!selectedMedicine.batches || selectedMedicine.batches.length === 0) && (
                    <p className="text-xs text-muted-foreground">No active batches.</p>
                  )}
                  {selectedMedicine.batches?.map((batch: any) => {
                    const isExpiringSoon = new Date(batch.expiryDate) < new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
                    return (
                      <div key={batch.id} className="p-4 bg-background border border-border rounded-xl space-y-2 relative overflow-hidden group">
                        <div className={cn(
                          "absolute left-0 top-0 bottom-0 w-1",
                          isExpiringSoon ? "bg-rose-500" : "bg-emerald-500"
                        )} />
                        <div className="flex justify-between items-start">
                          <span className="text-xs font-bold">{batch.batchNumber}</span>
                          <span className={cn(
                            "text-[10px] font-bold px-2 py-0.5 rounded-full uppercase",
                            isExpiringSoon ? "bg-rose-500/10 text-rose-500" : "bg-emerald-500/10 text-emerald-500"
                          )}>
                            {batch.quantity} units
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3.5 h-3.5" />
                          Expires: <span className={cn("font-medium", isExpiringSoon && "text-rose-500")}>
                            <FormattedDate date={batch.expiryDate} />
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Additional Barcodes */}
                {selectedMedicine.additionalBarcodes && (
                  <div className="mt-4 p-3 bg-muted/30 rounded-xl border border-border">
                    <h4 className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2 flex items-center gap-1">
                      <Tag className="w-3 h-3" />
                      {isRTL ? "باركودات إضافية" : "Additional Barcodes"}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedMedicine.additionalBarcodes.split(',').map((bc: string, idx: number) => (
                        bc.trim() && (
                          <span key={idx} className="text-[10px] font-mono bg-background border border-border px-2 py-1 rounded-lg text-foreground">
                            {bc.trim()}
                          </span>
                        )
                      ))}
                    </div>
                  </div>
                )}
                
                <button 
                  onClick={() => {
                    setBatchFormData({ ...batchFormData, sellingPrice: (selectedMedicine.batches?.[0]?.sellingPrice || 0).toString() });
                    setIsAddBatchModalOpen(true);
                  }}
                  className="w-full py-2.5 bg-primary/10 text-primary border border-primary/20 rounded-xl font-bold hover:bg-primary/20 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <Plus className="w-4 h-4" /> {isRTL ? "إضافة تشغيلة جديدة" : "Add New Batch"}
                </button>
              </div>

              <button className="w-full py-3 bg-muted text-foreground rounded-xl font-bold hover:bg-muted/80 transition-all flex items-center justify-center gap-2">
                <History className="w-4 h-4" /> {isRTL ? "عرض السجل" : "View History"}
              </button>
            </div>
          ) : (
            <div className="bg-card/50 border border-dashed border-border rounded-2xl p-12 text-center text-muted-foreground flex flex-col items-center justify-center h-[400px] sticky top-8">
              <Package className="w-12 h-12 mb-4 opacity-10" />
              <p className="text-sm font-medium">Select a medicine to view batch details</p>
            </div>
          )}
        </div>
      </div>

      {/* Add Medicine Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in" style={{ animationDuration: '0.2s' }}>
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Package className="text-primary w-5 h-5" />
                {t('add_medicine')}
              </h3>
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="p-2 hover:bg-muted rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('medicine_name')} ({isRTL ? "تجاري" : "Trade"})</label>
                  <input 
                    type="text" 
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    placeholder={isRTL ? "مثال: بنادول" : "e.g. Panadol"} 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('generic_name')}</label>
                  <input 
                    type="text" 
                    value={formData.genericName}
                    onChange={(e) => setFormData({...formData, genericName: e.target.value})}
                    placeholder={isRTL ? "مثال: باراسيتامول" : "e.g. Paracetamol"} 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">{t('category')}</label>
                <select 
                  value={formData.category}
                  onChange={(e) => setFormData({...formData, category: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium appearance-none"
                >
                  <option value="Painkillers">Painkillers</option>
                  <option value="Antibiotics">Antibiotics</option>
                  <option value="Supplements">Supplements</option>
                  <option value="First Aid">First Aid</option>
                </select>
              </div>
              {/* Additional Barcodes field */}
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground flex items-center gap-1.5">
                  <Tag className="w-4 h-4" />
                  {isRTL ? "باركودات إضافية (اختياري)" : "Additional Barcodes (optional)"}
                </label>
                <input
                  type="text"
                  value={formData.additionalBarcodes}
                  onChange={(e) => setFormData({...formData, additionalBarcodes: e.target.value})}
                  placeholder={isRTL ? "مثال: 12345678, 87654321" : "e.g. 12345678, 87654321"}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                />
                <p className="text-[11px] text-muted-foreground">
                  {isRTL ? "أدخل أكواد الباركود مفصولة بفاصلة. تُستخدم لربط باركودات متعددة بنفس الدواء (محلي، دولي، علبة، شريط)" : "Enter barcodes separated by commas. Allows scanning multiple codes for the same medicine (local, international, box, strip)."}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Stock</label>
                  <input 
                    type="number" 
                    value={formData.initialStock}
                    onChange={(e) => setFormData({...formData, initialStock: e.target.value})}
                    placeholder="0" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Price ($)</label>
                  <input 
                    type="number" 
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: e.target.value})}
                    placeholder="0.00" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Expiry</label>
                  <input 
                    type="date" 
                    value={formData.expiryDate}
                    onChange={(e) => setFormData({...formData, expiryDate: e.target.value})}
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-border bg-muted/20 flex justify-end gap-3">
              <button 
                onClick={() => setIsAddModalOpen(false)}
                className="px-5 py-2.5 font-bold hover:bg-muted rounded-xl transition-colors"
              >
                {t('cancel')}
              </button>
              <button 
                onClick={handleAddMedicine}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Check className="w-4 h-4" /> {t('save')}
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Add Batch Modal */}
      {isAddBatchModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-card border border-border rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden animate-fade-in" style={{ animationDuration: '0.2s' }}>
            <div className="p-6 border-b border-border flex justify-between items-center bg-muted/20">
              <h3 className="text-xl font-bold flex items-center gap-2">
                <Plus className="text-primary w-5 h-5" />
                Add New Batch
              </h3>
              <button 
                onClick={() => setIsAddBatchModalOpen(false)}
                className="p-2 hover:bg-muted rounded-xl transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Batch Number</label>
                  <input 
                    type="text" 
                    value={batchFormData.batchNumber}
                    onChange={(e) => setBatchFormData({...batchFormData, batchNumber: e.target.value})}
                    placeholder="e.g. B-10203" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Quantity</label>
                  <input 
                    type="number" 
                    value={batchFormData.quantity}
                    onChange={(e) => setBatchFormData({...batchFormData, quantity: e.target.value})}
                    placeholder="0" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-muted-foreground">Expiry Date</label>
                <input 
                  type="date" 
                  value={batchFormData.expiryDate}
                  onChange={(e) => setBatchFormData({...batchFormData, expiryDate: e.target.value})}
                  className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Purchase Price ($)</label>
                  <input 
                    type="number" 
                    value={batchFormData.purchasePrice}
                    onChange={(e) => setBatchFormData({...batchFormData, purchasePrice: e.target.value})}
                    placeholder="0.00" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">Selling Price ($)</label>
                  <input 
                    type="number" 
                    value={batchFormData.sellingPrice}
                    onChange={(e) => setBatchFormData({...batchFormData, sellingPrice: e.target.value})}
                    placeholder="0.00" 
                    className="w-full bg-background border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-border bg-muted/20 flex justify-end gap-3">
              <button 
                onClick={() => setIsAddBatchModalOpen(false)}
                className="px-5 py-2.5 font-bold hover:bg-muted rounded-xl transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleAddBatch}
                className="flex items-center gap-2 px-5 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all hover:scale-[1.02] active:scale-[0.98]"
              >
                <Check className="w-4 h-4" /> Save Batch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
