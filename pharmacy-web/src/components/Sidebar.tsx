"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  LayoutDashboard, 
  ShoppingCart, 
  Package, 
  Users, 
  Settings, 
  BarChart3, 
  Undo2,
  LogOut,
  Pill,
  Sun,
  Moon
} from "lucide-react";
import { useTheme } from "next-themes";
import { useSync } from "@/hooks/useSync";
import { useLanguage } from "@/components/LanguageProvider";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard, roles: ["ADMIN", "PHARMACIST", "CASHIER"] },
  { name: "POS (Sales)", href: "/pos", icon: ShoppingCart, roles: ["ADMIN", "PHARMACIST", "CASHIER"] },
  { name: "Inventory", href: "/inventory", icon: Package, roles: ["ADMIN", "PHARMACIST"] },
  { name: "Refunds", href: "/refunds", icon: Undo2, roles: ["ADMIN", "PHARMACIST", "CASHIER"] },
  { name: "Reports", href: "/reports", icon: BarChart3, roles: ["ADMIN"] },
  { name: "Users", href: "/users", icon: Users, roles: ["ADMIN"] },
  { name: "Settings", href: "/settings", icon: Settings, roles: ["ADMIN"] },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [userRole, setUserRole] = useState<string | null>(null);
  const { theme, setTheme } = useTheme();
  const { isSyncing, pendingCount } = useSync();
  const { t, language, setLanguage, isRTL, settings } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    // Helper to get cookie
    const getCookie = (name: string) => {
      const value = `; ${document.cookie}`;
      const parts = value.split(`; ${name}=`);
      if (parts.length === 2) return parts.pop()?.split(";").shift();
      return null;
    };

    const token = getCookie("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        setUserRole(payload.role);
      } catch (e) {
        console.error("Failed to decode token", e);
      }
    }
  }, []);

  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      router.push("/login");
      router.refresh();
    } catch (error) {
      window.location.href = "/login";
    }
  };

  const filteredNavItems = navItems.filter(item => 
    !mounted || !userRole || item.roles.includes(userRole)
  );

  return (
    <aside className={cn(
      "w-64 h-screen glass-dark text-white flex flex-col fixed z-50 border-white/10",
      isRTL ? "right-0 border-l" : "left-0 border-r"
    )}>
      <div className="p-6 flex items-center gap-3">
        <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center shadow-lg shadow-primary/20">
          <Pill className="text-white w-6 h-6" />
        </div>
        <div>
          <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
            {settings?.pharmacyName || t('pharmacy_name')}
          </h1>
          <div className="text-[10px] text-slate-400 font-medium">
             <p>{settings?.address}</p>
             <p>{settings?.phone}</p>
          </div>
          {userRole && (
            <p className="text-[10px] font-bold text-primary tracking-widest uppercase mt-2">{userRole}</p>
          )}
        </div>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1 overflow-y-auto">
        {filteredNavItems.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;
          const translatedName = t(item.name.toLowerCase().replace(" (sales)", "").replace(" ", "_") as any);
          
          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
                isActive 
                  ? "bg-primary text-white shadow-lg shadow-primary/20" 
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              )}
            >
              <Icon className={cn(
                "w-5 h-5 transition-transform group-hover:scale-110",
                isActive ? "text-white" : "text-slate-500 group-hover:text-primary"
              )} />
              <span className="font-medium">{translatedName}</span>
            </Link>
          );
        })}
      </nav>

      {pendingCount > 0 && (
        <div className="px-4 py-2 mx-4 mb-2 bg-amber-500/10 border border-amber-500/20 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className={cn("w-2 h-2 rounded-full bg-amber-500", isSyncing && "animate-pulse")}></div>
            <span className="text-[10px] font-bold text-amber-500 uppercase tracking-tight">
              {isSyncing ? t('pending_sync') : `${pendingCount} ${t('pending_sync')}`}
            </span>
          </div>
        </div>
      )}

      <div className="p-4 border-t border-white/5 space-y-2">
        <button 
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-200"
        >
          <span className="w-5 h-5 flex items-center justify-center font-bold text-xs border border-slate-500 rounded-sm">
            {language === 'en' ? 'AR' : 'EN'}
          </span>
          <span className="font-medium">{language === 'en' ? 'العربية' : 'English'}</span>
        </button>

        <button 
          onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-white/5 hover:text-white transition-all duration-200"
        >
          {theme === "dark" ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          <span className="font-medium">{theme === "dark" ? t('light_mode') : t('dark_mode')}</span>
        </button>

        <button 
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-slate-400 hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">{t('logout')}</span>
        </button>
      </div>
    </aside>
  );
}

