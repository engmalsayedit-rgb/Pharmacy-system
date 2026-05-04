import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    // Use raw SQL to avoid Prisma client version issues
    const settings = await prisma.$queryRaw<{key: string, value: string}[]>`
      SELECT key, value FROM SystemSetting
    `;
    
    const settingsMap = settings.reduce((acc, curr) => {
      acc[curr.key] = curr.value;
      return acc;
    }, {} as Record<string, string>);
    
    return NextResponse.json(settingsMap);
  } catch (error) {
    console.error("Settings GET error:", error);
    // Return empty object if table doesn't exist yet
    return NextResponse.json({});
  }
}

export async function POST(request: Request) {
  try {
    const data = await request.json();
    
    for (const [key, value] of Object.entries(data)) {
      const strValue = String(value);
      // Use raw SQL INSERT OR REPLACE (SQLite syntax)
      await prisma.$executeRaw`
        INSERT INTO SystemSetting (id, key, value, updatedAt)
        VALUES (lower(hex(randomblob(16))), ${key}, ${strValue}, datetime('now'))
        ON CONFLICT(key) DO UPDATE SET value = ${strValue}, updatedAt = datetime('now')
      `;
    }
    
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Settings POST error:", error);
    return NextResponse.json({ error: String(error) }, { status: 500 });
  }
}
