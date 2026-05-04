"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Pill, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

import { useLanguage } from "@/components/LanguageProvider";

export default function LoginPage() {
  const { t, language, setLanguage, isRTL } = useLanguage();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ username, password }),
        headers: { "Content-Type": "application/json" },
      });

      const data = await res.json();

      if (res.ok) {
        router.push("/");
      } else {
        setError(data.error || (isRTL ? "فشل تسجيل الدخول" : "Login failed"));
      }
    } catch (err) {
      setError(isRTL ? "حدث خطأ ما. يرجى المحاولة مرة أخرى." : "An error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background relative overflow-hidden" dir={isRTL ? "rtl" : "ltr"}>
      {/* Language Toggle */}
      <div className="absolute top-8 right-8 z-20">
        <button 
          onClick={() => setLanguage(language === 'en' ? 'ar' : 'en')}
          className="px-4 py-2 bg-muted/50 backdrop-blur-sm border border-border rounded-xl font-bold text-sm hover:bg-muted transition-all"
        >
          {language === 'en' ? 'العربية' : 'English'}
        </button>
      </div>

      {/* Background Orbs */}
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 blur-[120px] rounded-full animate-pulse" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-secondary/20 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: "2s" }} />

      <div className="w-full max-w-md p-8 relative z-10 animate-fade-in">
        <div className="text-center mb-10 space-y-4">
          <div className="w-20 h-20 bg-primary mx-auto rounded-[2rem] flex items-center justify-center shadow-2xl shadow-primary/40 rotate-12">
            <Pill className="text-white w-10 h-10 -rotate-12" />
          </div>
          <div>
            <h1 className="text-4xl font-black tracking-tighter bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent">
              {t('pharmacy_name')}
            </h1>
            <p className="text-muted-foreground font-medium mt-2">{isRTL ? "قم بتسجيل الدخول لإدارة صيدليتك" : "Sign in to manage your pharmacy"}</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          {error && (
            <div className="bg-rose-500/10 border border-rose-500/20 text-rose-500 p-4 rounded-2xl text-sm font-bold flex items-center gap-3 animate-shake">
              <ShieldCheck className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div className="relative group">
              <User className={cn("absolute top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5", isRTL ? "right-4" : "left-4")} />
              <input
                type="text"
                placeholder={t('username')}
                className={cn("w-full bg-card border border-border rounded-2xl py-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg font-medium shadow-sm", isRTL ? "pr-12 pl-4" : "pl-12 pr-4")}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            <div className="relative group">
              <Lock className={cn("absolute top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors w-5 h-5", isRTL ? "right-4" : "left-4")} />
              <input
                type="password"
                placeholder={isRTL ? "كلمة المرور" : "Password"}
                className={cn("w-full bg-card border border-border rounded-2xl py-4 focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg font-medium shadow-sm", isRTL ? "pr-12 pl-4" : "pl-12 pr-4")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-primary text-white py-4 rounded-2xl font-black text-lg shadow-xl shadow-primary/30 hover:bg-primary/90 hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 disabled:scale-100 flex items-center justify-center gap-3 group"
          >
            {isLoading ? (isRTL ? "جاري الدخول..." : "Signing in...") : (isRTL ? "تسجيل الدخول" : "SIGN IN")}
            {!isLoading && <ArrowRight className={cn("w-6 h-6 transition-transform", isRTL ? "group-hover:-translate-x-1 rotate-180" : "group-hover:translate-x-1")} />}
          </button>
        </form>

        <div className="mt-12 text-center text-sm text-muted-foreground/60 font-medium">
          <p>© 2026 Advanced Pharmacy Systems</p>
        </div>
      </div>
    </div>
  );
}
