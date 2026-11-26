import { describe, it, expect } from 'vitest';
import { SpatialLayoutManager } from '../../src/three/layout/SpatialLayoutManager';
import { Contribution } from '../../src/types';

describe('SpatialLayoutManager Unit Tests', () => {
  const mockContributions: Contribution[] = [
    {
      id: 1,
      visitor_name: 'Dewi',
      word_id: 1,
      word_text: 'SEMANGAT',
      word_category: 'Semangat & Aksi',
      idempotency_key: 'key-1',
      created_at: '2026-10-28T10:00:00.000Z',
      moderation_status: 'approved',
      display_order: 1,
    },
    {
      id: 2,
      visitor_name: 'Budi',
      word_id: 21,
      word_text: 'BERSATU',
      word_category: 'Persatuan & Harmoni',
      idempotency_key: 'key-2',
      created_at: '2026-10-28T10:01:00.000Z',
      moderation_status: 'approved',
      display_order: 2,
    },
    {
      id: 3,
      visitor_name: 'Siti',
      word_id: 81,
      word_text: 'KREASI',
      word_category: 'Kreativitas & Cipta',
      idempotency_key: 'key-3',
      created_at: '2026-10-28T10:02:00.000Z',
      moderation_status: 'approved',
      display_order: 3,
    },
  ];

  it('should return exactly the same number of layout items as contributions', () => {
    const layout = SpatialLayoutManager.calculateLayout(mockContributions);
    expect(layout.length).toBe(3);
  });

  it('should mark the most recent contribution with isNew = true', () => {
    const layout = SpatialLayoutManager.calculateLayout(mockContributions);
    const newest = layout.find((item) => item.id === 3);
    expect(newest?.isNew).toBe(true);

    const older = layout.find((item) => item.id === 1);
    expect(older?.isNew).toBe(false);
  });

  it('should place recent contributions in foreground and stratify depth', () => {
    // Generate 60 mock contributions
    const many: Contribution[] = Array.from({ length: 60 }, (_, i) => ({
      id: i + 1,
      visitor_name: `Visitor ${i + 1}`,
      word_id: (i % 100) + 1,
      word_text: 'KREASI',
      word_category: 'Kreativitas & Cipta',
      idempotency_key: `key-${i + 1}`,
      created_at: '2026-10-28T10:00:00.000Z',
      moderation_status: 'approved',
      display_order: i + 1,
    }));

    const layout = SpatialLayoutManager.calculateLayout(many);
    expect(layout.length).toBe(60);

    // Most recent items should have higher Z (foreground)
    const newestItem = layout.find((item) => item.id === 60);
    const olderItem = layout.find((item) => item.id === 10);

    expect(newestItem).toBeDefined();
    expect(olderItem).toBeDefined();
    expect(newestItem!.position[2]).toBeGreaterThan(olderItem!.position[2]);
  });

  it('should be deterministic (identical inputs produce identical coordinates)', () => {
    const layout1 = SpatialLayoutManager.calculateLayout(mockContributions);
    const layout2 = SpatialLayoutManager.calculateLayout(mockContributions);

    expect(layout1[0].position).toEqual(layout2[0].position);
    expect(layout1[1].position).toEqual(layout2[1].position);
    expect(layout1[2].position).toEqual(layout2[2].position);
  });
});
