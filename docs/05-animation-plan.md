# Animation plan

Planning document — implemented starting Phase 2, when the landing page and its interactive demo card are the first things that actually need motion. All of it uses the `motion` package (`import { motion, AnimatePresence } from "motion/react"`), and all of it checks `prefers-reduced-motion` through one shared hook rather than sprinkling media-query checks through every component.

Per the design system's restraint principle: motion gets used where it *confirms an action or explains a change*, not as ambient decoration. A card doesn't need to wiggle on page load just because motion is available.

## Shared variants (`client/src/lib/motion.ts`, built in Phase 2)

- **`pageTransition`** — fade + 8px upward slide, 200ms. Applied at the route level so navigating between pages feels continuous instead of a hard cut.
- **`staggerContainer` / `staggerItem`** — list entrances (task list, habit list) — each item offset by ~40ms so a list of 6 tasks arrives as a ripple, not a flash.
- **`cardHover`** — scale 1.0 → 1.015 + shadow sm → md, spring transition. Applied to task cards and feature cards.
- **`modalOverlay` / `modalContent`** — backdrop fade + content scale-from-0.96, used for every modal so they all feel like one system.

## Signature interactions

- **Task complete** — checkbox fills with `--color-sage` (draws an SVG checkmark path rather than swapping an icon), the task row's left border briefly flashes sage, and `canvas-confetti` fires a small, short burst (12–16 particles, not a full-screen blast) restricted to the palette's own colors so a celebration still looks like *Bloom* celebrating, not a generic confetti library. The sprout meter (wherever it's visible on screen) advances one visual step in the same tick.
- **Habit streak milestone** (7 / 30 / 100 days) — same confetti treatment, plus the streak badge briefly scales up and back down.
- **Garden stage-up** — the sprout meter's stage illustration cross-fades to the next stage (seed → sprout → bud → bloom → ...) rather than swapping instantly; this is the one moment that's allowed to be a little more expressive than everything else on the page, because it's the brief's actual "reward" moment.
- **Landing page interactive demo card** — the one Framer/Motion-heavy moment on the marketing site: checking the demo task animates the checkbox, nudges a small demo progress indicator, and grows a tiny demo sprout — a preview of the real interaction, not a separate animation built just for marketing.

## Everywhere else, quieter

- **Page load** — content fades in once, no staggered reveal of every single element (the skill guidance this system follows is explicit that scattered ambient motion reads as generated, not designed).
- **Skeleton loading** — CSS pulse animation (not Motion — no need for JS-driven easing on something this simple), matching the shape of the content it's replacing.
- **Toasts** — `react-hot-toast`'s own transitions, themed to the palette rather than replaced.

## Accessibility

A single `usePrefersReducedMotion` hook wraps `window.matchMedia('(prefers-reduced-motion: reduce)')`. When it's true: page transitions and hover lifts are skipped (instant state changes instead), confetti and the sprout cross-fade are replaced with a plain instant state change plus the existing sage-flash/badge-scale (which are brief enough to leave on), and stagger delays collapse to 0.
