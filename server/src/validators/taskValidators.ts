import { z } from 'zod';

export const createTaskSchema = z.object({
  title: z.string().trim().min(1, 'Title is required').max(200),
  description: z.string().max(2000).optional(),
  category: z.string().trim().max(60).optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  dueDate: z.coerce.date().optional(),
  estimatedMinutes: z.number().int().min(0).optional(),
  tags: z.array(z.string().trim().max(40)).max(20).optional(),
  emoji: z.string().max(8).optional(),
  notes: z.string().max(2000).optional(),
  colorLabel: z.string().max(20).optional(),
});

export const updateTaskSchema = createTaskSchema.partial();

export const listTasksQuerySchema = z.object({
  status: z.enum(['active', 'completed', 'archived']).optional(),
  category: z.string().optional(),
  priority: z.enum(['low', 'medium', 'high', 'critical']).optional(),
  search: z.string().optional(),
  sort: z.enum(['dueDate', '-dueDate', 'createdAt', '-createdAt', 'priority']).optional(),
});
