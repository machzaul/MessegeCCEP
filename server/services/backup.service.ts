import fs from 'fs';
import path from 'path';
import { config } from '../config';
import { getDatabase, closeDatabase } from '../database/db';

export class BackupService {
  static async createBackup(): Promise<{ success: boolean; filename: string; filePath: string; sizeBytes: number }> {
    if (!fs.existsSync(config.backupDir)) {
      fs.mkdirSync(config.backupDir, { recursive: true });
    }

    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = `wordwall-backup-${timestamp}.db`;
    const destPath = path.join(config.backupDir, filename);

    const db = getDatabase();
    // better-sqlite3 db.backup returns a Promise
    await db.backup(destPath);

    const stats = fs.statSync(destPath);
    return {
      success: true,
      filename,
      filePath: destPath,
      sizeBytes: stats.size,
    };
  }

  static listBackups(): Array<{ filename: string; sizeBytes: number; createdAt: string }> {
    if (!fs.existsSync(config.backupDir)) {
      return [];
    }

    const files = fs.readdirSync(config.backupDir);
    return files
      .filter((f) => f.endsWith('.db'))
      .map((f) => {
        const fullPath = path.join(config.backupDir, f);
        const stats = fs.statSync(fullPath);
        return {
          filename: f,
          sizeBytes: stats.size,
          createdAt: stats.birthtime.toISOString(),
        };
      })
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  static restoreBackup(filename: string): { success: boolean; message: string } {
    const safeFilename = path.basename(filename);
    const sourcePath = path.join(config.backupDir, safeFilename);

    if (!fs.existsSync(sourcePath)) {
      throw new Error(`File backup "${safeFilename}" tidak ditemukan.`);
    }

    // Close current connection
    closeDatabase();

    // Copy backup file over active database
    fs.copyFileSync(sourcePath, config.dbPath);

    // Re-open
    getDatabase();

    return { success: true, message: `Database berhasil dipulihkan dari ${safeFilename}` };
  }
}
