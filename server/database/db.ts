import Database, { Database as DatabaseType } from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { config } from '../config';
import { SEED_WORDS } from './seed-words';

export interface ContributionRecord {
  id: number;
  visitor_name: string;
  word_id: number;
  word_text: string;
  word_category: string;
  idempotency_key: string;
  created_at: string;
  moderation_status: 'approved' | 'hidden' | 'flagged';
  display_order: number;
}

export interface WordRecord {
  id: number;
  text: string;
  category: string;
  enabled: number;
  sort_order: number;
}

let dbInstance: DatabaseType | null = null;

export function getDatabase(dbFilePath = config.dbPath): DatabaseType {
  if (dbInstance) return dbInstance;

  const dbDir = path.dirname(dbFilePath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(dbFilePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  // Initialize schema
  db.exec(`
    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY,
      text TEXT NOT NULL UNIQUE,
      category TEXT NOT NULL,
      enabled INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS contributions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      visitor_name TEXT NOT NULL,
      word_id INTEGER NOT NULL,
      idempotency_key TEXT NOT NULL UNIQUE,
      created_at TEXT NOT NULL,
      moderation_status TEXT NOT NULL DEFAULT 'approved',
      display_order INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY(word_id) REFERENCES words(id)
    );

    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS audit_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp TEXT NOT NULL,
      action TEXT NOT NULL,
      details TEXT
    );

    CREATE INDEX IF NOT EXISTS idx_contrib_idempotency ON contributions(idempotency_key);
    CREATE INDEX IF NOT EXISTS idx_contrib_created ON contributions(created_at);
    CREATE INDEX IF NOT EXISTS idx_contrib_status ON contributions(moderation_status);
  `);

  // Ensure words table matches SEED_WORDS (50 words)
  const countWords = db.prepare('SELECT COUNT(*) as count FROM words').get() as { count: number };
  if (countWords.count === 0) {
    const insertWord = db.prepare(`
      INSERT INTO words (id, text, category, enabled, sort_order)
      VALUES (@id, @text, @category, @enabled, @sort_order)
    `);

    const insertMany = db.transaction((words) => {
      for (const word of words) insertWord.run(word);
    });

    insertMany(SEED_WORDS);
    console.log(`[DB] Successfully seeded ${SEED_WORDS.length} words.`);
  } else {
    // Synchronize words with current SEED_WORDS definition
    const syncTx = db.transaction((words) => {
      // Temporarily rename existing words to prevent UNIQUE(text) clashes during realignment
      db.prepare("UPDATE words SET text = '__sync_' || id").run();

      const upsertWord = db.prepare(`
        INSERT INTO words (id, text, category, enabled, sort_order)
        VALUES (@id, @text, @category, @enabled, @sort_order)
        ON CONFLICT(id) DO UPDATE SET
          text = excluded.text,
          category = excluded.category,
          enabled = excluded.enabled,
          sort_order = excluded.sort_order
      `);

      for (const word of words) {
        upsertWord.run(word);
      }

      // Remove or disable older words beyond current seed list
      try {
        db.prepare('DELETE FROM words WHERE id > ?').run(words.length);
      } catch {
        db.prepare('UPDATE words SET enabled = 0 WHERE id > ?').run(words.length);
      }
    });

    syncTx(SEED_WORDS);
    console.log(`[DB] Successfully synchronized ${SEED_WORDS.length} words.`);
  }

  // Seed default settings if not exists
  const countSettings = db.prepare('SELECT COUNT(*) as count FROM settings WHERE key = ?').get('wall_paused') as { count: number };
  if (countSettings.count === 0) {
    db.prepare('INSERT INTO settings (key, value, updated_at) VALUES (?, ?, ?)').run(
      'wall_paused',
      'false',
      new Date().toISOString()
    );
  }

  dbInstance = db;
  return db;
}

export function closeDatabase() {
  if (dbInstance) {
    dbInstance.close();
    dbInstance = null;
  }
}
