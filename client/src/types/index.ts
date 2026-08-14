export interface User {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string;
  theme: 'light' | 'dark' | 'cream' | 'lavender' | 'pink' | 'sage';
  isEmailVerified: boolean;
  gardenPoints: number;
  createdAt: string;
}

export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';
export type TaskStatus = 'active' | 'completed' | 'archived';

export interface Subtask {
  _id: string;
  title: string;
  isDone: boolean;
}

export interface Task {
  _id: string;
  user: string;
  title: string;
  description?: string;
  category: string;
  priority: TaskPriority;
  dueDate?: string;
  estimatedMinutes?: number;
  tags: string[];
  emoji?: string;
  subtasks: Subtask[];
  notes?: string;
  colorLabel?: string;
  status: TaskStatus;
  completedAt?: string;
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ApiSuccess<T> {
  success: true;
  data: T;
}

export interface ApiError {
  success: false;
  error: { message: string; code: string; details?: { path: string; message: string }[] };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface Habit {
  _id: string;
  user: string;
  name: string;
  emoji?: string;
  colorLabel?: string;
  targetFrequency: 'daily' | 'weekly' | 'customDays';
  targetDaysOfWeek?: number[];
  streak: number;
  longestStreak: number;
  completedToday: boolean;
  last7Days: boolean[];
  archivedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export type MoodValue = 'great' | 'good' | 'okay' | 'low' | 'rough';

export interface MoodEntry {
  _id: string;
  user: string;
  date: string;
  mood: MoodValue;
  journalText?: string;
  createdAt: string;
  updatedAt: string;
}

export type GardenStage = 'seed' | 'sprout' | 'flower' | 'garden' | 'forest';

export interface GardenAchievement {
  id: string;
  label: string;
  unlocked: boolean;
}

export interface GardenState {
  points: number;
  stage: GardenStage;
  nextStage: GardenStage | null;
  pointsToNext: number;
  achievements: GardenAchievement[];
}
