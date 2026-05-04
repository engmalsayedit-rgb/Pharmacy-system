"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/dexie";

export function useSync() {
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);

  const updatePendingCount = async () => {
    const count = await db.pendingSales.count();
    setPendingCount(count);
  };

  const syncSales = async () => {
    const pendingSales = await db.pendingSales.toArray();
    if (pendingSales.length === 0) return;

    setIsSyncing(true);
    console.log(`Starting sync for ${pendingSales.length} sales...`);

    for (const sale of pendingSales) {
      try {
        const res = await fetch("/api/sales", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: sale.items,
            totalAmount: sale.totalAmount,
            paymentMethod: sale.paymentMethod,
            offlineId: sale.id
          }),
        });

        if (res.ok) {
          const data = await res.json();
          if (data.success) {
            await db.pendingSales.delete(sale.id!);
            console.log(`Synced sale ${sale.id} successfully`);
          }
        }
      } catch (e) {
        console.error(`Failed to sync sale ${sale.id}`, e);
        break; // Stop syncing if there's a network error
      }
    }

    setIsSyncing(false);
    updatePendingCount();
  };

  useEffect(() => {
    updatePendingCount();

    const handleOnline = () => {
      console.log("Device online, triggering sync...");
      syncSales();
    };

    window.addEventListener("online", handleOnline);
    
    // Also try to sync on mount if online
    if (navigator.onLine) {
      syncSales();
    }

    return () => window.removeEventListener("online", handleOnline);
  }, []);

  return { isSyncing, pendingCount, syncSales };
}
