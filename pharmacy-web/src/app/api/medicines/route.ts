import { NextResponse } from "next/server";
import { InventoryService } from "@/modules/inventory/InventoryService";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const pageStr = searchParams.get("page");
    const limitStr = searchParams.get("limit");
    
    const page = pageStr ? parseInt(pageStr, 10) : 1;
    const limit = limitStr ? parseInt(limitStr, 10) : undefined;

    const result = await InventoryService.getMedicines(page, limit);

    if (limit) {
      return NextResponse.json({
        data: result.medicines,
        meta: {
          total: result.total,
          page: result.page,
          limit: result.limit,
          totalPages: limit ? Math.ceil(result.total / limit) : 1
        }
      });
    }

    return NextResponse.json(result.medicines);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch medicines" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    const medicine = await InventoryService.createMedicine({
      name: data.name,
      genericName: data.genericName,
      sku: data.sku,
      additionalBarcodes: data.additionalBarcodes,
      categoryId: data.categoryId,
      initialStock: data.initialStock ? parseInt(data.initialStock) : 0,
      expiryDate: data.expiryDate,
      price: data.price ? parseFloat(data.price) : 0
    });
    return NextResponse.json(medicine);
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Failed to create medicine" }, { status: 500 });
  }
}
