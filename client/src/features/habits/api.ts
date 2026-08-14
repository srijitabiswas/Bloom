import { api } from '../../lib/axios';
import type { ApiSuccess, Habit } from '../../types';

export interface HabitInput {
  name: string;
  emoji?: string;
  colorLabel?: string;
}

export async function fetchHabits(): Promise<Habit[]> {
  const { data } = await api.get<ApiSuccess<{ habits: Habit[] }>>('/habits');
  return data.data.habits;
}

export async function createHabitRequest(input: HabitInput): Promise<Habit> {
  const { data } = await api.post<ApiSuccess<{ habit: Habit }>>('/habits', input);
  return data.data.habit;
}

export async function deleteHabitRequest(id: string): Promise<void> {
  await api.delete(`/habits/${id}`);
}

export async function logHabitRequest(id: string, date: string): Promise<{ logged: boolean }> {
  const { data } = await api.post<ApiSuccess<{ logged: boolean }>>(`/habits/${id}/log`, { date });
  return data.data;
}
