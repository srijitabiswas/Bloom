# Architecture

## Stack, and why each piece is there

The brief specified most of this. Where it left a gap (state management wasn't named, "TypeScript" wasn't specified for the backend), a choice is made below and flagged as **[decision]**. Versions are pinned to what's actually current as of this build (checked against the npm registry, not assumed from memory) — see the version note at the bottom of each package.json.

| Layer | Choice | Why |
|---|---|---|
| Frontend framework | React 19 + TypeScript + Vite | As specified. |
| Routing | `react-router` v8 | **[decision]** The `react-router-dom` package is now frozen at v7 as a compatibility shim — the actively developed package for web apps is `react-router` itself (v8). Importing from `react-router-dom` today would mean building on the deprecated path from day one. |
| Styling | Tailwind CSS v4 | As specified, but v4 changed how it's configured — see "Tailwind v4" below. |
| Animation | `motion` (not `framer-motion`) | **[decision]** Framer Motion's package was renamed `motion`; `framer-motion` now just re-exports it. Same API family (`import { motion } from "motion/react"`), current package name. |
| Client state | Zustand | **[decision, addition]** Not named in the brief. Used only for genuinely local UI state: active theme, sidebar open/closed, active modal, timer state. Small API, no boilerplate reducers for things that don't need them. |
| Server state | TanStack Query (React Query) on top of Axios | **[decision, addition]** Every task/habit/mood screen needs loading states, caching, and optimistic updates ("every interaction should feel satisfying" — a checkbox tick shouldn't wait on a network round trip). Hand-rolling that per screen is exactly the kind of duplicated code the brief asks to avoid. Query owns anything that comes from the API; Zustand owns anything that doesn't. |
| Forms | React Hook Form + Zod | As specified. |
| Backend | Node + Express 5 + TypeScript | **[decision]** TypeScript wasn't specified for the backend, but the frontend already shares Zod schemas for validation — keeping both sides typed means those schemas (and the shapes they validate) can be shared instead of re-declared. Express 5 is the current major; see the note below on what that changes. |
| Database | MongoDB + Mongoose | As specified. |
| Auth | JWT (short-lived access token + rotating refresh token), httpOnly cookies, bcrypt | As specified, detailed in `04-api-design.md`. |

### Tailwind v4: no `tailwind.config.ts`

Tailwind v4 moved theme configuration into CSS itself via an `@theme` block, and content scanning is automatic (the old `content: [...]` glob array is gone). So there's no `tailwind.config.ts` in this project — the entire design system (`02-design-system.md`) lives in `client/src/styles/globals.css` as CSS custom properties and an `@theme` block. One file to check instead of two, and the tokens are real CSS variables usable outside Tailwind too (handy for `motion` animations that need to reference a color).

### Express 5 note

Express 5 made `req.query` a getter. `express-mongo-sanitize` — the obvious package for the brief's "MongoDB injection protection" requirement — reassigns `req.query` wholesale, which throws under Express 5 on *every* request, including a plain GET with no query string. This wasn't caught by reading changelogs; it was caught by actually booting the server and curling `/api/health`, which came back 500 with `TypeError: Cannot set property query of #<IncomingMessage> which has only a getter`. `server/src/middleware/sanitize.ts` replaces it: a small middleware that deletes `$`-prefixed and dotted keys from `req.body` and `req.query` in place, rather than reassigning either object. Same protection, no reassignment, no crash.

### TypeScript version note

TypeScript's own latest is 7.x, but `typescript-eslint` — the linter both projects depend on — currently peer-depends on `typescript >=4.8.4 <6.1.0`. Installing TS 7 alongside it doesn't fail quietly; `npm install` refuses outright with an `ERESOLVE` peer-conflict error. Both `package.json` files pin `typescript` to `^5.9.3` — the newest release the *whole* toolchain actually agrees on — rather than the newest release TypeScript itself has shipped. `--legacy-peer-deps` would have made the conflict go away without fixing anything real; forcing through an unsupported peer range is exactly the kind of thing that works on your machine today and breaks in a way that's hard to diagnose later.

### "Derive, don't duplicate"

The productivity garden and statistics dashboard could each be their own collection that gets written to whenever a task completes or a habit gets logged. That was deliberately rejected: two places to keep in sync is two places for them to drift apart (mark a task complete, forget to update garden points, and now the garden is lying to the user about their own progress). Instead, `Task`, `Habit`, `HabitLog`, and `MoodEntry` are the only collections that get written to. Garden stage and every statistic are computed on read via aggregation queries. If that ever becomes a performance problem at scale, it's a caching decision made later with real data — not a consistency bug shipped on day one.

## Folder structure

Two independent projects, not a monorepo — they deploy independently (Vercel root directory `client/`, Render root directory `server/`), and independence means either can be worked on without the other needing to build.

```
client/src/
├── app/                 routing, providers (Query, Zustand, Toaster), layouts
├── features/            one folder per feature area
│   ├── auth/
│   ├── dashboard/
│   ├── tasks/
│   ├── planner/         calendar view + daily timeline view
│   ├── habits/
│   ├── garden/
│   ├── mood/
│   ├── statistics/
│   └── settings/
│       each feature folder: components/, hooks/, api.ts, types.ts
├── components/           shared, feature-agnostic UI (Button, Card, Modal, Input...)
├── hooks/                shared hooks (useDebounce, useMediaQuery...)
├── lib/                  axios instance, query client, constants, utils
├── stores/               zustand stores
├── styles/               globals.css — the entire design system
└── types/                shared TS types (mirrors server response shapes)
```

```
server/src/
├── config/               db.ts, env.ts (validated env vars, fail fast on boot)
├── models/                Mongoose schemas — see 03-database-schema.md
├── controllers/           one per resource
├── routes/                one per resource, mounted in app.ts
├── middleware/            auth, error handler, rate limiter, sanitizer
├── services/              email.ts (Nodemailer), cloudinary.ts
├── validators/            Zod schemas for request bodies
└── utils/
```

Feature-based on the client, resource-based on the server — each mirrors how the two ends actually get extended: a new client feature is a new folder; a new server resource is a new model + controller + route + validator, added in the same shape every time.

## Component hierarchy (client)

```
App
└── Providers (QueryClientProvider, ThemeProvider, Toaster)
    └── Router
        ├── PublicLayout          (landing, login, register, reset)
        │   └── page components
        └── AppLayout              (sidebar + topbar, auth-gated)
            └── Sidebar: Home · Tasks · Planner · Habits · Garden · Mood · Statistics · Settings
            └── page components → feature components → shared UI components
```

Two changes from the brief's nav list, both to keep the sidebar calm rather than corporate:
- **Calendar and Daily Planner are one "Planner" section** with a view toggle, not two sidebar items — they're two views on the same data.
- **Profile lives inside Settings**, reached from an avatar menu in the topbar, rather than its own sidebar slot — this is the same pattern Linear and Notion use, and it's one less item competing for attention in the nav.

## Deployment targets (unchanged from the brief)

- Frontend → Vercel, root directory `client/`
- Backend → Render, root directory `server/`
- Database → MongoDB Atlas
