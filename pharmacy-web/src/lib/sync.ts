import { db } from './dexie';

export async function syncOfflineSales() {
  const pendingSales = await db.pendingSales.toArray();
  
  if (pendingSales.length === 0) {
    return { synced: 0, failed: 0 };
  }

  let syncedCount = 0;
  let failedCount = 0;

  for (const sale of pendingSales) {
    try {
      const res = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: sale.items,
          totalAmount: sale.totalAmount,
          paymentMethod: sale.paymentMethod,
          // We could send createdAt if the backend supported backdating, 
          // but for now we just process it as a new transaction
        }),
      });

      if (res.ok) {
        // Success: delete from local DB
        if (sale.id) {
          await db.pendingSales.delete(sale.id);
          syncedCount++;
        }
      } else {
        // Failed (e.g. out of stock on server, etc)
        console.error(`Failed to sync sale ${sale.id}: Server returned ${res.status}`);
        failedCount++;
      }
    } catch (e) {
      console.error(`Network error while syncing sale ${sale.id}`, e);
      failedCount++;
    }
  }

  return { synced: syncedCount, failed: failedCount };
}

export async function syncCatalogToLocal() {
  let currentPage = 1;
  const limit = 200; // Fetch in chunks of 200
  let totalFetched = 0;
  let hasMore = true;

  try {
    // We clear the local medicines cache before starting a fresh full sync
    // Alternatively, we could do an upsert logic, but clearing and re-fetching is safest for offline-first catalog refresh
    await db.medicines.clear();

    while (hasMore) {
      const res = await fetch(`/api/medicines?page=${currentPage}&limit=${limit}`);
      if (!res.ok) throw new Error("Failed to fetch catalog page " + currentPage);
      
      const response = await res.json();
      
      // The API now returns { data, meta }
      if (response && response.data && Array.isArray(response.data)) {
        if (response.data.length > 0) {
          await db.medicines.bulkPut(response.data);
          totalFetched += response.data.length;
        }

        // Check if we need to fetch more
        if (response.meta && response.meta.page < response.meta.totalPages) {
          currentPage++;
        } else {
          hasMore = false;
        }
      } else {
        // Fallback for backwards compatibility if API wasn't updated properly
        if (Array.isArray(response) && response.length > 0) {
           await db.medicines.bulkPut(response);
           totalFetched += response.length;
        }
        hasMore = false; // We got a flat array, meaning it wasn't paginated
      }
    }
    console.log(`Successfully synced ${totalFetched} medicines to local DB.`);
    return totalFetched;
  } catch (error) {
    console.error("Error syncing catalog to local database:", error);
    throw error;
  }
}
