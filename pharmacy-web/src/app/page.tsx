"use client";

import React, { useState } from "react";
import { clsx } from "clsx";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { 
  TrendingUp, 
  Users, 
  Package, 
  DollarSign,
  AlertTriangle,
  History,
  ArrowUpRight,
  Pill,
  CheckCircle2
} from "lucide-react";
import MagicBento, { BentoItem } from "@/components/MagicBento";

import { useLanguage } from "@/components/LanguageProvider";

export default function Dashboard() {
  const router = useRouter();
  const { t, isRTL } = useLanguage();
  const [isDownloading, setIsDownloading] = useState(false);

  const handleDownload = () => {
    setIsDownloading(true);
    setTimeout(() => setIsDownloading(false), 1500);
  };

  return (
    <div className="p-8 space-y-8 animate-fade-in relative" dir={isRTL ? "rtl" : "ltr"}>
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{t('dashboard')}</h2>
          <p className="text-muted-foreground">{isRTL ? "مرحباً بك مجدداً. صيدليتك تعمل بأقصى كفاءة." : "Welcome back. Your pharmacy is performing at peak efficiency."}</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="px-4 py-2 bg-muted rounded-xl text-sm font-medium hover:bg-muted/80 transition-colors disabled:opacity-50"
          >
            {isDownloading ? (isRTL ? "جاري التحميل..." : "Downloading...") : (isRTL ? "تحميل التقرير" : "Download Report")}
          </button>
          <button 
            onClick={() => router.push('/pos')}
            className="px-4 py-2 bg-primary text-white rounded-xl text-sm font-medium hover:bg-primary/90 shadow-lg shadow-primary/20 transition-all hover:scale-105 active:scale-95"
          >
            {t('pos')}
          </button>
        </div>
      </header>

      <MagicBento 
        textAutoHide={false}
        enableStars={true}
        enableSpotlight={true}
        enableBorderGlow={true}
        enableTilt={false}
        enableMagnetism={false}
        clickEffect={true}
        spotlightRadius={400}
        particleCount={12}
        glowColor="132, 0, 255"
        disableAnimations={false}
        className="min-h-[800px]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <BentoItem className="bg-primary/5 border-primary/20">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('stats_total_sales')}</p>
                <h3 className="text-2xl font-bold mt-1">$12,450</h3>
                <span className="text-xs text-emerald-500 font-bold flex items-center gap-1 mt-2">
                  <ArrowUpRight className={cn("w-3 h-3", isRTL && "rotate-180")} /> +12%
                </span>
              </div>
              <div className="p-3 bg-primary/20 rounded-2xl">
                <DollarSign className="text-primary w-6 h-6" />
              </div>
            </div>
          </BentoItem>
          
          <BentoItem className="bg-blue-500/5 border-blue-500/20">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{isRTL ? "إجمالي العمليات" : "Total Transactions"}</p>
                <h3 className="text-2xl font-bold mt-1">156</h3>
                <span className="text-xs text-emerald-500 font-bold flex items-center gap-1 mt-2">
                  <ArrowUpRight className={cn("w-3 h-3", isRTL && "rotate-180")} /> +5.2%
                </span>
              </div>
              <div className="p-3 bg-blue-500/20 rounded-2xl">
                <History className="text-blue-500 w-6 h-6" />
              </div>
            </div>
          </BentoItem>

          <BentoItem className="bg-emerald-500/5 border-emerald-500/20">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('stats_total_medicines')}</p>
                <h3 className="text-2xl font-bold mt-1">1,240</h3>
                <span className="text-xs text-muted-foreground font-medium mt-2">
                  {isRTL ? "جميع التشغيلات النشطة" : "All active batches"}
                </span>
              </div>
              <div className="p-3 bg-emerald-500/20 rounded-2xl">
                <Package className="text-emerald-500 w-6 h-6" />
              </div>
            </div>
          </BentoItem>

          <BentoItem className="bg-rose-500/5 border-rose-500/20">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-sm font-medium text-muted-foreground">{t('stats_low_stock')}</p>
                <h3 className="text-2xl font-bold mt-1 text-rose-500">12</h3>
                <span className="text-xs text-rose-500 font-bold flex items-center gap-1 mt-2">
                  {isRTL ? "تحرك مطلوب" : "Action Required"}
                </span>
              </div>
              <div className="p-3 bg-rose-500/20 rounded-2xl">
                <AlertTriangle className="text-rose-500 w-6 h-6" />
              </div>
            </div>
          </BentoItem>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <BentoItem span="lg:col-span-2" className="!p-0 border-white/5">
            <div className="p-6 border-b border-white/5 flex justify-between items-center">
              <h3 className="font-bold text-lg">{t('recent_transactions')}</h3>
              <button className="text-primary text-sm font-medium hover:underline flex items-center gap-1">
                {isRTL ? "عرض الكل" : "View All"} <ArrowUpRight className={cn("w-4 h-4", isRTL && "rotate-180")} />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left rtl:text-right">
                <thead className="bg-white/5">
                  <tr className="text-muted-foreground text-xs uppercase tracking-wider">
                    <th className="px-6 py-4 font-semibold">{isRTL ? "رقم الفاتورة" : "Invoice"}</th>
                    <th className="px-6 py-4 font-semibold">{isRTL ? "التفاصيل" : "Details"}</th>
                    <th className="px-6 py-4 font-semibold text-right rtl:text-left">{t('total')}</th>
                    <th className="px-6 py-4 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {[
                    { id: "#TR-9042", items: "Panadol (x2), Vitamin C", total: "$45.00", status: "Completed", time: "12:45 PM" },
                    { id: "#TR-9041", items: "Amoxicillin 500mg", total: "$12.50", status: "Completed", time: "12:30 PM" },
                    { id: "#TR-9040", items: "Insulin Pen (x1)", total: "$89.00", status: "Refunded", time: "11:15 AM" },
                    { id: "#TR-9039", items: "Omega-3 Capsules", total: "$24.00", status: "Completed", time: "10:50 AM" },
                    { id: "#TR-9038", items: "Paracetamol Syrup", total: "$8.50", status: "Completed", time: "10:30 AM" },
                  ].map((tr, i) => (
                    <tr key={i} className="hover:bg-white/5 transition-colors">
                      <td className="px-6 py-4 font-bold text-sm">{tr.id}</td>
                      <td className="px-6 py-4 text-xs text-muted-foreground">{tr.items}</td>
                      <td className="px-6 py-4 font-bold text-sm text-right text-primary">{tr.total}</td>
                      <td className="px-6 py-4">
                        <span className={clsx(
                          "text-[9px] uppercase font-bold px-2 py-0.5 rounded-full",
                          tr.status === "Completed" ? "bg-emerald-500/20 text-emerald-500" : "bg-amber-500/20 text-amber-500"
                        )}>
                          {tr.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </BentoItem>

          <div className="space-y-6">
            <BentoItem className="border-white/5">
              <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                <TrendingUp className="text-primary w-5 h-5" />
                Performance
              </h3>
              <div className="h-32 flex items-end gap-2 px-2">
                {[40, 65, 45, 90, 60, 75, 85].map((h, i) => (
                  <div 
                    key={i} 
                    className="flex-1 bg-primary/20 hover:bg-primary transition-colors rounded-t-lg relative group cursor-pointer"
                    style={{ height: `${h}%` }}
                  />
                ))}
              </div>
              <div className="flex justify-between mt-3 text-[9px] text-muted-foreground font-bold uppercase tracking-widest">
                <span>Mon</span>
                <span>Sun</span>
              </div>
            </BentoItem>

            <BentoItem className="bg-rose-500/5 border-rose-500/20">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-rose-500/20 rounded-lg">
                  <AlertTriangle className="text-rose-500 w-5 h-5" />
                </div>
                <h3 className="font-bold text-rose-500">Inventory Risks</h3>
              </div>
              <div className="space-y-3">
                {[
                  { name: "Augmentin 1g", days: "2 days" },
                  { name: "Zithromax", days: "5 days" },
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center bg-black/20 p-3 rounded-xl border border-white/5">
                    <p className="text-xs font-bold">{item.name}</p>
                    <span className="text-[10px] font-bold text-rose-500">{item.days}</span>
                  </div>
                ))}
              </div>
            </BentoItem>
          </div>
        </div>
      </MagicBento>
    </div>
  );
}
