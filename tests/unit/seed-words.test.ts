import { describe, it, expect } from 'vitest';
import { SEED_WORDS } from '../../server/database/seed-words';

describe('Seed Words Integrity Unit Tests', () => {
  it('should contain exactly 50 predefined words', () => {
    expect(SEED_WORDS.length).toBe(50);
  });

  it('should have unique IDs ranging strictly from 1 to 50', () => {
    const ids = SEED_WORDS.map((w) => w.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(50);

    for (let i = 1; i <= 50; i++) {
      expect(uniqueIds.has(i)).toBe(true);
    }
  });

  it('should have 50 unique word texts with no duplicates', () => {
    const texts = SEED_WORDS.map((w) => w.text.toUpperCase().trim());
    const uniqueTexts = new Set(texts);
    expect(uniqueTexts.size).toBe(50);
  });

  it('should assign each word to a valid bilingual category', () => {
    const validCategories = [
      'Courage & Action',
      'Growth & Momentum',
      'Unity & Synergy',
      'Innovation & Vision',
      'Excellence & Victory',
    ];

    SEED_WORDS.forEach((word) => {
      expect(word.text.length).toBeGreaterThan(0);
      expect(validCategories).toContain(word.category);
      expect(word.enabled).toBe(1);
    });
  });
});
