import type { Request, Response } from 'express';
import User from '../models/User.js';
import Task from '../models/Task.js';

const MILESTONES = [
  { stage: 'seed', minPoints: 0 },
  { stage: 'sprout', minPoints: 5 },
  { stage: 'flower', minPoints: 20 },
  { stage: 'garden', minPoints: 50 },
  { stage: 'forest', minPoints: 100 },
] as const;

function stageForPoints(points: number) {
  let current: (typeof MILESTONES)[number] = MILESTONES[0];
  for (const milestone of MILESTONES) {
    if (points >= milestone.minPoints) current = milestone;
  }
  const currentIndex = MILESTONES.indexOf(current);
  const next = MILESTONES[currentIndex + 1];
  return {
    stage: current.stage,
    nextStage: next?.stage ?? null,
    pointsToNext: next ? next.minPoints - points : 0,
  };
}

export async function getGarden(req: Request, res: Response): Promise<void> {
  const user = await User.findById(req.userId);
  if (!user) {
    res.status(404).json({ success: false, error: { message: 'User not found', code: 'NOT_FOUND' } });
    return;
  }

  const completedTaskCount = await Task.countDocuments({ user: req.userId, status: 'completed' });
  const { stage, nextStage, pointsToNext } = stageForPoints(user.gardenPoints);

  // Milestone rules live in code, not the database — adding a new one is a
  // one-line change, not a migration. See docs/03-database-schema.md.
  const achievements = [
    { id: 'first-task', label: 'First task', unlocked: completedTaskCount >= 1 },
    { id: 'thirty-tasks', label: '30 tasks completed', unlocked: completedTaskCount >= 30 },
    {
      id: 'flower-stage',
      label: 'Reached the Flower stage',
      unlocked: stage === 'flower' || stage === 'garden' || stage === 'forest',
    },
  ];

  res.json({
    success: true,
    data: { points: user.gardenPoints, stage, nextStage, pointsToNext, achievements },
  });
}
