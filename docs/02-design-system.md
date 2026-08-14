# Design system

Rendered version: `docs/style-guide.html` (open it in a browser — every token below is visible, not just described).

## The one rule everything else follows

The brief asks for glassmorphism *and* pastel gradients *and* illustrations *and* sparkles *and* confetti *and* floating clouds, applied everywhere at once. Used all together, at full intensity, on every screen, that's not premium — it's noisy. So each effect gets exactly one job:

- **Glassmorphism** — only the nav-on-scroll and modal overlays. Nowhere else.
- **Gradients** — one soft, slow-moving background wash on the landing page only. Never on cards, buttons, or in-app surfaces.
- **Illustration** — the hero and empty states. Not decorating every card.
- **Sparkles / confetti** — genuine celebration moments only (task complete, streak milestone, garden leveling up). If it fires on every click it stops meaning anything.

One bold, memorable thing carries the "delight" the brief wants; everything around it stays quiet.

## The signature element: the sprout meter

The brief's own core metaphor — completing tasks grows a garden — is the design signature too, not just a feature. Instead of a generic circular progress ring or percentage bar, progress is shown as **a small stem that grows and buds as it fills**. It replaces the generic ring in three places: the dashboard's daily-progress indicator, the task-complete micro-interaction, and habit streaks. One motif, three jobs, instead of three different generic widgets.

## Color

Named per the brief's palette, then given real values. Two colors (amber, coral) are functional additions — priority and error states need a clear low → critical read that pure pastels can't carry alone, so they're named separately and used sparingly.

| Token | Hex | Role |
|---|---|---|
| `--color-cream` | `#FAF5EE` | Page background |
| `--color-surface` | `#FFFDF9` | Card / surface background |
| `--color-surface-alt` | `#EFE1CC` (warm beige) | Secondary surface, subtle section breaks |
| `--color-ink` | `#3A3532` | Primary text — warm near-black, never pure black |
| `--color-ink-soft` | `#6B6255` | Secondary text |
| `--color-border` | `#E8DFD1` | Hairline borders |
| `--color-primary` | `#7C6A9C` (muted purple) | Brand, primary buttons, links, focus rings |
| `--color-primary-hover` | `#655280` | Primary hover/active |
| `--color-lavender` | `#E4D9F5` | Light tint of primary — badges, selected states |
| `--color-pink` | `#F0B8C6` (pastel pink) | Celebration accent — streaks, hearts, confetti |
| `--color-sage` | `#93AC85` | Growth / success / completed states |
| `--color-brown` | `#8A6E52` (soft brown) | Grounding accent — plant stems, earthy icon tones, used sparingly |
| `--color-amber` | `#E3B873` | *Functional addition* — high priority |
| `--color-coral` | `#E0897B` | *Functional addition* — critical priority, destructive actions, errors |

Deliberately **not** terracotta-and-cream — that specific pairing is one of the three looks that AI-generated design defaults to right now, so the accent story here is carried by the lavender/pink/sage trio instead, and brown stays muted and grayish rather than warm-orange.

### Dark mode

Settings lists six themes; three ship now (Cream/light default, Lavender, Dark), the other three (Pink, Sage, plain Light) are the same token structure with different values, so adding them later is a values change, not an architecture change.

| Token | Hex |
|---|---|
| `--color-cream` (bg) | `#201C24` |
| `--color-surface` | `#2A2530` |
| `--color-ink` | `#F3EFE9` |
| `--color-ink-soft` | `#B8AFC2` |
| `--color-border` | `#3A3441` |
| `--color-primary` | `#A996C4` (lightened for contrast) |

All theme values live in `client/src/styles/globals.css` under `[data-theme="..."]` selectors — switching themes is one attribute change, not a re-render of hardcoded colors.

## Typography

Three roles, chosen to avoid the two most-cloned pairings (Inter+Poppins for "clean SaaS", or a high-contrast editorial serif for "premium"):

- **Display — Fraunces**, set to its *soft* optical axis (a real variable-font setting — rounder terminals, low stroke contrast). Headlines and the wordmark only. This is the one place personality shows; it stops being special if it's used for body copy too.
- **Body / UI — Plus Jakarta Sans.** Every interface label, button, task, and paragraph. Chosen over Inter specifically for being slightly less ubiquitous while staying just as legible.
- **Utility / numeric — JetBrains Mono.** Streak counts, timer digits, stat figures, dates. A small monospace moment gives numbers a bit of precision against the otherwise soft, rounded interface — an Arc/Linear habit, not a cozy-app one, which is exactly the contrast that makes Bloom read as premium rather than purely cute.

| Style | Font | Size / line-height | Weight |
|---|---|---|---|
| Display XL | Fraunces (soft) | 56px / 1.05 | 500 |
| Display L | Fraunces (soft) | 40px / 1.1 | 500 |
| Heading L | Plus Jakarta Sans | 28px / 1.25 | 600 |
| Heading M | Plus Jakarta Sans | 22px / 1.3 | 600 |
| Body L | Plus Jakarta Sans | 17px / 1.6 | 400 |
| Body M | Plus Jakarta Sans | 15px / 1.6 | 400 |
| Caption | Plus Jakarta Sans | 13px / 1.4 | 500 |
| Numeric | JetBrains Mono | varies | 500, tabular |

## Spacing, radius, shadow

- **Spacing** — 4px base unit: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96.
- **Radius** — `sm` 10px (inputs, chips), `md` 16px (buttons), `lg` 24px (cards — this is the primary "rounded corners" the brief asks for), `xl` 32px (modals, hero panels), `full` 999px (pills, avatars).
- **Shadow** — warm-tinted, never pure black, so cards read as soft rather than corporate:
  - `--shadow-sm: 0 2px 8px rgba(122, 98, 71, 0.06)`
  - `--shadow-md: 0 8px 24px rgba(122, 98, 71, 0.10)`
  - `--shadow-lg: 0 16px 40px rgba(122, 98, 71, 0.14)`

## Glassmorphism recipe

The only two places this appears:

```css
background: rgba(255, 253, 249, 0.7);
backdrop-filter: blur(16px) saturate(160%);
border: 1px solid rgba(255, 255, 255, 0.4);
box-shadow: var(--shadow-md);
```

## Accessibility floor

Every color pair above meets WCAG AA for text (ink-on-cream and ink-on-surface both exceed 4.5:1). All motion in `05-animation-plan.md` respects `prefers-reduced-motion`. Focus states use a visible 2px `--color-primary` ring, never removed, never relying on color alone (priority also gets a text label, not just a color chip).
