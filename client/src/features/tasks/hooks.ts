import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  fetchTasks,
  createTaskRequest,
  updateTaskRequest,
  deleteTaskRequest,
  toggleCompleteRequest,
  type TaskInput,
} from './api';
import type { Task } from '../../types';

const TASKS_KEY = ['tasks'];

export function useTasks() {
  return useQuery({ queryKey: TASKS_KEY, queryFn: fetchTasks });
}

export function useCreateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: TaskInput) => createTaskRequest(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useUpdateTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: Partial<TaskInput> }) => updateTaskRequest(id, input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useDeleteTask() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteTaskRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: TASKS_KEY }),
  });
}

export function useToggleComplete() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => toggleCompleteRequest(id),
    // Optimistic: flip the task's status in the cache immediately, before
    // the request even resolves — the checkbox and confetti fire on the tap,
    // not on the round trip. Roll back only if the server disagrees.
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: TASKS_KEY });
      const previous = queryClient.getQueryData<Task[]>(TASKS_KEY);
      queryClient.setQueryData<Task[]>(TASKS_KEY, (tasks) =>
        tasks?.map((task) =>
          task._id === id
            ? {
                ...task,
                status: task.status === 'completed' ? 'active' : 'completed',
                completedAt: task.status === 'completed' ? undefined : new Date().toISOString(),
              }
            : task,
        ),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(TASKS_KEY, context.previous);
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: TASKS_KEY });
      // Completing a task moves garden points — the preview card on Home
      // should reflect that shortly after, not just on a full page reload.
      queryClient.invalidateQueries({ queryKey: ['garden'] });
    },
  });
}
