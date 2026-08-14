import type { Request, Response } from 'express';
import MoodEntry from '../models/MoodEntry.js';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function listMood(req: Request, res: Response): Promise<void> {
  const query = (req.validatedQuery ?? {}) as { from?: string; to?: string };
  const filter: Record<string, unknown> = { user: req.userId };
  if (query.from || query.to) {
    filter.date = {
      ...(query.from ? { $gte: query.from } : {}),
      ...(query.to ? { $lte: query.to } : {}),
    };
  }
  const entries = await MoodEntry.find(filter).sort('date');
  res.json({ success: true, data: { entries } });
}

export async function upsertMood(req: Request, res: Response): Promise<void> {
  const { date, mood, journalText } = req.body as { date?: string; mood: string; journalText?: string };
  const entryDate = date ?? todayStr();

  const entry = await MoodEntry.findOneAndUpdate(
    { user: req.userId, date: entryDate },
    { mood, journalText },
    { new: true, upsert: true, runValidators: true },
  );

  res.json({ success: true, data: { entry } });
}
