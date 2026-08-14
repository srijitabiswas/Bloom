import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TodayProgressCard } from '../TodayProgressCard';

describe('TodayProgressCard', () => {
  it('shows a friendly message instead of 0/0 when there are no tasks yet', () => {
    render(<TodayProgressCard completed={0} total={0} />);
    expect(screen.getByText(/add a task/i)).toBeInTheDocument();
  });

  it('shows the completed and total counts', () => {
    render(<TodayProgressCard completed={3} total={6} />);
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('/ 6 done')).toBeInTheDocument();
  });

  it('sets the bar width proportionally to completion', () => {
    const { container } = render(<TodayProgressCard completed={3} total={6} />);
    const bar = container.querySelector('.bg-sage') as HTMLElement;
    expect(bar.style.width).toBe('50%');
  });
});
