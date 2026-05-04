import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const medicines = await prisma.medicine.findMany({
      include: {
        category: true,
        batches: true,
      },
      orderBy: { name: "asc" },
    });
    return NextResponse.json(medicines);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch medicines" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const { name, genericName, sku, categoryId, initialStock, expiryDate, price } = await request.json();

    // Ensure category exists or create a default one
    let finalCategoryId = categoryId;
    if (!finalCategoryId) {
      const defaultCat = await prisma.category.upsert({
        where: { name: "General" },
        update: {},
        create: { name: "General" },
      });
      finalCategoryId = defaultCat.id;
    }

    const medicine = await prisma.medicine.create({
      data: {
        name,
        genericName,
        sku,
        categoryId: finalCategoryId,
        batches: initialStock > 0 ? {
          create: {
            batchNumber: `B-${Math.floor(Math.random() * 9000) + 1000}`,
            quantity: parseInt(initialStock),
            expiryDate: new Date(expiryDate || "2026-12-31"),
            purchasePrice: parseFloat(price) * 0.7, // Mock
            sellingPrice: parseFloat(price),
          }
        } : undefined,
      },
      include: {
        category: true,
        batches: true,
      }
    });

    return NextResponse.json(medicine);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create medicine" }, { status: 500 });
  }
}
