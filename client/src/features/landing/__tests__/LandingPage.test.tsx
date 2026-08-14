import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router';
import LandingPage from '../LandingPage';

vi.mock('../../auth/api', () => ({
  startGuestSessionRequest: vi.fn().mockResolvedValue({ id: 'u1', name: 'Friend' }),
  fetchCurrentUser: vi.fn(),
}));

function renderLanding(existingUser: unknown = null) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  queryClient.setQueryData(['currentUser'], existingUser);
  return render(
    <QueryClientProvider client={queryClient}>
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('LandingPage', () => {
  it('renders the headline and a single Get started call to action — no login/signup in sight', () => {
    renderLanding();

    expect(screen.getByText(/plan softly\./i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /get started/i }).length).toBeGreaterThan(0);
    expect(screen.queryByText(/log in/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/sign up/i)).not.toBeInTheDocument();
  });

  it('clicking Get started starts a guest session with no form involved', async () => {
    const { startGuestSessionRequest } = await import('../../auth/api');
    const user = userEvent.setup();
    renderLanding();

    await user.click(screen.getAllByRole('button', { name: /get started/i })[0]);

    expect(startGuestSessionRequest).toHaveBeenCalledTimes(1);
  });

  it('with an existing session, the page still shows (so there\'s a way back) but the button no longer starts a new one', async () => {
    const { startGuestSessionRequest } = await import('../../auth/api');
    const user = userEvent.setup();
    renderLanding({ id: 'u1', name: 'Friend' });

    expect(screen.getByText(/plan softly\./i)).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /continue to your tasks/i }).length).toBeGreaterThan(0);

    await user.click(screen.getAllByRole('button', { name: /continue to your tasks/i })[0]);
    expect(startGuestSessionRequest).not.toHaveBeenCalled();
  });
});
