import fs from 'fs';
import path from 'path';

export function runAutomatedBackup() {
  try {
    const dbPath = path.join(process.cwd(), 'prisma', 'dev.db');
    const backupDir = path.join(process.cwd(), 'backups');

    // 1. Ensure the DB exists
    if (!fs.existsSync(dbPath)) {
      return; // Nothing to backup
    }

    // 2. Ensure backup directory exists
    if (!fs.existsSync(backupDir)) {
      fs.mkdirSync(backupDir, { recursive: true });
    }

    // 3. Check if a backup for today already exists
    const today = new Date().toISOString().split('T')[0];
    const backupFileName = `backup-${today}.db`;
    const backupFilePath = path.join(backupDir, backupFileName);

    if (fs.existsSync(backupFilePath)) {
      // Backup already exists for today, skip
      return;
    }

    // 4. Copy the database file
    fs.copyFileSync(dbPath, backupFilePath);
    console.log(`[Automated Backup] Successfully created backup: ${backupFileName}`);

    // 5. Cleanup old backups (keep last 7 days)
    const files = fs.readdirSync(backupDir);
    const dbBackups = files
      .filter(f => f.startsWith('backup-') && f.endsWith('.db'))
      .map(f => ({
        name: f,
        path: path.join(backupDir, f),
        time: fs.statSync(path.join(backupDir, f)).mtime.getTime()
      }))
      .sort((a, b) => b.time - a.time); // newest first

    if (dbBackups.length > 7) {
      const toDelete = dbBackups.slice(7);
      for (const file of toDelete) {
        fs.unlinkSync(file.path);
        console.log(`[Automated Backup] Deleted old backup: ${file.name}`);
      }
    }
  } catch (error) {
    console.error('[Automated Backup] Failed to run automated backup:', error);
  }
}
