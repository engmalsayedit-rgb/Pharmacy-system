import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { batchNumber, quantity, expiryDate, purchasePrice, sellingPrice } = await request.json();

    const batch = await prisma.batch.create({
      data: {
        medicineId: id,
        batchNumber: batchNumber || `B-${Math.floor(Math.random() * 9000) + 1000}`,
        quantity: parseInt(quantity),
        expiryDate: new Date(expiryDate),
        purchasePrice: parseFloat(purchasePrice),
        sellingPrice: parseFloat(sellingPrice),
      },
    });

    return NextResponse.json(batch);
  } catch (error) {
    console.error("Failed to add batch:", error);
    return NextResponse.json({ error: "Failed to add batch" }, { status: 500 });
  }
}
