import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/modules/core/db";

export async function POST(request: Request) {
  try {
    const { filename } = await request.json();
    if (!filename) return NextResponse.json({ error: "Filename is required" }, { status: 400 });

    const backupPath = path.join(process.cwd(), "backups", filename);
    const dbPath = path.join(process.cwd(), "prisma", "dev.db");

    if (!fs.existsSync(backupPath)) {
      return NextResponse.json({ error: "Backup file not found" }, { status: 404 });
    }

    // Disconnect Prisma to release the file lock
    await prisma.$disconnect();

    // Small delay to ensure Windows file handles are released
    await new Promise(resolve => setTimeout(resolve, 500));

    // Overwrite the database file
    fs.copyFileSync(backupPath, dbPath);

    return NextResponse.json({ success: true, message: "Restore successful!" });
  } catch (error: any) {
    console.error("Quick Restore failed:", error);
    return NextResponse.json({ error: "Failed to restore backup", details: error.message }, { status: 500 });
  }
}
