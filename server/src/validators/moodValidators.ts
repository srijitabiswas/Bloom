import { z } from 'zod';

export const upsertMoodSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD').optional(),
  mood: z.enum(['great', 'good', 'okay', 'low', 'rough']),
  journalText: z.string().max(2000).optional(),
});

export const moodQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
