import { describe, expect, it } from 'vitest';
import { calculateStreak, getLast7Days, longestStreak } from '../streak.js';

function daysAgo(n: number, from: Date): string {
  const d = new Date(from);
  d.setUTCDate(d.getUTCDate() - n);
  return d.toISOString().slice(0, 10);
}

describe('calculateStreak', () => {
  const today = new Date('2026-08-09T12:00:00.000Z');
  const todayStr = today.toISOString().slice(0, 10);

  it('is 0 when nothing has ever been logged', () => {
    expect(calculateStreak(new Set(), todayStr)).toBe(0);
  });

  it('counts today plus consecutive prior days', () => {
    const dates = new Set([daysAgo(0, today), daysAgo(1, today), daysAgo(2, today)]);
    expect(calculateStreak(dates, todayStr)).toBe(3);
  });

  it('does not break the streak just because today is not logged yet', () => {
    const dates = new Set([daysAgo(1, today), daysAgo(2, today), daysAgo(3, today)]);
    expect(calculateStreak(dates, todayStr)).toBe(3);
  });

  it('stops at the first gap', () => {
    const dates = new Set([daysAgo(0, today), daysAgo(1, today), daysAgo(3, today)]);
    expect(calculateStreak(dates, todayStr)).toBe(2);
  });

  it('is 0 if the most recent log was two or more days ago', () => {
    const dates = new Set([daysAgo(2, today), daysAgo(3, today)]);
    expect(calculateStreak(dates, todayStr)).toBe(0);
  });
});

describe('getLast7Days', () => {
  const today = new Date('2026-08-09T12:00:00.000Z');
  const todayStr = today.toISOString().slice(0, 10);

  it('returns exactly 7 entries, oldest first, with today last', () => {
    const dates = new Set([todayStr]);
    const result = getLast7Days(dates, todayStr);
    expect(result).toHaveLength(7);
    expect(result[6]).toBe(true); // today
    expect(result[0]).toBe(false); // 6 days ago, not logged
  });

  it('marks each day correctly against a mixed pattern', () => {
    // Logged 6 days ago and 2 days ago only.
    const dates = new Set([daysAgo(6, today), daysAgo(2, today)]);
    const result = getLast7Days(dates, todayStr);
    expect(result).toEqual([true, false, false, false, true, false, false]);
  });

  it('is all false when nothing has ever been logged', () => {
    expect(getLast7Days(new Set(), todayStr)).toEqual([false, false, false, false, false, false, false]);
  });
});

describe('longestStreak', () => {
  const today = new Date('2026-08-09T12:00:00.000Z');

  it('is 0 for no history', () => {
    expect(longestStreak(new Set())).toBe(0);
  });

  it('is 1 for a single logged day', () => {
    expect(longestStreak(new Set([daysAgo(0, today)]))).toBe(1);
  });

  it('finds the longest run even when it is not the most recent one', () => {
    // A 4-day run two weeks ago, then a gap, then a 2-day run recently.
    const dates = new Set([
      daysAgo(20, today),
      daysAgo(19, today),
      daysAgo(18, today),
      daysAgo(17, today),
      daysAgo(1, today),
      daysAgo(0, today),
    ]);
    expect(longestStreak(dates)).toBe(4);
  });

  it('is unaffected by the order dates were added to the set', () => {
    const dates = new Set([daysAgo(0, today), daysAgo(5, today), daysAgo(1, today), daysAgo(2, today)]);
    expect(longestStreak(dates)).toBe(3); // days 0,1,2 form a run; day 5 is isolated
  });
});
