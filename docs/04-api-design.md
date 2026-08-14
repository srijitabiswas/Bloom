# API design

**Update:** Auth, Tasks, Habits, Mood, and Garden below are implemented and running (see the README's testing log for how they were verified). Statistics and Settings are still the planning-only version described here — Phase 2 (auth) and this round (tasks/habits/mood/garden) are done; those two are next.

## Auth strategy

- **Access token** — short-lived JWT (15 min), sent as an httpOnly, `SameSite=Strict`, `Secure` cookie. Never touched by client JS, so it's not a target for an XSS-stolen-token attack.
- **Refresh token** — longer-lived (30 days), also httpOnly, stored hashed in `User.refreshTokens` so it can be revoked (logout, "log out everywhere", or if it's ever reused after rotation — a sign of theft). Rotated on every use.
- **CSRF** — cookies are `SameSite=Strict`, which covers the common case; state-changing routes additionally check a custom header (`X-Requested-With`) that a cross-site form post can't set, as defense in depth.
- **Rate limiting** — tight limits on `/auth/login`, `/auth/register`, `/auth/forgot-password` (the brute-force and enumeration targets); looser general limits everywhere else.
- **Every route below except the auth ones requires a valid access token**, verified by middleware that also confirms the resource being touched belongs to the requesting user — not just that *a* valid user is logged in.

| Method | Path | Auth | Notes |
|---|---|---|---|
| POST | `/api/auth/guest` | — | **what the app actually uses now** — creates an account with a generated placeholder email, returns a normal session. No form. |
| POST | `/api/auth/register` | — | rate-limited, sends verification email. *Built and working, not currently called by the UI — see the README's "no login screen" note.* |
| POST | `/api/auth/login` | — | rate-limited, increments `failedLoginAttempts` on failure |
| POST | `/api/auth/logout` | ✓ | revokes the current refresh token |
| POST | `/api/auth/refresh` | refresh cookie | rotates the refresh token |
| GET | `/api/auth/google` | — | redirects to Google; **off until OAuth credentials are set** |
| GET | `/api/auth/google/callback` | — | |
| POST | `/api/auth/verify-email/:token` | — | |
| POST | `/api/auth/resend-verification` | ✓ | |
| POST | `/api/auth/forgot-password` | — | rate-limited, always returns 200 (no email enumeration) |
| POST | `/api/auth/reset-password/:token` | — | |
| GET | `/api/auth/me` | ✓ | |

| Method | Path | Notes |
|---|---|---|
| GET | `/api/tasks` | query: `status, category, priority, from, to, search, sort` |
| POST | `/api/tasks` | |
| GET | `/api/tasks/:id` | |
| PATCH | `/api/tasks/:id` | |
| DELETE | `/api/tasks/:id` | |
| POST | `/api/tasks/:id/complete` | also increments `gardenPoints` |
| POST | `/api/tasks/:id/duplicate` | |
| PATCH | `/api/tasks/reorder` | bulk order update for drag-and-drop |
| PATCH | `/api/tasks/bulk` | bulk complete / delete / archive |

| Method | Path | Notes |
|---|---|---|
| GET | `/api/habits` | each habit enriched with `streak`, `longestStreak`, `completedToday`, and `last7Days` (7 booleans, oldest first) — all derived from the same in-memory log data used for `streak`, zero extra queries |
| POST | `/api/habits` | |
| PATCH | `/api/habits/:id` | |
| DELETE | `/api/habits/:id` | |
| POST | `/api/habits/:id/log` | body: `{ date }` — upsert, toggles done for that day |
| GET | `/api/habits/:id/logs` | query: `from, to` |

| Method | Path | Notes |
|---|---|---|
| GET | `/api/mood` | query: `from, to` |
| POST | `/api/mood` | upsert for today |
| PATCH | `/api/mood/:id` | |

| Method | Path | Notes |
|---|---|---|
| GET | `/api/garden` | stage, points, progress to next stage, unlocked milestone badges |
| GET | `/api/stats/overview` | completion rate, best day, avg. completion time, habit consistency, mood trend |

| Method | Path | Notes |
|---|---|---|
| PATCH | `/api/user/settings` | theme, notification preferences |
| POST | `/api/user/avatar` | uploads to Cloudinary |
| GET | `/api/user/export` | full data export as JSON |
| DELETE | `/api/user/account` | requires password re-entry |

## Response shape

Every response — success or error — follows the same envelope, so the frontend has exactly one place that unwraps API responses:

```ts
// success
{ success: true, data: T }

// error — never a raw stack trace or driver error message
{ success: false, error: { message: string, code: string } }
```

Centralized error-handling middleware is the only place that writes the error branch. A Mongoose `ValidationError` or duplicate-key error gets caught there and translated into a clean `code` (`VALIDATION_ERROR`, `DUPLICATE_EMAIL`, ...) before it ever reaches a response — no `err.stack` or Mongo error text leaks to the client.

## Middleware stack (applied in `app.ts`, in order)

`helmet` → `cors` (origin locked to the client URL) → `express.json({ limit })` → `cookie-parser` → `compression` → `sanitizeInput` (custom — see `01-architecture.md` for why this isn't the `express-mongo-sanitize` package) → `morgan` (request logging) → rate limiter (route-specific) → auth middleware (route-specific) → route handler → centralized error handler (last).
