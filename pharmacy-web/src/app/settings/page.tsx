"use client";

import React, { useState, useEffect } from "react";
import { 
  Building2, 
  Palette, 
  Printer, 
  Bell, 
  Save, 
  ShieldCheck, 
  Store,
  Receipt,
  Moon,
  Sun,
  Database,
  Download,
  Upload,
  Languages
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { useLanguage } from "@/components/LanguageProvider";
import { useTheme } from "next-themes";
import { useToast } from "@/components/Toast";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function SettingsPage() {
  const { t, language, setLanguage, isRTL, refreshSettings } = useLanguage();
  const { theme, setTheme } = useTheme();
  const { showToast } = useToast();
  const [activeTab, setActiveTab] = useState("general");
  const [isSaving, setIsSaving] = useState(false);
  const [settings, setSettings] = useState<any>({
    pharmacyName: "Advanced Pharmacy",
    licenseNumber: "",
    address: "",
    phone: "",
    email: "",
    currency: "USD",
    taxRate: "0",
    receiptFooter: ""
  });
  const [autoBackups, setAutoBackups] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/settings")
      .then(res => res.json())
      .then(data => {
        if (Object.keys(data).length > 0) {
          setSettings((prev: any) => ({ ...prev, ...data }));
        }
      });
      
    fetch("/api/backup/auto")
      .then(res => res.json())
      .then(data => {
        if (data.backups) {
          setAutoBackups(data.backups);
        }
      });
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings)
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server error: ${res.status}`);
      }
      
      await refreshSettings();
      showToast(isRTL ? "تم حفظ الإعدادات بنجاح ✓" : "Settings saved successfully ✓", "success");
    } catch (e) {
      console.error("Save settings error:", e);
      showToast(isRTL ? `فشل الحفظ: ${(e as Error).message}` : `Failed to save: ${(e as Error).message}`, "error");
    } finally {
      setIsSaving(false);
    }
  };

  const handleBackup = () => {
    window.location.href = "/api/backup";
  };

  const handleRestore = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const confirmRestore = confirm(t('restore_backup') + "? " + (language === 'ar' ? "هذا سيؤدي لمسح البيانات الحالية!" : "This will overwrite current data!"));
    if (!confirmRestore) return;

    setIsSaving(true);
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const content = e.target?.result;
        if (typeof content !== 'string') return;
        
        const data = JSON.parse(content);
        const res = await fetch("/api/backup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(data)
        });
        
        const result = await res.json();
        if (result.success) {
          alert(language === 'ar' ? "تم استعادة البيانات بنجاح! سيتم إعادة تحميل الصفحة." : "Data restored successfully! Reloading page...");
          window.location.reload();
        } else {
          throw new Error(result.error);
        }
      };
      reader.readAsText(file);
    } catch (e) {
      alert("Restore failed: " + (e as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleQuickRestore = async (filename: string) => {
    const confirmRestore = confirm(t('restore_backup') + "? " + filename + "\n" + (language === 'ar' ? "هذا سيؤدي لمسح البيانات الحالية!" : "This will overwrite current data!"));
    if (!confirmRestore) return;

    setIsSaving(true);
    try {
      const res = await fetch("/api/backup/restore", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filename })
      });
      
      const result = await res.json();
      if (result.success) {
        alert(language === 'ar' ? "تم استعادة البيانات بنجاح! سيتم إعادة تحميل الصفحة." : "Data restored successfully! Reloading page...");
        window.location.reload();
      } else {
        throw new Error(result.error || result.details);
      }
    } catch (e) {
      alert("Restore failed: " + (e as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const tabs = [
    { id: "general", name: t('pharmacy_name'), icon: Building2 },
    { id: "pos", name: t('receipt_config'), icon: Printer },
    { id: "appearance", name: t('appearance'), icon: Palette },
    { id: "backup", name: t('backup'), icon: Database },
  ];

  return (
    <div className="p-8 space-y-8 animate-fade-in max-w-6xl mx-auto" dir={isRTL ? "rtl" : "ltr"}>
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t('settings')}</h2>
          <p className="text-muted-foreground">Configure pharmacy details, appearance, and system behavior.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={isSaving}
          className="flex items-center gap-2 px-6 py-2.5 bg-primary text-white rounded-xl font-bold shadow-lg shadow-primary/20 hover:bg-primary/90 transition-all disabled:opacity-70 disabled:scale-100 active:scale-95"
        >
          <Save className="w-5 h-5" />
          {isSaving ? "..." : t('save_changes')}
        </button>
      </header>

      <div className="flex flex-col md:flex-row gap-8">
        <aside className="w-full md:w-64 shrink-0 space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all font-medium text-left rtl:text-right",
                activeTab === tab.id 
                  ? "bg-primary text-white shadow-md shadow-primary/20" 
                  : "text-muted-foreground hover:bg-muted/50 hover:text-foreground"
              )}
            >
              <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-white" : "text-muted-foreground")} />
              {tab.name}
            </button>
          ))}
        </aside>

        <div className="flex-1 bg-card border border-border rounded-2xl shadow-sm p-6 md:p-8 min-h-[500px]">
          {activeTab === "general" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 border-b border-border pb-4 mb-6">
                <Store className="w-6 h-6 text-primary" />
                <h3 className="text-xl font-bold">{t('pharmacy_name')}</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('pharmacy_name')}</label>
                  <input 
                    type="text" 
                    value={settings.pharmacyName} 
                    onChange={(e) => setSettings({...settings, pharmacyName: e.target.value})}
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">License Number</label>
                  <input 
                    type="text" 
                    value={settings.licenseNumber}
                    onChange={(e) => setSettings({...settings, licenseNumber: e.target.value})}
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2 col-span-full">
                  <label className="text-sm font-bold text-muted-foreground">{t('address')}</label>
                  <input 
                    type="text" 
                    value={settings.address}
                    onChange={(e) => setSettings({...settings, address: e.target.value})}
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('phone')}</label>
                  <input 
                    type="text" 
                    value={settings.phone}
                    onChange={(e) => setSettings({...settings, phone: e.target.value})}
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "pos" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 border-b border-border pb-4 mb-6">
                <Receipt className="w-6 h-6 text-primary" />
                <h3 className="text-xl font-bold">{t('receipt_config')}</h3>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('currency')}</label>
                  <select 
                    value={settings.currency}
                    onChange={(e) => setSettings({...settings, currency: e.target.value})}
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium"
                  >
                    <option value="USD">USD ($)</option>
                    <option value="SAR">SAR (﷼)</option>
                    <option value="EGP">EGP (ج.م)</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-muted-foreground">{t('tax_rate')}</label>
                  <input 
                    type="number" 
                    value={settings.taxRate}
                    onChange={(e) => setSettings({...settings, taxRate: e.target.value})}
                    className="w-full bg-muted/30 border border-border rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-medium" 
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === "appearance" && (
            <div className="space-y-8 animate-fade-in">
              <div className="flex items-center gap-3 border-b border-border pb-4 mb-6">
                <Palette className="w-6 h-6 text-primary" />
                <h3 className="text-xl font-bold">{t('appearance')}</h3>
              </div>
              
              <div className="space-y-4">
                <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                   <Languages className="w-4 h-4" /> {t('language')}
                </label>
                <div className="grid grid-cols-2 gap-4 max-w-sm">
                  <button 
                    onClick={() => setLanguage('en')}
                    className={cn(
                      "p-4 border-2 rounded-2xl font-bold transition-all",
                      language === 'en' ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50"
                    )}
                  >
                    English
                  </button>
                  <button 
                    onClick={() => setLanguage('ar')}
                    className={cn(
                      "p-4 border-2 rounded-2xl font-bold transition-all",
                      language === 'ar' ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50"
                    )}
                  >
                    العربية
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <label className="text-sm font-bold text-muted-foreground flex items-center gap-2">
                  {theme === 'dark' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />} {t('appearance')}
                </label>
                <div className="grid grid-cols-2 gap-4 max-w-sm">
                  <button 
                    onClick={() => setTheme('dark')}
                    className={cn(
                      "p-4 border-2 rounded-2xl font-bold transition-all flex flex-col items-center gap-2",
                      theme === 'dark' ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50"
                    )}
                  >
                    <Moon className="w-6 h-6" />
                    <span>{t('dark_mode')}</span>
                  </button>
                  <button 
                    onClick={() => setTheme('light')}
                    className={cn(
                      "p-4 border-2 rounded-2xl font-bold transition-all flex flex-col items-center gap-2",
                      theme === 'light' ? "border-primary bg-primary/5 text-primary" : "border-border hover:border-primary/50"
                    )}
                  >
                    <Sun className="w-6 h-6" />
                    <span>{t('light_mode')}</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === "backup" && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex items-center gap-3 border-b border-border pb-4 mb-6">
                <Database className="w-6 h-6 text-primary" />
                <h3 className="text-xl font-bold">{t('backup')}</h3>
              </div>
              
              {/* Automated Backups Section */}
              <div className="bg-primary/5 border border-primary/20 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-6 h-6 text-primary" />
                  </div>
                  <div className="w-full">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-lg">Automated SQLite Backups</h4>
                      <span className="bg-emerald-500/10 text-emerald-500 text-[10px] font-bold px-2 py-1 rounded-full uppercase">Active</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-4">The system automatically creates a daily snapshot of your database file. The last 7 days are retained to save space.</p>
                    
                    <div className="space-y-2 mt-4">
                      {autoBackups.length === 0 ? (
                        <p className="text-sm italic text-muted-foreground">No automated backups found yet. They will appear here daily.</p>
                      ) : (
                        autoBackups.map((bkp, i) => (
                          <div key={i} className="flex items-center justify-between bg-background border border-border p-3 rounded-lg">
                            <div className="flex items-center gap-3">
                              <Database className="w-4 h-4 text-muted-foreground" />
                              <div>
                                <p className="text-sm font-bold">{bkp.name}</p>
                                <p className="text-[10px] text-muted-foreground">{new Date(bkp.date).toLocaleString()} • {bkp.size}</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button 
                                onClick={() => handleQuickRestore(bkp.name)}
                                className="text-rose-500 hover:bg-rose-500/10 p-2 rounded-lg transition-colors text-xs font-bold flex items-center gap-1"
                              >
                                <Upload className="w-3 h-3" /> Quick Restore
                              </button>
                              <button 
                                onClick={() => window.location.href = `/api/backup/auto?download=${bkp.name}`}
                                className="text-primary hover:bg-primary/10 p-2 rounded-lg transition-colors text-xs font-bold flex items-center gap-1"
                              >
                                <Download className="w-3 h-3" /> Download
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Manual JSON Backups Section */}
              <div className="bg-muted/30 border border-border rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-muted rounded-xl flex items-center justify-center shrink-0">
                    <Download className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg">Manual Export (JSON)</h4>
                    <p className="text-sm text-muted-foreground mb-4">Export all your data including medicines, sales, and users into a JSON file for safe keeping or migration.</p>
                    <button 
                      onClick={handleBackup}
                      className="bg-card border border-border text-foreground hover:bg-muted px-6 py-2.5 rounded-xl font-bold transition-all flex items-center gap-2"
                    >
                      <Download className="w-5 h-5" />
                      {t('create_backup')}
                    </button>
                  </div>
                </div>
              </div>

              <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl p-6 space-y-4">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-rose-500/10 rounded-xl flex items-center justify-center shrink-0">
                    <Upload className="w-6 h-6 text-rose-500" />
                  </div>
                  <div>
                    <h4 className="font-bold text-lg text-rose-500">Restore Manual Backup</h4>
                    <p className="text-sm text-muted-foreground mb-4">Upload a previously exported JSON backup file to restore system data. <strong className="text-rose-500">Note: This will overwrite existing data!</strong></p>
                    <input 
                      type="file" 
                      id="restore-upload" 
                      accept=".json" 
                      className="hidden" 
                      onChange={handleRestore}
                    />
                    <button 
                      onClick={() => document.getElementById('restore-upload')?.click()}
                      className="bg-rose-500 text-white px-6 py-2.5 rounded-xl font-bold shadow-lg shadow-rose-500/20 hover:bg-rose-600 transition-all flex items-center gap-2"
                    >
                      <Upload className="w-5 h-5" />
                      {t('restore_backup')}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
