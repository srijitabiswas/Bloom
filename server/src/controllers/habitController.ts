import type { Request, Response } from 'express';
import Habit from '../models/Habit.js';
import HabitLog from '../models/HabitLog.js';
import User from '../models/User.js';
import { calculateStreak, getLast7Days, longestStreak } from '../utils/streak.js';

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export async function listHabits(req: Request, res: Response): Promise<void> {
  const habits = await Habit.find({ user: req.userId, archivedAt: { $exists: false } });

  const logs = await HabitLog.find({
    user: req.userId,
    habit: { $in: habits.map((h) => h._id) },
    completed: true,
  }).select('habit date');

  const datesByHabit = new Map<string, Set<string>>();
  for (const log of logs) {
    const key = log.habit.toString();
    if (!datesByHabit.has(key)) datesByHabit.set(key, new Set());
    datesByHabit.get(key)?.add(log.date);
  }

  const today = todayStr();
  const habitsWithStreak = habits.map((habit) => {
    const dates = datesByHabit.get(habit._id.toString()) ?? new Set<string>();
    return {
      ...habit.toObject(),
      streak: calculateStreak(dates, today),
      completedToday: dates.has(today),
      last7Days: getLast7Days(dates, today),
      longestStreak: longestStreak(dates),
    };
  });

  res.json({ success: true, data: { habits: habitsWithStreak } });
}

export async function createHabit(req: Request, res: Response): Promise<void> {
  const habit = await Habit.create({ ...req.body, user: req.userId });
  res.status(201).json({ success: true, data: { habit } });
}

export async function updateHabit(req: Request, res: Response): Promise<void> {
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    req.body,
    { new: true, runValidators: true },
  );
  if (!habit) {
    res.status(404).json({ success: false, error: { message: 'Habit not found', code: 'NOT_FOUND' } });
    return;
  }
  res.json({ success: true, data: { habit } });
}

export async function deleteHabit(req: Request, res: Response): Promise<void> {
  // Archived, not deleted — see docs/03-database-schema.md. Logs stay intact
  // for statistics history even after the habit itself is hidden.
  const habit = await Habit.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    { archivedAt: new Date() },
  );
  if (!habit) {
    res.status(404).json({ success: false, error: { message: 'Habit not found', code: 'NOT_FOUND' } });
    return;
  }
  res.json({ success: true, data: { message: 'Habit archived' } });
}

export async function logHabit(req: Request, res: Response): Promise<void> {
  const { date } = req.body as { date: string };

  const habit = await Habit.findOne({ _id: req.params.id, user: req.userId });
  if (!habit) {
    res.status(404).json({ success: false, error: { message: 'Habit not found', code: 'NOT_FOUND' } });
    return;
  }

  const existing = await HabitLog.findOne({ habit: habit._id, date });

  if (existing) {
    // Undo doesn't claw back the garden point — same rule as undoing a task
    // completion, for the same reason: don't punish an accidental tap.
    await HabitLog.deleteOne({ _id: existing._id });
    res.json({ success: true, data: { logged: false } });
    return;
  }

  await HabitLog.create({ habit: habit._id, user: req.userId, date, completed: true });
  await User.updateOne({ _id: req.userId }, { $inc: { gardenPoints: 1 } });
  res.json({ success: true, data: { logged: true } });
}

export async function getHabitLogs(req: Request, res: Response): Promise<void> {
  const query = (req.validatedQuery ?? {}) as { from?: string; to?: string };
  const filter: Record<string, unknown> = { habit: req.params.id, user: req.userId };
  if (query.from || query.to) {
    filter.date = {
      ...(query.from ? { $gte: query.from } : {}),
      ...(query.to ? { $lte: query.to } : {}),
    };
  }
  const logs = await HabitLog.find(filter).sort('date');
  res.json({ success: true, data: { logs } });
}
