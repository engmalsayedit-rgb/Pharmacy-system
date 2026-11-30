import { prisma } from "../core/db";

export class InventoryService {
  static async getMedicines(page: number = 1, limit?: number) {
    const skip = limit ? (page - 1) * limit : undefined;
    
    const [medicines, total] = await Promise.all([
      prisma.medicine.findMany({
        skip,
        take: limit,
        include: {
          category: true,
          batches: true,
        },
        orderBy: { name: "asc" },
      }),
      prisma.medicine.count()
    ]);

    return { medicines, total, page, limit };
  }

  static async createMedicine(data: { name: string, genericName?: string, sku?: string, additionalBarcodes?: string, categoryId?: string, initialStock: number, expiryDate?: string, price: number }) {
    let finalCategoryId = data.categoryId;
    if (!finalCategoryId) {
      const defaultCat = await prisma.category.upsert({
        where: { name: "General" },
        update: {},
        create: { name: "General" },
      });
      finalCategoryId = defaultCat.id;
    }

    return prisma.medicine.create({
      data: {
        name: data.name,
        genericName: data.genericName || "",
        sku: data.sku || `SKU-${Math.floor(Math.random() * 100000)}`,
        additionalBarcodes: data.additionalBarcodes || null,
        categoryId: finalCategoryId,
        batches: data.initialStock > 0 ? {
          create: {
            batchNumber: `B-${Math.floor(Math.random() * 9000) + 1000}`,
            quantity: data.initialStock,
            expiryDate: new Date(data.expiryDate || "2026-12-31"),
            purchasePrice: data.price * 0.7,
            sellingPrice: data.price,
          }
        } : undefined,
      },
      include: {
        category: true,
        batches: true,
      }
    });
  }
}
