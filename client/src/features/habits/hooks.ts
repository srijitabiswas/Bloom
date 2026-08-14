import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchHabits, createHabitRequest, deleteHabitRequest, logHabitRequest, type HabitInput } from './api';
import type { Habit } from '../../types';

const HABITS_KEY = ['habits'];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function useHabits() {
  return useQuery({ queryKey: HABITS_KEY, queryFn: fetchHabits });
}

export function useCreateHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (input: HabitInput) => createHabitRequest(input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HABITS_KEY }),
  });
}

export function useDeleteHabit() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => deleteHabitRequest(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: HABITS_KEY }),
  });
}

export function useToggleHabitToday() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => logHabitRequest(id, todayStr()),
    onMutate: async (id: string) => {
      await queryClient.cancelQueries({ queryKey: HABITS_KEY });
      const previous = queryClient.getQueryData<Habit[]>(HABITS_KEY);
      queryClient.setQueryData<Habit[]>(HABITS_KEY, (habits) =>
        habits?.map((habit) =>
          habit._id === id
            ? {
                ...habit,
                completedToday: !habit.completedToday,
                streak: habit.completedToday ? Math.max(0, habit.streak - 1) : habit.streak + 1,
              }
            : habit,
        ),
      );
      return { previous };
    },
    onError: (_error, _id, context) => {
      if (context?.previous) queryClient.setQueryData(HABITS_KEY, context.previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: HABITS_KEY }),
  });
}
