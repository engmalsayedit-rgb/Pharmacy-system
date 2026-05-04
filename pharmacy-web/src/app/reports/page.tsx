"use client";

import React, { useState } from "react";
import { 
  BarChart3, 
  TrendingUp, 
  TrendingDown, 
  Download, 
  Calendar,
  FileText,
  PieChart as PieChartIcon,
  ArrowUpRight,
  ArrowDownRight,
  CheckCircle2,
  Package,
  Plus
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

import { useLanguage } from "@/components/LanguageProvider";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function ReportsPage() {
  const { t, isRTL, language } = useLanguage();
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [exportComplete, setExportComplete] = useState(false);

  const fetchStats = async () => {
    try {
      const res = await fetch("/api/reports/stats");
      const data = await res.json();
      setStats(data);
    } catch (e) {
      console.error("Failed to fetch reports stats");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchStats();
  }, []);

  const handleExport = () => {
    setIsExporting(true);
    setTimeout(() => {
      setIsExporting(false);
      setExportComplete(true);
      setTimeout(() => setExportComplete(false), 2000);
    }, 1500);
  };

  if (loading) return <div className="p-8 text-center">Loading Analytics...</div>;
  if (!stats) return <div className="p-8 text-center text-rose-500">Failed to load reports.</div>;

  return (
    <div className="p-8 space-y-8 animate-fade-in relative" dir={isRTL ? "rtl" : "ltr"}>
      <header className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tight">{isRTL ? "التقارير المالية" : "Financial Reports"}</h2>
          <p className="text-muted-foreground">{isRTL ? "تحليلات مفصلة للمبيعات والمخزون والأداء." : "Detailed analytics of sales, inventory, and performance."}</p>
        </div>
        <div className="flex gap-3">
          <button className="flex items-center gap-2 px-4 py-2 bg-card border border-border rounded-xl text-sm font-bold hover:bg-muted transition-all">
            <Calendar className="w-4 h-4" /> This Month
          </button>
          <button 
            onClick={handleExport}
            disabled={isExporting}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-white rounded-xl text-sm font-bold shadow-lg transition-all",
              exportComplete ? "bg-emerald-500 shadow-emerald-500/20" : "bg-primary shadow-primary/20 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] disabled:opacity-70 disabled:scale-100"
            )}
          >
            {exportComplete ? <CheckCircle2 className="w-4 h-4" /> : <Download className="w-4 h-4" />}
            {isExporting ? "Generating PDF..." : exportComplete ? "Exported!" : "Export PDF"}
          </button>
        </div>
      </header>

      {/* Summary Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-emerald-500/10 text-emerald-500 rounded-xl border border-emerald-500/20">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-muted-foreground text-sm font-medium">{isRTL ? "إجمالي الإيرادات" : "Total Revenue"}</h3>
            <p className="text-3xl font-black tracking-tight">${stats.revenue.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-rose-500/10 text-rose-500 rounded-xl border border-rose-500/20">
              <TrendingDown className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-muted-foreground text-sm font-medium">{isRTL ? "تكلفة البضائع" : "Cost of Goods"}</h3>
            <p className="text-3xl font-black tracking-tight">${stats.cost.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-primary/10 text-primary rounded-xl border border-primary/20">
              <BarChart3 className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-muted-foreground text-sm font-medium">{isRTL ? "صافي الربح" : "Net Profit"}</h3>
            <p className="text-3xl font-black tracking-tight">${stats.profit.toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-card border border-border p-6 rounded-2xl shadow-sm space-y-4">
          <div className="flex justify-between items-start">
            <div className="p-3 bg-amber-500/10 text-amber-500 rounded-xl border border-amber-500/20">
              <Package className="w-6 h-6" />
            </div>
          </div>
          <div>
            <h3 className="text-muted-foreground text-sm font-medium">{isRTL ? "قيمة المخزون" : "Inventory Value"}</h3>
            <p className="text-3xl font-black tracking-tight">${stats.stockValue.toLocaleString()}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Sales by Category Chart (CSS based) */}
        <div className="bg-card border border-border p-8 rounded-2xl shadow-sm space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <PieChartIcon className="w-5 h-5 text-primary" />
            Sales by Category
          </h3>
          <div className="space-y-4">
            {stats.categoryPercentages.map((cat: any, i: number) => (
              <div key={i} className="space-y-1.5">
                <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                  <span>{cat.label}</span>
                  <span>{cat.value}%</span>
                </div>
                <div className="h-2 w-full bg-muted rounded-full overflow-hidden">
                  <div 
                    className={cn("h-full rounded-full transition-all duration-1000", cat.color)} 
                    style={{ width: `${cat.value}%` }} 
                  />
                </div>
              </div>
            ))}
            {stats.categoryPercentages.length === 0 && <p className="text-sm text-muted-foreground">No sales data for this period.</p>}
          </div>
        </div>

        {/* Monthly Trend (Simplified) */}
        <div className="bg-card border border-border p-8 rounded-2xl shadow-sm space-y-6">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-emerald-500" />
            Monthly Growth Trend
          </h3>
          <div className="h-48 flex items-end justify-between gap-4">
            {stats.dailySalesTrend.map((day: any, i: number) => {
              const maxRevenue = Math.max(...stats.dailySalesTrend.map((d:any) => d.revenue)) || 1;
              const height = (day.revenue / maxRevenue) * 100;
              return (
                <div key={i} className="flex-1 flex flex-col items-center gap-2 group cursor-pointer">
                  <div className="w-full bg-primary/10 rounded-xl relative group-hover:bg-primary/20 transition-all overflow-hidden h-full flex flex-col justify-end">
                      <div 
                          className="bg-primary/40 group-hover:bg-primary transition-all duration-500 rounded-t-lg"
                          style={{ height: `${height}%` }}
                      />
                  </div>
                  <span className="text-[10px] font-bold text-muted-foreground uppercase">{day.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Demand Forecasting Section */}
      <div className="bg-primary/5 border border-primary/20 p-8 rounded-3xl shadow-sm space-y-6 relative overflow-hidden group">
        <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
            <TrendingUp className="w-32 h-32 text-primary" />
        </div>
        <div className="relative">
            <h3 className="font-bold text-2xl flex items-center gap-3 mb-2">
                <BarChart3 className="w-7 h-7 text-primary" />
                {isRTL ? "التنبؤ بالطلب (تحليل الذكاء الاصطناعي)" : "Demand Forecasting (AI Analysis)"}
            </h3>
            <p className="text-muted-foreground max-w-2xl">
                {isRTL 
                  ? `بناءً على اتجاه مبيعاتك في آخر 14 يومًا، تتوقع الخوارزمية الخاصة بنا ${stats.forecast.growthRate >= 0 ? "زيادة" : "انخفاضاً"} بنسبة ${Math.abs(stats.forecast.growthRate)}% في الطلب للأسبوع القادم.`
                  : `Based on your sales trend from the last 14 days, our algorithm predicts a ${stats.forecast.growthRate}% ${stats.forecast.growthRate >= 0 ? "increase" : "decrease"} in demand for the upcoming week.`
                }
            </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
            <div className="bg-card border border-border p-6 rounded-2xl">
                <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">Predicted Weekly Revenue</p>
                <div className="flex items-baseline gap-2">
                    <p className="text-3xl font-black">${stats.forecast.predictedRevenue.toLocaleString(undefined, { maximumFractionDigits: 0 })}</p>
                    <span className={cn(
                        "text-xs font-bold px-2 py-0.5 rounded-full",
                        stats.forecast.growthRate >= 0 ? "bg-emerald-500/10 text-emerald-500" : "bg-rose-500/10 text-rose-500"
                    )}>
                        {stats.forecast.growthRate >= 0 ? "+" : ""}{stats.forecast.growthRate}%
                    </span>
                </div>
            </div>
            <div className="bg-card border border-border p-6 rounded-2xl flex items-center justify-between">
                <div>
                    <p className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-1">Inventory Recommendation</p>
                    <p className="text-lg font-bold">{stats.forecast.growthRate > 5 ? "Increase Stock Levels" : stats.forecast.growthRate < -5 ? "Reduce Overstock" : "Maintain Current Levels"}</p>
                </div>
                <div className={cn(
                    "w-12 h-12 rounded-full flex items-center justify-center",
                    stats.forecast.growthRate > 5 ? "bg-emerald-500/10 text-emerald-500" : stats.forecast.growthRate < -5 ? "bg-rose-500/10 text-rose-500" : "bg-primary/10 text-primary"
                )}>
                    {stats.forecast.growthRate > 5 ? <Plus className="w-6 h-6" /> : <TrendingUp className="w-6 h-6" />}
                </div>
            </div>
        </div>
      </div>

      {/* Audit Logs / Activity */}
      <div className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-border">
          <h3 className="font-bold text-lg flex items-center gap-2">
            <FileText className="w-5 h-5 text-muted-foreground" />
            Audit Logs (Recent Activity)
          </h3>
        </div>
        <div className="divide-y divide-border">
          {[
            { user: "Admin", action: "Deleted Inventory Item", target: "Panadol Batch B-102", time: "2 hours ago", color: "text-rose-500" },
            { user: "Pharmacist_1", action: "Added New Batch", target: "Augmentin 1g", time: "4 hours ago", color: "text-emerald-500" },
            { user: "Admin", action: "Updated System Settings", target: "Pharmacy Name", time: "1 day ago", color: "text-primary" },
            { user: "Cashier_2", action: "Performed Refund", target: "#TR-8942", time: "1 day ago", color: "text-amber-500" },
          ].map((log, i) => (
            <div key={i} className="p-4 flex items-center justify-between hover:bg-muted/30 transition-colors">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-muted rounded-full flex items-center justify-center font-bold text-xs">
                  {log.user[0]}
                </div>
                <div>
                  <p className="text-sm font-bold">{log.user} <span className="font-normal text-muted-foreground">{log.action}</span></p>
                  <p className="text-xs text-muted-foreground">{log.target}</p>
                </div>
              </div>
              <span className="text-xs text-muted-foreground font-medium">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
