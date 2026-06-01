"use client";

import React, { useEffect, useState } from 'react';
import { syncOfflineSales } from '@/lib/sync';
import { useToast } from '@/components/Toast';

export function SyncProvider({ children }: { children: React.ReactNode }) {
  const [isOnline, setIsOnline] = useState(true);
  const { showToast } = useToast();

  useEffect(() => {
    // Set initial state
    setIsOnline(navigator.onLine);

    const handleOnline = async () => {
      setIsOnline(true);
      showToast("Connection restored. Syncing offline data...", "info");
      
      try {
        const result = await syncOfflineSales();
        if (result.synced > 0) {
          showToast(`Successfully synced ${result.synced} offline sale(s).`, "success");
        }
        if (result.failed > 0) {
          showToast(`Failed to sync ${result.failed} sale(s).`, "error");
        }
      } catch (error) {
        console.error("Sync error:", error);
      }
    };

    const handleOffline = () => {
      setIsOnline(false);
      showToast("You are offline. Operations will be saved locally.", "error");
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial sync check on mount if online
    if (navigator.onLine) {
      handleOnline();
    }

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [showToast]);

  return <>{children}</>;
}
