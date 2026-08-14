import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import clsx from 'clsx';
import { useMoodEntries, useUpsertMood } from './hooks';
import { getMoodMessage, suggestTaskForMood } from './moodMessages';
import { useTasks } from '../tasks/hooks';
import { Button } from '../../components/ui/Button';
import { getErrorMessage } from '../../lib/errors';
import type { MoodValue } from '../../types';

const MOOD_OPTIONS: { value: MoodValue; emoji: string; label: string }[] = [
  { value: 'great', emoji: '🌞', label: 'Great' },
  { value: 'good', emoji: '🙂', label: 'Good' },
  { value: 'okay', emoji: '😐', label: 'Okay' },
  { value: 'low', emoji: '🌧️', label: 'Low' },
  { value: 'rough', emoji: '⛈️', label: 'Rough' },
];

function todayStr(): string {
  return new Date().toISOString().slice(0, 10);
}

export default function MoodPage() {
  const { data: entries, isLoading, isError } = useMoodEntries();
  const { data: tasks } = useTasks();
  const upsertMood = useUpsertMood();
  const [journalText, setJournalText] = useState('');
  const [selected, setSelected] = useState<MoodValue | null>(null);

  const todayEntry = useMemo(() => entries?.find((entry) => entry.date === todayStr()), [entries]);
  const history = useMemo(
    () => (entries ?? []).filter((entry) => entry.date !== todayStr()).slice(-7).reverse(),
    [entries],
  );

  const activeMood = selected ?? todayEntry?.mood ?? null;

  // Recomputed only when the mood selection itself changes — not on every
  // render — so it picks a fresh line each time you check in, but doesn't
  // flicker to a different random line while you're just looking at it.
  const message = useMemo(() => (activeMood ? getMoodMessage(activeMood) : null), [activeMood]);
  const activeTasks = useMemo(() => tasks?.filter((task) => task.status === 'active') ?? [], [tasks]);
  const suggestedTask = useMemo(
    () => (activeMood ? suggestTaskForMood(activeMood, activeTasks) : null),
    [activeMood, activeTasks],
  );

  const handleSave = () => {
    if (!activeMood) return;
    upsertMood.mutate(
      { mood: activeMood, journalText: journalText || undefined },
      {
        onSuccess: () => toast.success('Mood saved'),
        onError: (error) => toast.error(getErrorMessage(error)),
      },
    );
  };

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl text-ink mb-1">Mood</h1>
      <p className="text-ink-soft mb-6">A quick daily check-in — no pressure to write more than you feel like.</p>

      {isError && (
        <p className="text-coral text-sm mb-4">
          Couldn't load mood history. If this is a fresh install, make sure <code>MONGODB_URI</code> is set.
        </p>
      )}

      <div className="bg-surface rounded-lg shadow-sm border border-border p-6 mb-8">
        <p className="text-sm font-semibold text-ink-soft uppercase tracking-wide mb-3">How's today?</p>
        <div className="flex gap-2 mb-4">
          {MOOD_OPTIONS.map((option) => (
            <button
              key={option.value}
              onClick={() => setSelected(option.value)}
              aria-pressed={activeMood === option.value}
              className={clsx(
                'flex-1 flex flex-col items-center gap-1 rounded-md py-3 border-2 transition-colors',
                activeMood === option.value ? 'border-primary bg-lavender' : 'border-border bg-surface',
              )}
            >
              <span className="text-2xl">{option.emoji}</span>
              <span className="text-xs font-medium text-ink-soft">{option.label}</span>
            </button>
          ))}
        </div>

        {message && (
          <div className="rounded-md bg-surface-alt px-4 py-3 mb-4">
            <p className="text-sm text-ink">{message}</p>
            {suggestedTask && (
              <p className="text-sm text-ink-soft mt-1.5">
                Maybe start with: <span className="font-medium text-ink">{suggestedTask.title}</span>
              </p>
            )}
          </div>
        )}

        <textarea
          value={journalText}
          onChange={(event) => setJournalText(event.target.value)}
          placeholder="Anything you want to jot down? (optional)"
          rows={3}
          className="w-full rounded-sm border border-border bg-surface px-3.5 py-2.5 text-sm text-ink placeholder:text-ink-soft focus-visible:outline-none mb-4 resize-none"
        />
        <Button onClick={handleSave} disabled={!activeMood || upsertMood.isPending}>
          {upsertMood.isPending ? 'Saving…' : todayEntry ? 'Update today' : 'Save'}
        </Button>
      </div>

      {!isLoading && history.length > 0 && (
        <>
          <h2 className="text-sm font-semibold text-ink-soft uppercase tracking-wide mb-3">Recent</h2>
          <div className="space-y-2">
            {history.map((entry) => {
              const option = MOOD_OPTIONS.find((o) => o.value === entry.mood);
              return (
                <div key={entry._id} className="flex items-center gap-3 rounded-md bg-surface p-3 border border-border">
                  <span className="text-lg">{option?.emoji}</span>
                  <span className="text-sm text-ink-soft font-mono">{entry.date}</span>
                  {entry.journalText && <span className="text-sm text-ink truncate">{entry.journalText}</span>}
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
