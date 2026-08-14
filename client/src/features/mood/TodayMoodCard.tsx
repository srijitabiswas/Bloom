import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useMoodEntries, useUpsertMood } from './hooks';
import { getMoodMessage } from './moodMessages';
import { getErrorMessage } from '../../lib/errors';
import type { MoodValue } from '../../types';

const MOOD_OPTIONS: { value: MoodValue; emoji: string }[] = [
  { value: 'great', emoji: '🌞' },
  { value: 'good', emoji: '🙂' },
  { value: 'okay', emoji: '😐' },
  { value: 'low', emoji: '🌧️' },
  { value: 'rough', emoji: '⛈️' },
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export function TodayMoodCard() {
  const { data: entries, isLoading } = useMoodEntries();
  const upsertMood = useUpsertMood();
  const [justPicked, setJustPicked] = useState<MoodValue | null>(null);

  const todayEntry = useMemo(() => entries?.find((entry) => entry.date === todayStr()), [entries]);
  const activeMood = justPicked ?? todayEntry?.mood ?? null;

  // No task suggestion here — the task list is right below this card on
  // Home already, so a short reaction line is enough; the full message +
  // suggested task lives on the Mood page for anyone who wants that detail.
  const message = useMemo(() => (activeMood ? getMoodMessage(activeMood) : null), [activeMood]);

  const handlePick = (mood: MoodValue) => {
    setJustPicked(mood);
    upsertMood.mutate({ mood }, { onError: (error) => toast.error(getErrorMessage(error)) });
  };

  return (
    <div className="bg-surface rounded-lg shadow-sm border border-border p-4">
      <p className="text-xs font-semibold text-ink-soft uppercase tracking-wide mb-3">Today's vibe</p>
      {isLoading ? (
        <p className="text-ink-soft text-sm">Loading…</p>
      ) : (
        <>
          <div className="flex gap-1.5">
            {MOOD_OPTIONS.map((option) => (
              <button
                key={option.value}
                onClick={() => handlePick(option.value)}
                aria-pressed={activeMood === option.value}
                aria-label={option.value}
                className={clsx(
                  'flex-1 text-xl py-2 rounded-md border-2 transition-colors',
                  activeMood === option.value ? 'border-primary bg-lavender' : 'border-transparent hover:bg-surface-alt',
                )}
              >
                {option.emoji}
              </button>
            ))}
          </div>
          {message && <p className="text-xs text-ink-soft mt-3 leading-relaxed">{message}</p>}
        </>
      )}
    </div>
  );
}
