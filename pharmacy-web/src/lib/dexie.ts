import Dexie, { Table } from 'dexie';

export interface Medicine {
  id: string;
  name: string;
  sku: string;
  genericName?: string;
  additionalBarcodes?: string;
  category?: { name: string };
  batches: Array<{
    id: string;
    batchNumber?: string;
    sellingPrice: number;
    quantity: number;
    expiryDate: string;
  }>;
}

export interface PendingSale {
  id?: number;
  items: any[];
  totalAmount: number;
  paymentMethod: string;
  createdAt: number;
}

export class PharmacyDB extends Dexie {
  medicines!: Table<Medicine>;
  pendingSales!: Table<PendingSale>;

  constructor() {
    super('PharmacyDB');
    this.version(1).stores({
      medicines: 'id, name, sku, genericName', // Primary key and indexed props
      pendingSales: '++id, createdAt' // Primary key and indexed props
    });
    // v2: Add additionalBarcodes index
    this.version(2).stores({
      medicines: 'id, name, sku, genericName, additionalBarcodes',
      pendingSales: '++id, createdAt'
    });
  }
}

export const db = new PharmacyDB();
