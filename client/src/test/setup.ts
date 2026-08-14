import '@testing-library/jest-dom/vitest';
import { vi } from 'vitest';

// jsdom doesn't implement a real <canvas> 2D context, and canvas-confetti
// needs one — without this, any test that triggers a task completion would
// fail on a jsdom limitation that has nothing to do with whether the app
// actually works.
vi.mock('canvas-confetti', () => ({ default: vi.fn() }));

// jsdom also doesn't implement matchMedia at all — usePrefersReducedMotion
// (used by every component with a motion animation) calls it on mount, so
// without this every one of those components crashes in tests.
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
});
