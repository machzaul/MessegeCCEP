import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import path from 'path';
import fs from 'fs';
import { getDatabase, closeDatabase } from '../../server/database/db';
import { ContributionService } from '../../server/services/contribution.service';
import { BackupService } from '../../server/services/backup.service';

const TEST_DB_PATH = path.resolve(process.cwd(), 'data', 'test-wordwall.db');

describe('API & SQLite Persistence Integration Tests', () => {
  beforeAll(() => {
    // Clean any prior test DB
    if (fs.existsSync(TEST_DB_PATH)) {
      fs.unlinkSync(TEST_DB_PATH);
    }
    // Initialize test DB
    getDatabase(TEST_DB_PATH);
  });

  afterAll(() => {
    closeDatabase();
    if (fs.existsSync(TEST_DB_PATH)) {
      try {
        fs.unlinkSync(TEST_DB_PATH);
      } catch {
        // Ignore file lock on Windows teardown
      }
    }
  });

  it('should seed exactly 50 active words in database', () => {
    const words = ContributionService.getWords();
    expect(words.length).toBe(50);

    const active = ContributionService.getActiveWords();
    expect(active.length).toBe(50);
  });

  it('should successfully persist a new visitor contribution', () => {
    const input = {
      visitor_name: 'Anisa Rahma',
      word_id: 1, // COURAGE
      idempotency_key: 'test-idemp-001',
    };

    const { record, isDuplicate } = ContributionService.createContribution(input);
    expect(isDuplicate).toBe(false);
    expect(record.id).toBeGreaterThan(0);
    expect(record.visitor_name).toBe('Anisa Rahma');
    expect(record.word_text).toBe('COURAGE');
    expect(record.moderation_status).toBe('approved');
  });

  it('should enforce idempotency: same key returns existing record without duplicate insertion', () => {
    const input = {
      visitor_name: 'Anisa Rahma',
      word_id: 1,
      idempotency_key: 'test-idemp-001', // Repeat same key
    };

    const initialContributions = ContributionService.getContributions({ activeOnly: false });
    const { record, isDuplicate } = ContributionService.createContribution(input);

    expect(isDuplicate).toBe(true);
    expect(record.visitor_name).toBe('Anisa Rahma');

    const afterContributions = ContributionService.getContributions({ activeOnly: false });
    expect(afterContributions.length).toBe(initialContributions.length);
  });

  it('should allow multiple visitors to choose the same word without collision', () => {
    const contrib1 = ContributionService.createContribution({
      visitor_name: 'Visitor A',
      word_id: 21, // UNITED
      idempotency_key: 'test-same-word-1',
    });

    const contrib2 = ContributionService.createContribution({
      visitor_name: 'Visitor B',
      word_id: 21, // UNITED (Same word)
      idempotency_key: 'test-same-word-2',
    });

    expect(contrib1.isDuplicate).toBe(false);
    expect(contrib2.isDuplicate).toBe(false);
    expect(contrib1.record.id).not.toBe(contrib2.record.id);
    expect(contrib1.record.word_text).toBe('UNITED');
    expect(contrib2.record.word_text).toBe('UNITED');
  });

  it('should moderate contribution to hidden and exclude from active list', () => {
    const target = ContributionService.createContribution({
      visitor_name: 'Spam User',
      word_id: 5,
      idempotency_key: 'spam-key-01',
    });

    // Moderate to hidden
    const updated = ContributionService.moderateContribution(target.record.id, 'hidden');
    expect(updated?.moderation_status).toBe('hidden');

    // Query active contributions
    const activeList = ContributionService.getContributions({ activeOnly: true });
    expect(activeList.some((c) => c.id === target.record.id)).toBe(false);

    // Query all contributions
    const allList = ContributionService.getContributions({ activeOnly: false });
    expect(allList.some((c) => c.id === target.record.id)).toBe(true);
  });

  it('should clear wall visual composition via watermark without deleting database rows', () => {
    const countBefore = ContributionService.getContributions({ activeOnly: false }).length;
    expect(countBefore).toBeGreaterThan(0);

    // Clear wall
    const watermarkId = ContributionService.clearWallVisualComposition();
    expect(watermarkId).toBeGreaterThan(0);

    // Active wall query with respectWatermark: true should return empty
    const wallItems = ContributionService.getContributions({ respectWatermark: true });
    expect(wallItems.length).toBe(0);

    // Entire database history must remain fully preserved
    const totalStored = ContributionService.getContributions({ activeOnly: false, respectWatermark: false });
    expect(totalStored.length).toBe(countBefore);
  });

  it('should export contributions to valid CSV format', () => {
    const csv = ContributionService.exportContributionsToCSV();
    expect(csv).toContain('ID,Visitor Name,Selected Word,Category');
    expect(csv).toContain('Anisa Rahma');
    expect(csv).toContain('COURAGE');
  });

  it('should create database backup file on disk', async () => {
    const result = await BackupService.createBackup();
    expect(result.success).toBe(true);
    expect(fs.existsSync(result.filePath)).toBe(true);
    expect(result.sizeBytes).toBeGreaterThan(0);

    const list = BackupService.listBackups();
    expect(list.length).toBeGreaterThan(0);
  });
});
