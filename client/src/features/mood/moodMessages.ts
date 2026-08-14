import type { MoodValue } from '../../types';

/**
 * Several lines per mood, picked at random, so checking in doesn't read the
 * same sentence every day. Tone deliberately shifts with the mood: great/good
 * lean encouraging, low/rough lean gentle and permission-giving rather than
 * pushing productivity at someone who's already having a hard day.
 */
const MOOD_MESSAGES: Record<MoodValue, string[]> = {
  great: [
    "You're glowing today — good days like this are made for something a little ambitious.",
    'This is a great day to start something new.',
    'Riding a high like this? Good time to tackle what matters most.',
    "Great energy — use it while it's here.",
  ],
  good: [
    'Nice and steady — exactly the kind of day things actually get done.',
    "You've got a good rhythm today. Keep it going.",
    'Solid day. One thing at a time, at your own pace.',
    'Good days add up. This one counts too.',
  ],
  okay: [
    "A quiet kind of day — nothing wrong with that. Pick one small thing.",
    'Okay is a perfectly fine place to be. Ease into it.',
    'Not every day needs to be a big one.',
    'A steady, unremarkable day is still a day you showed up.',
  ],
  low: [
    'Low energy days happen. Be a little gentle with yourself today.',
    "Maybe just one small thing today — that's enough.",
    "You don't have to do everything. Just the next small thing.",
    'Low today, different tomorrow. No need to force it.',
  ],
  rough: [
    "Rough days don't need to be productive days too. Rest counts.",
    "It's okay to take today slow.",
    'No pressure today — just take care of yourself.',
    "Tomorrow's a fresh start. Today, be kind to yourself.",
  ],
};

export function getMoodMessage(mood: MoodValue): string {
  const pool = MOOD_MESSAGES[mood];
  return pool[Math.floor(Math.random() * pool.length)];
}

const PRIORITY_RANK: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

/**
 * Points at one specific task, matched to energy rather than urgency alone —
 * great/good energy gets pointed at what matters most; low/rough energy gets
 * pointed at something small and low-stakes instead of the scariest thing on
 * the list.
 */
export function suggestTaskForMood<T extends { priority: string }>(mood: MoodValue, activeTasks: T[]): T | null {
  if (activeTasks.length === 0) return null;

  const sorted = [...activeTasks].sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority]);

  if (mood === 'great' || mood === 'good') return sorted[0];
  if (mood === 'low' || mood === 'rough') return sorted[sorted.length - 1];
  return activeTasks[Math.floor(Math.random() * activeTasks.length)];
}
