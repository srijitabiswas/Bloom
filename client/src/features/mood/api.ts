import { api } from '../../lib/axios';
import type { ApiSuccess, MoodEntry, MoodValue } from '../../types';

export async function fetchMoodEntries(): Promise<MoodEntry[]> {
  const { data } = await api.get<ApiSuccess<{ entries: MoodEntry[] }>>('/mood');
  return data.data.entries;
}

export async function upsertMoodRequest(mood: MoodValue, journalText?: string): Promise<MoodEntry> {
  const { data } = await api.post<ApiSuccess<{ entry: MoodEntry }>>('/mood', { mood, journalText });
  return data.data.entry;
}
