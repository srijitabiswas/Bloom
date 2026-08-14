import clsx from 'clsx';

function getLast7Dates(): Date[] {
  const dates: Date[] = [];
  const cursor = new Date();
  cursor.setDate(cursor.getDate() - 6);
  for (let i = 0; i < 7; i++) {
    dates.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

interface WeekDotsProps {
  /** 7 booleans, oldest first — index 6 is today. */
  days: boolean[];
}

export function WeekDots({ days }: WeekDotsProps) {
  const dates = getLast7Dates();

  return (
    <div className="flex gap-2">
      {days.map((done, index) => {
        const isToday = index === 6;
        const letter = dates[index].toLocaleDateString('en-US', { weekday: 'narrow' });
        return (
          <div key={index} className="flex flex-col items-center gap-1">
            <span className="text-[10px] text-ink-soft leading-none">{letter}</span>
            <span
              aria-label={`${dates[index].toLocaleDateString('en-US', { weekday: 'long' })}: ${done ? 'done' : 'not done'}`}
              className={clsx(
                'w-2.5 h-2.5 rounded-full',
                done ? 'bg-sage' : 'bg-surface-alt',
                isToday && 'ring-2 ring-primary ring-offset-1 ring-offset-surface',
              )}
            />
          </div>
        );
      })}
    </div>
  );
}
