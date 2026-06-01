import { prisma } from "../core/db";

export class PosService {
  static async processSale(userId: string, items: any[], totalAmount: number, paymentMethod: string) {
    return prisma.$transaction(async (tx: any) => {
      // Create the Sale record
      const newSale = await tx.sale.create({
        data: {
          totalAmount: parseFloat(totalAmount.toString()),
          paymentMethod: paymentMethod || "CASH",
          userId: userId,
        },
      });

      // Process each item and apply FEFO
      for (const item of items) {
        let remainingToDeduct = item.quantity;
        
        const batches = await tx.batch.findMany({
          where: { 
            medicineId: item.id,
            quantity: { gt: 0 }
          },
          orderBy: { expiryDate: "asc" }
        });

        if (batches.length === 0) {
          throw new Error(`No stock available for ${item.name}`);
        }

        let totalAvailable = batches.reduce((acc: number, b: any) => acc + b.quantity, 0);
        if (totalAvailable < item.quantity) {
          throw new Error(`Insufficient stock for ${item.name}. Available: ${totalAvailable}`);
        }

        for (const batch of batches) {
          if (remainingToDeduct <= 0) break;

          const deduction = Math.min(batch.quantity, remainingToDeduct);
          
          await tx.batch.update({
            where: { id: batch.id },
            data: { quantity: { decrement: deduction } }
          });

          await tx.saleItem.create({
            data: {
              saleId: newSale.id,
              medicineId: item.id,
              batchId: batch.id,
              quantity: deduction,
              priceAtSale: parseFloat((item.price || batch.sellingPrice).toString())
            }
          });

          remainingToDeduct -= deduction;
        }

        if (remainingToDeduct > 0) {
          throw new Error(`Could not fulfill quantity for ${item.name} even though total stock seemed enough.`);
        }
      }

      return newSale;
    });
  }
}
