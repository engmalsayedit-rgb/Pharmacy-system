import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { verifyToken } from "@/lib/auth";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { items, totalAmount, paymentMethod } = await request.json();
    
    const token = (await cookies()).get("token")?.value;
    const userPayload = token ? verifyToken(token) : null;
    const userId = (userPayload as any)?.id;

    // Ensure we have a valid userId that exists in the database
    let finalUserId = null;
    
    // 1. Try to use the ID from the token
    if (userId) {
        const dbUser = await prisma.user.findUnique({ where: { id: userId } });
        if (dbUser) finalUserId = dbUser.id;
    }
    
    // 2. Fallback to the first available user if session ID is invalid or missing
    if (!finalUserId) {
        const firstUser = await prisma.user.findFirst();
        if (!firstUser) {
            return NextResponse.json({ error: "No user found in system. Please create a user first." }, { status: 400 });
        }
        finalUserId = firstUser.id;
    }

    const sale = await prisma.$transaction(async (tx: any) => {
      console.log("Creating Sale with validated userId:", finalUserId);
      
      // 1. Create the Sale record
      const newSale = await tx.sale.create({
        data: {
          totalAmount: parseFloat(totalAmount.toString()),
          paymentMethod: paymentMethod || "CASH",
          userId: finalUserId,
        },
      });

      console.log("Sale created with ID:", newSale.id);

      // 2. Process each item and apply FEFO
      for (const item of items) {
        let remainingToDeduct = item.quantity;
        console.log(`Processing item ${item.name} (ID: ${item.id})`);
        
        // Fetch all active batches for this medicine, sorted by expiry date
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
          
          console.log(`Deducting ${deduction} from batch ${batch.batchNumber} (ID: ${batch.id})`);

          // Update batch quantity
          await tx.batch.update({
            where: { id: batch.id },
            data: { quantity: { decrement: deduction } }
          });

          // Create SaleItem for this batch
          console.log(`Creating SaleItem: saleId=${newSale.id}, medicineId=${item.id}, batchId=${batch.id}`);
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

    return NextResponse.json({ success: true, sale });
  } catch (error: any) {
    console.error("Sale error details:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to process sale",
      details: error.stack
    }, { status: 500 });
  }
}
