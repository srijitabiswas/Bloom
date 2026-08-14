import type { Request, Response } from 'express';
import Task from '../models/Task.js';
import User from '../models/User.js';

interface ListTasksQuery {
  status?: 'active' | 'completed' | 'archived';
  category?: string;
  priority?: 'low' | 'medium' | 'high' | 'critical';
  search?: string;
  sort?: string;
}

const SORT_MAP: Record<string, string> = {
  dueDate: 'dueDate',
  '-dueDate': '-dueDate',
  createdAt: 'createdAt',
  '-createdAt': '-createdAt',
  priority: 'priority',
};

export async function listTasks(req: Request, res: Response): Promise<void> {
  const query = (req.validatedQuery ?? {}) as ListTasksQuery;

  const filter: Record<string, unknown> = { user: req.userId };
  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.priority) filter.priority = query.priority;
  if (query.search) filter.$text = { $search: query.search };

  const sortOption = query.sort && SORT_MAP[query.sort] ? SORT_MAP[query.sort] : '-createdAt';

  const tasks = await Task.find(filter).sort(sortOption);
  res.json({ success: true, data: { tasks } });
}

export async function createTask(req: Request, res: Response): Promise<void> {
  const task = await Task.create({ ...req.body, user: req.userId });
  res.status(201).json({ success: true, data: { task } });
}

export async function getTask(req: Request, res: Response): Promise<void> {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) {
    res.status(404).json({ success: false, error: { message: 'Task not found', code: 'NOT_FOUND' } });
    return;
  }
  res.json({ success: true, data: { task } });
}

export async function updateTask(req: Request, res: Response): Promise<void> {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, user: req.userId },
    req.body,
    { new: true, runValidators: true },
  );
  if (!task) {
    res.status(404).json({ success: false, error: { message: 'Task not found', code: 'NOT_FOUND' } });
    return;
  }
  res.json({ success: true, data: { task } });
}

export async function deleteTask(req: Request, res: Response): Promise<void> {
  const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.userId });
  if (!task) {
    res.status(404).json({ success: false, error: { message: 'Task not found', code: 'NOT_FOUND' } });
    return;
  }
  res.json({ success: true, data: { message: 'Task deleted' } });
}

export async function completeTask(req: Request, res: Response): Promise<void> {
  const task = await Task.findOne({ _id: req.params.id, user: req.userId });
  if (!task) {
    res.status(404).json({ success: false, error: { message: 'Task not found', code: 'NOT_FOUND' } });
    return;
  }

  const wasAlreadyComplete = task.status === 'completed';
  task.status = wasAlreadyComplete ? 'active' : 'completed';
  task.completedAt = wasAlreadyComplete ? undefined : new Date();
  await task.save();

  // Undoing a completion doesn't claw back the point — punishing an
  // accidental tap would undercut "every interaction should feel satisfying"
  // the moment someone taps the wrong task.
  if (!wasAlreadyComplete) {
    await User.updateOne({ _id: req.userId }, { $inc: { gardenPoints: 1 } });
  }

  res.json({ success: true, data: { task } });
}
