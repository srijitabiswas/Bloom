import { api } from '../../lib/axios';
import type { ApiSuccess, Task, TaskPriority } from '../../types';

export interface TaskInput {
  title: string;
  description?: string;
  category?: string;
  priority?: TaskPriority;
  dueDate?: string;
  emoji?: string;
  tags?: string[];
  notes?: string;
}

export async function fetchTasks(): Promise<Task[]> {
  const { data } = await api.get<ApiSuccess<{ tasks: Task[] }>>('/tasks');
  return data.data.tasks;
}

export async function createTaskRequest(input: TaskInput): Promise<Task> {
  const { data } = await api.post<ApiSuccess<{ task: Task }>>('/tasks', input);
  return data.data.task;
}

export async function updateTaskRequest(id: string, input: Partial<TaskInput>): Promise<Task> {
  const { data } = await api.patch<ApiSuccess<{ task: Task }>>(`/tasks/${id}`, input);
  return data.data.task;
}

export async function deleteTaskRequest(id: string): Promise<void> {
  await api.delete(`/tasks/${id}`);
}

export async function toggleCompleteRequest(id: string): Promise<Task> {
  const { data } = await api.post<ApiSuccess<{ task: Task }>>(`/tasks/${id}/complete`);
  return data.data.task;
}
