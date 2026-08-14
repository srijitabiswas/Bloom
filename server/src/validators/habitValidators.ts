import { z } from 'zod';

export const createHabitSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  emoji: z.string().max(8).optional(),
  colorLabel: z.string().max(20).optional(),
  targetFrequency: z.enum(['daily', 'weekly', 'customDays']).optional(),
  targetDaysOfWeek: z.array(z.number().int().min(0).max(6)).optional(),
});

export const updateHabitSchema = createHabitSchema.partial();

export const logHabitSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'date must be YYYY-MM-DD'),
});

export const logsQuerySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
});
