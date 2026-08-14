# Database schema

Five collections. No `GardenState` or `Achievements` collection — see "derive, don't duplicate" in `01-architecture.md`. The actual Mongoose definitions live in `server/src/models/*.ts`; this doc explains the relationships and indexing choices behind them so the two don't drift out of sync.

## Entity overview

```
User ──1:N── Task
     ──1:N── Habit ──1:N── HabitLog
     ──1:N── MoodEntry
```

Every document below `User` carries a `user` reference and is scoped to it — there's no cross-user read path anywhere in the API, which is the first line of defense for authorization (`04-api-design.md` covers the middleware that enforces it).

### User

Holds auth state and the two numbers the garden/statistics layer is computed from indirectly (`gardenPoints` is the one piece of derived state that *is* stored — see the note below on why this one is the exception).

Fields worth calling out:
- `passwordHash`, token hashes, and refresh tokens are all `select: false` — a normal `find()` never returns them; they have to be asked for explicitly. One less way to accidentally leak a hash in an API response.
- `refreshTokens` is an array of `{ tokenHash, userAgent, createdAt, expiresAt }`, not a single field — this is what makes "log out of all devices" possible later without a schema change.
- `failedLoginAttempts` + `lockUntil` implement the brief's (optional) account-lockout requirement — cheap to include now, and a real gap if skipped, given how much the brief emphasizes security.

**Why `gardenPoints` is stored, when the rest is derived:** it's a running total ("+1 whenever a task completes or a habit log is created"), not a snapshot that can be recomputed from current state — recomputing it would mean summing the full historical task/habit collection on every dashboard load. Garden *stage* and *statistics* are still fully derived from it plus live aggregates; only the point tally itself is persisted, as a single integer, incremented in the same write that completes a task.

### Task

- `category` is a free string with a client-side suggested list (Personal / Study / Work / Health / Shopping / custom), not an enum — new categories shouldn't need a schema migration.
- `subtasks` is an embedded array, not its own collection — subtasks are never queried independently of their parent task, so embedding avoids a join for the one thing this data is used for.
- Compound index `{ user: 1, status: 1, dueDate: 1 }` — this is the exact shape of the "today / upcoming / overdue" filter queries the Task Management screen runs constantly.
- A text index on `{ title, notes }` backs the global search feature.

### Habit + HabitLog

Split into two collections on purpose: `Habit` is the definition (name, target frequency), `HabitLog` is one document per day the habit was marked done. A unique compound index on `{ habit: 1, date: 1 }` makes "mark today done" an upsert and makes double-logging the same day structurally impossible rather than something application code has to prevent. Streaks are computed by walking consecutive `HabitLog` dates backward from today — no separate streak counter to keep in sync.

### MoodEntry

One entry per user per day, enforced the same way as habit logs (`{ user: 1, date: 1 }` unique index). `date` is stored as a `'YYYY-MM-DD'` string rather than a `Date` deliberately — mood is a once-a-day check-in, and string dates sidestep timezone-boundary bugs that come from asking "which calendar day does this UTC timestamp fall on for this user."

## Where statistics come from

Everything on the Statistics screen is an aggregation over the five collections above, computed at request time:
- Completion rate, most productive day, average completion time → `Task` aggregation grouped by `completedAt`.
- Habit consistency → `HabitLog` count over a date range, per habit.
- Mood trend → `MoodEntry` over a date range.
- Garden stage → a pure function of `user.gardenPoints` against a fixed milestone table (Seed → Sprout → Flower → Garden → Forest), plus a small fixed rule set (first task, 7-day streak, 30 tasks...) evaluated against the same aggregates to produce milestone badges. The rules live in code, not the database, so "add a new milestone" is a one-line change, not a migration.
