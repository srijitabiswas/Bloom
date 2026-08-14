/**
 * Counts consecutive completed days walking backward from today. If today
 * isn't logged yet, that alone doesn't break the streak — it starts counting
 * from yesterday instead, so a streak doesn't drop to zero just because it's
 * 9am and today hasn't happened yet.
 */
export function calculateStreak(completedDates: Set<string>, todayStr: string): number {
  let streak = 0;
  const cursor = new Date(`${todayStr}T00:00:00.000Z`);

  if (!completedDates.has(todayStr)) {
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  while (true) {
    const cursorStr = cursor.toISOString().slice(0, 10);
    if (!completedDates.has(cursorStr)) break;
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

/**
 * The last 7 calendar days ending today, oldest first (index 6 = today) —
 * the actual data behind a "M T W T F S S" style dot row. Built from the
 * same completed-dates set the controller already has in memory for the
 * current streak, so this costs no extra database query.
 */
export function getLast7Days(completedDates: Set<string>, todayStr: string): boolean[] {
  const days: boolean[] = [];
  const cursor = new Date(`${todayStr}T00:00:00.000Z`);
  cursor.setUTCDate(cursor.getUTCDate() - 6);

  for (let i = 0; i < 7; i++) {
    const cursorStr = cursor.toISOString().slice(0, 10);
    days.push(completedDates.has(cursorStr));
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return days;
}

/**
 * The longest run of consecutive completed days across a habit's entire
 * history — a real "personal best," not an estimate, since the full set of
 * dates is already sitting in memory by the time this gets called.
 */
export function longestStreak(completedDates: Set<string>): number {
  if (completedDates.size === 0) return 0;

  const sortedDates = Array.from(completedDates).sort();
  let longest = 1;
  let currentRun = 1;

  for (let i = 1; i < sortedDates.length; i++) {
    const previousDate = new Date(`${sortedDates[i - 1]}T00:00:00.000Z`);
    const currentDate = new Date(`${sortedDates[i]}T00:00:00.000Z`);
    const dayGap = Math.round((currentDate.getTime() - previousDate.getTime()) / (1000 * 60 * 60 * 24));

    currentRun = dayGap === 1 ? currentRun + 1 : 1;
    longest = Math.max(longest, currentRun);
  }

  return longest;
}
