export function TodayProgressCard({ completed, total }: { completed: number; total: number }) {
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  return (
    <div className="bg-surface rounded-lg shadow-sm border border-border p-4">
      <p className="text-xs font-semibold text-ink-soft uppercase tracking-wide mb-3">Your progress</p>
      {total === 0 ? (
        <p className="text-ink-soft text-sm py-2">Add a task and this fills in.</p>
      ) : (
        <>
          <div className="flex items-baseline gap-1.5 mb-2">
            <span className="font-mono text-2xl font-semibold text-ink">{completed}</span>
            <span className="text-ink-soft text-sm">/ {total} done</span>
          </div>
          <div className="h-2 rounded-full bg-surface-alt overflow-hidden">
            <div
              className="h-full rounded-full bg-sage transition-all duration-500"
              style={{ width: `${percent}%` }}
            />
          </div>
        </>
      )}
    </div>
  );
}
