import { NextResponse } from "next/server";
import fs from "fs";
import path from "path";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const download = searchParams.get('download');

    const backupDir = path.join(process.cwd(), 'backups');

    if (!fs.existsSync(backupDir)) {
      return NextResponse.json({ backups: [] });
    }

    if (download) {
      // User requested to download a specific backup file
      const safeFilename = path.basename(download);
      const filePath = path.join(backupDir, safeFilename);

      if (!fs.existsSync(filePath)) {
        return NextResponse.json({ error: "Backup file not found" }, { status: 404 });
      }

      const fileBuffer = fs.readFileSync(filePath);
      return new NextResponse(fileBuffer, {
        headers: {
          "Content-Type": "application/x-sqlite3",
          "Content-Disposition": `attachment; filename=${safeFilename}`,
        },
      });
    }

    // List all backups
    const files = fs.readdirSync(backupDir);
    const backups = files
      .filter(f => f.startsWith('backup-') && f.endsWith('.db'))
      .map(f => {
        const stats = fs.statSync(path.join(backupDir, f));
        return {
          name: f,
          date: stats.mtime.toISOString(),
          size: (stats.size / 1024 / 1024).toFixed(2) + " MB"
        };
      })
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    return NextResponse.json({ backups });
  } catch (error) {
    console.error("Failed to list backups", error);
    return NextResponse.json({ error: "Failed to list backups" }, { status: 500 });
  }
}
