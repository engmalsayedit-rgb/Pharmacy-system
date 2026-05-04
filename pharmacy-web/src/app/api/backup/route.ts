import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const data = {
      users: await prisma.user.findMany(),
      categories: await prisma.category.findMany(),
      suppliers: await prisma.supplier.findMany(),
      medicines: await prisma.medicine.findMany(),
      batches: await prisma.batch.findMany(),
      sales: await prisma.sale.findMany({ include: { items: true } }),
      settings: await prisma.systemSetting.findMany(),
      timestamp: new Date().toISOString(),
    };

    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        "Content-Type": "application/json",
        "Content-Disposition": `attachment; filename=pharmacy_backup_${new Date().toISOString().split('T')[0]}.json`,
      },
    });
  } catch (error) {
    console.error("Backup failed", error);
    return NextResponse.json({ error: "Backup failed" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    // Validate that it's a valid backup
    if (!data.medicines || !data.users) {
      return NextResponse.json({ error: "Invalid backup file" }, { status: 400 });
    }

    await prisma.$transaction(async (tx: any) => {
      // 1. Clear existing data in correct order
      await tx.saleItem.deleteMany();
      await tx.sale.deleteMany();
      await tx.batch.deleteMany();
      await tx.medicine.deleteMany();
      await tx.supplier.deleteMany();
      await tx.category.deleteMany();
      await tx.user.deleteMany();
      await tx.systemSetting.deleteMany();

      // 2. Restore data
      if (data.users?.length) await tx.user.createMany({ data: data.users });
      if (data.categories?.length) await tx.category.createMany({ data: data.categories });
      if (data.suppliers?.length) await tx.supplier.createMany({ data: data.suppliers });
      if (data.medicines?.length) await tx.medicine.createMany({ data: data.medicines });
      if (data.batches?.length) {
        // Handle DateTime strings conversion if necessary
        const batches = data.batches.map((b: any) => ({
          ...b,
          expiryDate: new Date(b.expiryDate),
          createdAt: new Date(b.createdAt),
          updatedAt: new Date(b.updatedAt)
        }));
        await tx.batch.createMany({ data: batches });
      }
      
      if (data.sales?.length) {
        for (const sale of data.sales) {
          const { items, ...saleData } = sale;
          const createdSale = await tx.sale.create({
            data: {
              ...saleData,
              createdAt: new Date(saleData.createdAt)
            }
          });
          
          if (items?.length) {
            await tx.saleItem.createMany({
              data: items.map((item: any) => ({
                ...item,
                saleId: createdSale.id
              }))
            });
          }
        }
      }

      if (data.settings?.length) await tx.systemSetting.createMany({ data: data.settings });
    });

    return NextResponse.json({ success: true, message: "System restored successfully" });
  } catch (error: any) {
    console.error("Restore failed", error);
    return NextResponse.json({ error: `Restore failed: ${error.message}` }, { status: 500 });
  }
}
