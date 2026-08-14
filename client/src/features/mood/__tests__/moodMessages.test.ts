import { describe, expect, it } from 'vitest';
import { getMoodMessage, suggestTaskForMood } from '../moodMessages';
import type { MoodValue } from '../../../types';

const ALL_MOODS: MoodValue[] = ['great', 'good', 'okay', 'low', 'rough'];

describe('getMoodMessage', () => {
  it.each(ALL_MOODS)('always returns a non-empty string for "%s"', (mood) => {
    const message = getMoodMessage(mood);
    expect(typeof message).toBe('string');
    expect(message.length).toBeGreaterThan(0);
  });

  it('actually varies across calls instead of always returning the same line', () => {
    const seen = new Set(Array.from({ length: 40 }, () => getMoodMessage('great')));
    expect(seen.size).toBeGreaterThan(1);
  });
});

describe('suggestTaskForMood', () => {
  const tasks = [
    { priority: 'low', title: 'Low task' },
    { priority: 'critical', title: 'Critical task' },
    { priority: 'medium', title: 'Medium task' },
    { priority: 'high', title: 'High task' },
  ];

  it('returns null when there are no active tasks', () => {
    expect(suggestTaskForMood('great', [])).toBeNull();
  });

  it.each(['great', 'good'] as MoodValue[])('suggests the highest-priority task for "%s" energy', (mood) => {
    const suggestion = suggestTaskForMood(mood, tasks);
    expect(suggestion?.title).toBe('Critical task');
  });

  it.each(['low', 'rough'] as MoodValue[])('suggests the lowest-priority task for "%s" energy', (mood) => {
    const suggestion = suggestTaskForMood(mood, tasks);
    expect(suggestion?.title).toBe('Low task');
  });

  it('suggests some real task for "okay" energy, without a strong bias either way', () => {
    const suggestion = suggestTaskForMood('okay', tasks);
    expect(tasks.map((t) => t.title)).toContain(suggestion?.title);
  });
});
