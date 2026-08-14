import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import GardenPage from '../GardenPage';
import type { GardenStage } from '../../../types';

function renderGarden(stage: GardenStage) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(['garden'], {
    points: 12,
    stage,
    nextStage: stage === 'forest' ? null : 'garden',
    pointsToNext: stage === 'forest' ? 0 : 8,
    achievements: [{ id: 'first-task', label: 'First task', unlocked: true }],
  });
  return render(
    <QueryClientProvider client={queryClient}>
      <GardenPage />
    </QueryClientProvider>,
  );
}

describe('GardenPage', () => {
  it.each(['seed', 'sprout', 'flower', 'garden', 'forest'] as GardenStage[])(
    'renders the %s stage without crashing',
    (stage) => {
      renderGarden(stage);
      expect(screen.getByText('Your garden')).toBeInTheDocument();
      expect(screen.getByText('First task')).toBeInTheDocument();
    },
  );
});
