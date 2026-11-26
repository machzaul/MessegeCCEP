import { describe, it, expect } from 'vitest';
import {
  createContributionSchema,
  sanitizeText,
  operatorLoginSchema,
  moderateContributionSchema,
} from '../../server/validation';

describe('Validation Unit Tests', () => {
  describe('Text Sanitization & Name Validation', () => {
    it('should trim leading and trailing whitespace', () => {
      const sanitized = sanitizeText('   Budi Santoso   ');
      expect(sanitized).toBe('Budi Santoso');
    });

    it('should strip newlines and carriage returns to prevent multiline names', () => {
      const sanitized = sanitizeText("Budi\nSantoso\r\nPratama");
      expect(sanitized).toBe('Budi Santoso  Pratama');
      expect(sanitized.includes('\n')).toBe(false);
      expect(sanitized.includes('\r')).toBe(false);
    });

    it('should strip HTML tags to prevent injection', () => {
      const sanitized = sanitizeText('<script>alert("hack")</script>Siti');
      expect(sanitized).toBe('scriptalert("hack")/scriptSiti');
      expect(sanitized.includes('<')).toBe(false);
      expect(sanitized.includes('>')).toBe(false);
    });

    it('should reject an empty name', () => {
      const result = createContributionSchema.safeParse({
        visitor_name: '   ',
        word_id: 1,
        idempotency_key: 'test-key-1',
      });
      expect(result.success).toBe(false);
    });

    it('should reject names longer than 24 characters', () => {
      const longName = 'A'.repeat(25);
      const result = createContributionSchema.safeParse({
        visitor_name: longName,
        word_id: 1,
        idempotency_key: 'test-key-1',
      });
      expect(result.success).toBe(false);
    });

    it('should accept valid names within 1-24 characters', () => {
      const result = createContributionSchema.safeParse({
        visitor_name: 'Dewi Lestari',
        word_id: 10,
        idempotency_key: 'test-key-uuid-1234',
      });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.visitor_name).toBe('Dewi Lestari');
      }
    });
  });

  describe('Word & Idempotency Validation', () => {
    it('should reject negative or non-integer word_id', () => {
      const result = createContributionSchema.safeParse({
        visitor_name: 'Andi',
        word_id: -5,
        idempotency_key: 'key-123',
      });
      expect(result.success).toBe(false);
    });

    it('should reject missing idempotency_key', () => {
      const result = createContributionSchema.safeParse({
        visitor_name: 'Andi',
        word_id: 5,
      });
      expect(result.success).toBe(false);
    });
  });

  describe('Operator Validation', () => {
    it('should reject empty operator PIN', () => {
      const result = operatorLoginSchema.safeParse({ pin: '' });
      expect(result.success).toBe(false);
    });

    it('should validate moderation status enum', () => {
      const valid = moderateContributionSchema.safeParse({ id: 1, status: 'hidden' });
      expect(valid.success).toBe(true);

      const invalid = moderateContributionSchema.safeParse({ id: 1, status: 'invalid_status' });
      expect(invalid.success).toBe(false);
    });
  });
});
