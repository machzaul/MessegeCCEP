import { getDatabase, ContributionRecord, WordRecord } from '../database/db';
import { CreateContributionInput } from '../validation';

export class ContributionService {
  static getWords(): WordRecord[] {
    const db = getDatabase();
    return db.prepare('SELECT id, text, category, enabled, sort_order FROM words ORDER BY sort_order ASC').all() as WordRecord[];
  }

  static getActiveWords(): WordRecord[] {
    const db = getDatabase();
    return db.prepare('SELECT id, text, category, enabled, sort_order FROM words WHERE enabled = 1 ORDER BY sort_order ASC').all() as WordRecord[];
  }

  static createContribution(input: CreateContributionInput): { record: ContributionRecord; isDuplicate: boolean } {
    const db = getDatabase();

    // 1. Check for existing idempotency key
    const existing = db.prepare(`
      SELECT c.id, c.visitor_name, c.word_id, w.text as word_text, w.category as word_category,
             c.idempotency_key, c.created_at, c.moderation_status, c.display_order
      FROM contributions c
      JOIN words w ON c.word_id = w.id
      WHERE c.idempotency_key = ?
    `).get(input.idempotency_key) as ContributionRecord | undefined;

    if (existing) {
      return { record: existing, isDuplicate: true };
    }

    // 2. Validate word exists & enabled
    const word = db.prepare('SELECT id, text, category, enabled FROM words WHERE id = ?').get(input.word_id) as WordRecord | undefined;
    if (!word) {
      throw new Error(`Kata dengan ID ${input.word_id} tidak ditemukan.`);
    }
    if (word.enabled !== 1) {
      throw new Error(`Kata "${word.text}" sedang tidak aktif.`);
    }

    // 3. Insert new contribution in transaction
    const now = new Date().toISOString();
    const insertTx = db.transaction(() => {
      const maxOrder = db.prepare('SELECT COALESCE(MAX(display_order), 0) as maxOrder FROM contributions').get() as { maxOrder: number };
      const nextOrder = maxOrder.maxOrder + 1;

      const info = db.prepare(`
        INSERT INTO contributions (visitor_name, word_id, idempotency_key, created_at, moderation_status, display_order)
        VALUES (?, ?, ?, ?, 'approved', ?)
      `).run(input.visitor_name, input.word_id, input.idempotency_key, now, nextOrder);

      const newId = Number(info.lastInsertRowid);

      db.prepare(`
        INSERT INTO audit_logs (timestamp, action, details)
        VALUES (?, 'contribution_created', ?)
      `).run(now, `ID: ${newId}, Visitor: ${input.visitor_name}, Word: ${word.text}`);

      return newId;
    });

    const newId = insertTx();

    const record = db.prepare(`
      SELECT c.id, c.visitor_name, c.word_id, w.text as word_text, w.category as word_category,
             c.idempotency_key, c.created_at, c.moderation_status, c.display_order
      FROM contributions c
      JOIN words w ON c.word_id = w.id
      WHERE c.id = ?
    `).get(newId) as ContributionRecord;

    return { record, isDuplicate: false };
  }

  static getContributions(options?: {
    limit?: number;
    sinceId?: number;
    activeOnly?: boolean;
    respectWatermark?: boolean;
  }): ContributionRecord[] {
    const db = getDatabase();
    const activeOnly = options?.activeOnly ?? true;
    const limit = options?.limit ?? 200;
    const sinceId = options?.sinceId ?? 0;
    const respectWatermark = options?.respectWatermark ?? false;

    let watermarkId = 0;
    if (respectWatermark) {
      const row = db.prepare('SELECT value FROM settings WHERE key = ?').get('wall_clear_watermark') as { value: string } | undefined;
      if (row && row.value) {
        watermarkId = parseInt(row.value, 10) || 0;
      }
    }

    const effectiveSinceId = Math.max(sinceId, watermarkId);

    let query = `
      SELECT c.id, c.visitor_name, c.word_id, w.text as word_text, w.category as word_category,
             c.idempotency_key, c.created_at, c.moderation_status, c.display_order
      FROM contributions c
      JOIN words w ON c.word_id = w.id
      WHERE c.id > ?
    `;

    const params: (number | string)[] = [effectiveSinceId];

    if (activeOnly) {
      query += ` AND c.moderation_status = 'approved'`;
    }

    query += ` ORDER BY c.id ASC LIMIT ?`;
    params.push(limit);

    return db.prepare(query).all(...params) as ContributionRecord[];
  }

  static getWallState(): { isPaused: boolean; watermarkId: number; totalCount: number; activeCount: number } {
    const db = getDatabase();
    const pausedRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('wall_paused') as { value: string } | undefined;
    const isPaused = pausedRow?.value === 'true';

    const watermarkRow = db.prepare('SELECT value FROM settings WHERE key = ?').get('wall_clear_watermark') as { value: string } | undefined;
    const watermarkId = watermarkRow ? parseInt(watermarkRow.value, 10) || 0 : 0;

    const totalRow = db.prepare('SELECT COUNT(*) as count FROM contributions').get() as { count: number };
    const activeRow = db.prepare("SELECT COUNT(*) as count FROM contributions WHERE moderation_status = 'approved' AND id > ?").get(watermarkId) as { count: number };

    return {
      isPaused,
      watermarkId,
      totalCount: totalRow.count,
      activeCount: activeRow.count,
    };
  }

  static setWallPaused(paused: boolean): void {
    const db = getDatabase();
    const now = new Date().toISOString();
    db.prepare(`
      INSERT INTO settings (key, value, updated_at) VALUES ('wall_paused', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(String(paused), now);

    db.prepare('INSERT INTO audit_logs (timestamp, action, details) VALUES (?, ?, ?)')
      .run(now, paused ? 'wall_paused' : 'wall_resumed', `Wall paused state set to: ${paused}`);
  }

  static clearWallVisualComposition(): number {
    const db = getDatabase();
    const maxRow = db.prepare('SELECT COALESCE(MAX(id), 0) as maxId FROM contributions').get() as { maxId: number };
    const watermark = maxRow.maxId;
    const now = new Date().toISOString();

    db.prepare(`
      INSERT INTO settings (key, value, updated_at) VALUES ('wall_clear_watermark', ?, ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = excluded.updated_at
    `).run(String(watermark), now);

    db.prepare('INSERT INTO audit_logs (timestamp, action, details) VALUES (?, ?, ?)')
      .run(now, 'wall_cleared', `Wall visual composition cleared. Watermark set to ID ${watermark}. All historical records preserved.`);

    return watermark;
  }

  static moderateContribution(id: number, status: 'approved' | 'hidden' | 'flagged'): ContributionRecord | null {
    const db = getDatabase();
    const now = new Date().toISOString();

    db.prepare('UPDATE contributions SET moderation_status = ? WHERE id = ?').run(status, id);
    db.prepare('INSERT INTO audit_logs (timestamp, action, details) VALUES (?, ?, ?)')
      .run(now, 'contribution_moderated', `Contribution ${id} status set to ${status}`);

    const record = db.prepare(`
      SELECT c.id, c.visitor_name, c.word_id, w.text as word_text, w.category as word_category,
             c.idempotency_key, c.created_at, c.moderation_status, c.display_order
      FROM contributions c
      JOIN words w ON c.word_id = w.id
      WHERE c.id = ?
    `).get(id) as ContributionRecord | undefined;

    return record || null;
  }

  static toggleWordAvailability(id: number, enabled: number): WordRecord | null {
    const db = getDatabase();
    db.prepare('UPDATE words SET enabled = ? WHERE id = ?').run(enabled, id);
    const word = db.prepare('SELECT id, text, category, enabled, sort_order FROM words WHERE id = ?').get(id) as WordRecord | undefined;
    return word || null;
  }

  static exportContributionsToCSV(): string {
    const db = getDatabase();
    const rows = db.prepare(`
      SELECT c.id, c.visitor_name, w.text as word_text, w.category as word_category,
             c.created_at, c.moderation_status, c.idempotency_key
      FROM contributions c
      JOIN words w ON c.word_id = w.id
      ORDER BY c.id ASC
    `).all() as any[];

    const headers = ['ID', 'Visitor Name', 'Selected Word', 'Category', 'Created At (UTC)', 'Status', 'Idempotency Key'];
    const lines = [headers.join(',')];

    for (const r of rows) {
      const escape = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;
      lines.push([
        r.id,
        escape(r.visitor_name),
        escape(r.word_text),
        escape(r.word_category),
        escape(r.created_at),
        escape(r.moderation_status),
        escape(r.idempotency_key)
      ].join(','));
    }

    return lines.join('\n');
  }

  static getAuditLogs(limit = 100): any[] {
    const db = getDatabase();
    return db.prepare('SELECT id, timestamp, action, details FROM audit_logs ORDER BY id DESC LIMIT ?').all(limit);
  }
}
