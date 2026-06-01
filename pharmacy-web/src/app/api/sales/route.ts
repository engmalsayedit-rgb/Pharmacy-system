import { NextResponse } from "next/server";
import { PosService } from "@/modules/pos/PosService";
import { AuthService } from "@/modules/auth/AuthService";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const { items, totalAmount, paymentMethod } = await request.json();
    
    const token = (await cookies()).get("token")?.value;
    const finalUserId = await AuthService.getValidUserIdFromToken(token);

    if (!finalUserId) {
        return NextResponse.json({ error: "No user found in system. Please create a user first." }, { status: 400 });
    }

    const sale = await PosService.processSale(finalUserId, items, totalAmount, paymentMethod);

    return NextResponse.json({ success: true, sale });
  } catch (error: any) {
    console.error("Sale error details:", error);
    return NextResponse.json({ 
      error: error.message || "Failed to process sale",
      details: error.stack
    }, { status: 500 });
  }
}
