import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { fetchMoodEntries, upsertMoodRequest } from './api';
import type { MoodValue } from '../../types';

const MOOD_KEY = ['mood'];

export function useMoodEntries() {
  return useQuery({ queryKey: MOOD_KEY, queryFn: fetchMoodEntries });
}

export function useUpsertMood() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ mood, journalText }: { mood: MoodValue; journalText?: string }) => upsertMoodRequest(mood, journalText),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: MOOD_KEY }),
  });
}
