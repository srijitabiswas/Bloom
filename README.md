# Bloom

**Plan softly. Achieve confidently.**

A calm, Pinterest-inspired productivity app: tasks, a daily planner, habits, mood check-ins, and a "productivity garden" that grows as you get things done.

This repo is being built in phases as an internship portfolio piece. This document is the map — start here, then read `docs/` for the reasoning behind each decision.

## Scope for this build

The original brief covered a huge feature surface (pomodoro with ambient sounds, brain-dump notes, six switchable themes, achievement badges, an AI assistant...). Shipping all of it thinly would make a weaker portfolio piece than shipping a smaller set of features that actually work end to end. So this build targets:

**In:** landing page, auth (email/password + Google sign-in scaffolded), task CRUD with categories/priority/due dates, search/filter/sort, drag-and-drop, a planner (calendar + daily timeline views), habit tracking with streaks, mood check-ins, the productivity garden, a statistics dashboard, settings (3 themes, profile, data export, account deletion), and the full security list from the brief.

**Deferred (architecture leaves room for these, but they're not in the first build):** pomodoro + ambient sounds, sticky notes / brain dump, task attachments, the remaining 3 themes, an AI assistant, a bigger decoration/unlockables marketplace. Google sign-in is wired end-to-end but stays off until real OAuth credentials are added.

**Added, not in the original list, because they were cheap and the brief asked for "feel rewarded":** account lockout after repeated failed logins, and small milestone badges computed from your stats rather than stored as their own feature.

## Phases (restructured as vertical slices)

The brief's phases separated frontend pages from backend work. Building each feature end-to-end instead — UI and API together — means every phase ships something you can actually click through, not a UI sitting on top of nothing.

1. **Foundations** *(this delivery)* — architecture, design system, database schema, API design, animation plan, project scaffolding.
2. **Landing page + Auth** — the marketing site, and real register/login/JWT/email-verification/password-reset wired to a running API.
3. **Tasks + Planner** — full CRUD, filters, drag-and-drop, calendar and timeline views.
4. **Habits + Mood + Garden** — the emotional core of the product.
5. **Statistics + Settings** — the dashboards and account management screens.
6. **Polish** — animation pass, accessibility audit, performance, responsive QA, deployment.

## Running it locally

```bash
# client
cd client
npm install         # takes a couple of minutes — it's a real dependency tree
npm run dev          # http://localhost:5173

# server
cd server
cp .env.example .env    # optional for now — see below
npm install
npm run dev              # http://localhost:4000
```

Both sides actually boot: the client shows the real landing page and, once you register or log in, a real dashboard with working tasks, habits, mood, and garden pages. The server starts and answers `GET /api/health` even with no `.env` file at all — it'll log a warning that `MONGODB_URI` isn't set and keep running without one, since nothing strictly needs it until you try to register or log in. Add a real Atlas connection string to actually persist data.

```bash
npm test    # in either client/ or server/ — runs the real test suite
```

Everything here was actually run, not just written — see "What actually got tested this round" below.

## Update: no login screen

After actually using the app, the call was made to drop the login/register screen — the app now works like a phone notepad: click "Get started" and you're in, no form. Behind the scenes, an account still gets created and your data still saves to the real database (the JWT/bcrypt/lockout/rotation work described below all still exists and still runs) — the only thing that changed is that there's no login *screen*, and no password to set. The trade-off: this account is tied to the browser you're in. Clear cookies, or open Bloom in a different browser, and it's a fresh start — there's no email/password to sign back in with, on purpose.

The old email/password register/login/forgot-password pages were removed from the app entirely rather than left in as dead, unreachable routes. The backend endpoints they used to call (`/api/auth/register`, `/login`, `/forgot-password`, ...) are still there and still work — they're just not wired to anything in the UI right now. If a "save my data to a real account" upgrade path ever gets built, that's what it would call.

## Update: Home dashboard redesign

Feedback after real use, fairly summarized: the dashboard behaved like "here are your tasks, add one" instead of "here's your day." The fix wasn't a redesign of the visuals (the cream/lavender/garden foundation was already right) — it was giving the page more to say. Added, all using data that already existed (no new backend systems):

- **Today's vibe** — a compact mood check-in right on Home, not buried on its own page.
- **Today's progress** — a real completed/total bar.
- **Today's habits** — a compact strip on Home, not only reachable via the sidebar.
- **A streak badge** next to the greeting (the highest current habit streak).
- **Active tasks sorted by priority** by default — critical/high tasks lead, so "what should I do" is answered by the list itself.
- **A soft completion toast** ("Nice — your garden grew a little") tied to the *existing* garden-points mechanic — deliberately not a second, parallel XP number, and deliberately not a "LEVEL UP!!!" tone.
- **Tiered, contextual greeting copy** based on how full the day is, instead of one static line.

**Deliberately not built this round**, because each needs a genuinely new backend concept and deserves its own explained-then-built pass rather than a rushed bolt-on: XP/Levels as a system separate from garden points, Daily Quests, a Focus/Pomodoro timer, a "Quick Wins" picker, an Upcoming-tasks timeline, Brain Dump, and collectible garden decorations.

## Update: mood now responds back

Picking a mood used to just save a data point. Now it talks back:

- A short, warm line, matched to the mood — several variants per mood, picked at random, so it doesn't read the same sentence every day.
- A suggested task, matched to *energy* rather than urgency: great/good energy points at your highest-priority task; low/rough energy deliberately points at something small and low-stakes instead of the scariest thing on the list.
- Great/Good lean encouraging; Low/Rough lean gentle and permission-giving ("rest counts too") rather than pushing productivity at someone already having a hard day.

The full version (message + suggested task) is on the Mood page; the compact widget on Home gets just the short line, since the task list is already sitting right below it there.

## Update: Habits page redesign

The Habits page was a bare list — name, streak number, a toggle. Given the same treatment as Mood and Home:

- **A real weekly visualization** ("M T W T F S S" dots, today ring-highlighted) per habit, not just a number.
- **An actual longest-streak-ever**, shown as "best N" whenever it beats your current run.
- **A summary line at the top** ("3 of 5 done today") plus your best current streak as a badge.
- **A warmer, more explanatory empty state** for a fresh install, instead of one terse sentence.

The interesting part is on the backend, not the frontend: `GET /api/habits` already fetched a habit's *entire* completion history in memory just to compute the current streak. The weekly dots and longest-streak-ever are both derived from that exact same in-memory data — zero new database queries, just two more pure functions run over data already sitting there. Both got the same unit-testing treatment as the original streak logic (12 passing tests total in `server/src/utils/streak.ts`, covering things like "the longest run isn't necessarily the most recent one" and "a Set's insertion order shouldn't affect the result").

## Current state (updated as work continues)

**Built and tested, backend and frontend both:** Guest-mode entry (no login screen — "Get started" silently creates a real, JWT-backed account and drops you into the app), a Home dashboard that answers "how am I feeling / what should I do / how much have I done / why come back tomorrow" in one glance (mood check-in, progress bar, priority-sorted tasks, streak badge, habits strip, garden preview), Habits (streaks, log toggle, archive), Mood (daily check-in + history), Garden (derived stage/points/achievements). "Tested" means: real builds, real boots with no database connected (confirmed fast, clean failure instead of a hang), real curl-driven auth/validation flows, and — for the frontend — real component tests in jsdom (38 passing) that click actual buttons, check actual DOM order for the priority sort, verify the mood-to-task-suggestion logic against real priority data, and seed actual fixtures rather than letting a missing one quietly hide whether a widget rendered at all.

**Backend only so far:** nothing currently — habits/mood/garden shipped with frontend UI this round.

**Not started:** Statistics dashboard, Settings (themes beyond the CSS already supporting them, profile, data export, account deletion), Planner/Calendar views, Pomodoro, Notes.

**Landing page:** a real one exists (hero, feature cards, working nav to login/register) — not the full original brief (testimonials, animated product preview, interactive demo card) yet.

## What actually got tested this round

Not just written — run:

- `npm install` and a real production build on both `client/` and `server/`.
- The client dev server, actually curled, confirming Tailwind generated real utility classes (`bg-cream`, `font-display`, `rounded-lg`) from the design tokens rather than silently dropping them.
- The server, booted with no `.env` file at all (the exact state of a fresh clone), confirming it degrades gracefully instead of crashing.
- The sanitizer middleware, checked directly against sample input containing `$gt` and dotted keys, confirming it actually strips them — not just that requests don't crash.

That process caught three real bugs before they became your problem instead of mine:
1. TypeScript 7 removed `baseUrl` from tsconfig outright — both configs updated to the new `paths` syntax.
2. `typescript-eslint`'s current release doesn't yet support TypeScript 7 as a peer — both projects pinned to the latest TypeScript the whole toolchain agrees on (`^5.9.3`) instead of the newest TypeScript has shipped.
3. `express-mongo-sanitize` crashes on *every* request under Express 5 (`req.query` became a getter-only property) — replaced with a five-line custom sanitizer in `server/src/middleware/sanitize.ts`.

That process caught three real bugs before they became your problem instead of mine:
1. TypeScript 7 removed `baseUrl` from tsconfig outright — both configs updated to the new `paths` syntax.
2. `typescript-eslint`'s current release doesn't yet support TypeScript 7 as a peer — both projects pinned to the latest TypeScript the whole toolchain agrees on (`^5.9.3`) instead of the newest TypeScript has shipped.
3. `express-mongo-sanitize` crashes on *every* request under Express 5 (`req.query` became a getter-only property) — replaced with a five-line custom sanitizer in `server/src/middleware/sanitize.ts`.

A second round of building Auth, Tasks, Habits, Mood, and Garden — with actual component tests this time, not just builds — caught two more, both in the frontend:

4. **`<input type="email">`'s native browser validation was silently intercepting form submission** before React Hook Form or Zod ever ran, for exactly the invalid-format cases those were supposed to catch. In a real browser this means the visitor would see a generic browser tooltip instead of Bloom's own styled error message. Fixed with `noValidate` on every form.
5. jsdom doesn't implement `window.matchMedia` at all, which crashed every component using the reduced-motion hook in tests — not an app bug, but it meant nothing using that hook could be tested until the test setup polyfilled it.

`client/` and `server/` both have a real test suite now (`npm test` in either) — 15 passing frontend tests (rendering real pages, filling real forms, clicking the real complete-a-task and log-a-habit interactions) and 5 passing backend unit tests (the streak calculation's edge cases). This isn't a token gesture — it's the thing that found bugs 4 and 5 above.

All five bugs are exactly the kind of thing that looks fine in a code review and then breaks the moment someone actually runs the app.

## Project layout

```
Bloom/
├── docs/            architecture, design system, schema, API, animation notes
├── client/          React 19 + TypeScript + Vite, deploys to Vercel
│   └── src/
│       ├── app/                 router, AppLayout (sidebar + topbar)
│       ├── features/
│       │   ├── landing/         real marketing page
│       │   ├── auth/            login/register/forgot/reset — tested
│       │   ├── tasks/           list, create, complete+confetti — tested
│       │   ├── habits/          streaks, today-toggle — tested
│       │   ├── mood/            daily check-in + history
│       │   ├── garden/          derived stage art + achievements — tested
│       │   └── dashboard/
│       ├── components/ui/       Button, Input, Modal, Chip
│       ├── test/                vitest setup + render helper
│       └── styles/globals.css   the entire design system
└── server/          Node + Express + MongoDB, deploys to Render
    └── src/
        ├── server.ts, app.ts     entry point + full middleware stack
        ├── config/db.ts          Mongo connection (boots fine without one)
        ├── middleware/            auth, validate, sanitize, rate limit
        ├── controllers/routes/    auth, tasks, habits, mood, garden
        ├── utils/streak.ts        unit-tested separately from the DB
        └── models/                the five Mongoose schemas
```

## Read next

- `docs/01-architecture.md` — stack choices and why
- `docs/02-design-system.md` — colors, type, spacing, the "sprout meter" motif
- `docs/style-guide.html` — the design system rendered (open in a browser)
- `docs/03-database-schema.md` — data model
- `docs/04-api-design.md` — planned endpoints
- `docs/05-animation-plan.md` — motion language
