"use client";

import React from "react";
import { usePathname } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function LayoutWrapper({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthPage = pathname === "/login";

  return (
    <>
      {!isAuthPage && <Sidebar />}
      <main className={cn(
        "flex-1 min-h-screen bg-background/50",
        !isAuthPage && "ltr:ml-64 rtl:mr-64"
      )}>
        <div className={cn("mx-auto", !isAuthPage && "max-w-[1600px]")}>
          {children}
        </div>
      </main>
    </>
  );
}
