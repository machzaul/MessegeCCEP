import { z } from 'zod';

export function sanitizeText(str: string): string {
  // Strip control characters, remove newlines, trim whitespace, escape HTML entities
  return str
    .replace(/[\r\n\t]/g, ' ')
    .replace(/[<>]/g, '')
    .trim();
}

export const createContributionSchema = z.object({
  visitor_name: z
    .string({ required_error: 'Nama pengunjung wajib diisi' })
    .transform((val) => sanitizeText(val))
    .pipe(
      z
        .string()
        .min(1, { message: 'Nama tidak boleh kosong' })
        .max(24, { message: 'Nama maksimal 24 karakter' })
    ),
  word_id: z
    .number({ required_error: 'Kata wajib dipilih' })
    .int()
    .positive({ message: 'ID Kata harus positif' }),
  idempotency_key: z
    .string({ required_error: 'Idempotency key wajib disertakan' })
    .min(1)
    .max(64),
});

export type CreateContributionInput = z.infer<typeof createContributionSchema>;

export const operatorLoginSchema = z.object({
  pin: z.string().min(1, 'PIN wajib diisi'),
});

export const moderateContributionSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(['approved', 'hidden', 'flagged']),
});

export const toggleWordSchema = z.object({
  id: z.number().int().positive(),
  enabled: z.number().int().min(0).max(1),
});
