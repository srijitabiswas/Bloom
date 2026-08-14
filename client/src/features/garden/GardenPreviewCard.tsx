import { Link } from 'react-router';
import { useGarden } from './api';
import { GardenStageArt, STAGE_LABELS } from './GardenStageArt';

export function GardenPreviewCard() {
  const { data: garden, isLoading, isError } = useGarden();

  return (
    <div className="bg-surface rounded-lg shadow-sm border border-border p-5 text-center">
      <p className="text-xs font-semibold text-ink-soft uppercase tracking-wide mb-3">Your garden</p>

      {isLoading && <p className="text-ink-soft text-sm py-8">Loading…</p>}

      {isError && (
        <p className="text-ink-soft text-sm py-4">
          Complete tasks and log habits — a little garden grows here as you go. It'll show up once your account is
          connected to a database.
        </p>
      )}

      {garden && (
        <>
          <div className="flex justify-center overflow-hidden">
            <GardenStageArt stage={garden.stage} />
          </div>
          <p className="font-display text-lg text-ink -mt-1">{STAGE_LABELS[garden.stage]} stage</p>
          <p className="text-xs text-ink-soft mt-2 mb-4 leading-relaxed">
            Every task you finish and habit you log helps this grow.{' '}
            {garden.nextStage
              ? `${garden.pointsToNext} more to reach ${STAGE_LABELS[garden.nextStage]}.`
              : "You've reached the top stage!"}
          </p>
          <Link to="/app/garden" className="text-sm font-semibold text-primary hover:underline">
            View your garden →
          </Link>
        </>
      )}
    </div>
  );
}
