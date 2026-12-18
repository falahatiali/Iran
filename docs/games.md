# The daily games on the account

«چیستان تاریخ» (`/chistan`) and «آزمونک روز» (`/quiz`) work with no account: each keeps the reader's days in the
browser. With an account, the days follow the reader to every browser, the same way the passport does
(`docs/passport.md`).

## In the browser

| game | key | shape |
|---|---|---|
| چیستان | `localStorage['iiraan-progress:chistan']` | `{ v: 1, days: { "<YYYY-MM-DD>": { guesses, done, won } } }` |
| آزمونک | `localStorage['ih_quiz_v1']` (through `src/lib/retention/quizStore.ts`) | `{ days: { "<YYYY-MM-DD>": { choice, correct } } }`, the newest 60 |

## Sync (`src/components/games/sync.ts`, loaded after the page by `GameSync`)

- On sign-in the browser sends every day it holds; the answer is everything the account holds, and the two are merged.
- While signed in, a day that changes is sent about three seconds later (and on `pagehide`).
- On sign-out the browser's copy is cleared; the account keeps every day.
- An anonymous reader never calls the server.

**Which record of a day wins** (`fuller` in `src/lib/chistan/journey.ts`, the same rule in both storage adapters): a
finished riddle over an unfinished one, then the one with more guesses; a tie keeps the one the account already holds.
A finished game is never undone. A quiz day keeps the answer the account held first.

## On the server (`src/server/games/service.ts`, `src/server/gamesApi.ts`)

`syncGames` is a `POST` server function for a signed-in reader, CSRF-checked and rate-limited per reader. Input is
cleaned before it is stored: only days that could have been played (from each game's first day to today in Tehran),
only rulers the game knows (names are taken from the site's list, never from the browser), at most six guesses, nothing
after the right name, and `done`/`won` worked out from the guesses. It is the reader's own score, shown only to them,
so the hints of each guess are kept as the browser reports them; the day's answer is not re-judged (the pool of
figures may grow, and a day already played must stay as it was played).

Storage: table `game_days (user_id, game, day, progress, done, data, updated_at)`, migration `c0009_game_days`
(additive). Rows go with the account when it is deleted.

## Tests

`src/lib/games/record.test.ts`, `src/lib/chistan/journey.test.ts` (merge rules), `src/server/games/service.test.ts`
(cleaning, merge, per storage adapter), `src/server/comments/storage/contract.test.ts` (the repository),
`e2e/games-account.spec.ts` (two browsers, sign-in, sign-out).

## Arena multiplayer & instant solo games (`/games`)

In addition to the daily browser-synced games above, `/games` hosts three Persian heritage games on the shared arena engine (`docs/arena.md`):

- **«تخته‌نرد»** (`/games/nard`): online backgammon with friend links, random queue, and 3-level computer play.
- **«مشاعرهٔ زنده»** (`/games/moshaereh`): live Persian poetry chain (two-player online via invite link and instant solo vs bot) backed by 18,000+ authentic verses from Hafez, Shahnameh, and Khayyam (`src/server/moshaereh/corpus.ts`), 30-second server-authoritative turn timer, 3 lives, live search/suggestions, and on-demand PNG share cards (`/card/moshaereh/<code>/<size>`).
- **«دوز دوازده‌سنگه»** (`/games/dooz`): Twelve Men's Morris (24 points, 20 mills including diagonal corner lines, flying at 3 stones, standard draw rules) with instant solo play vs 3-level alpha-beta AI (with undo) and online 2-player tables.

## Unified game stats, match telemetry & admin report (`/games`, `/admin/games`)

- **Storage (`c0033_game_plays`):** PostgreSQL-migration-ready `game_plays` table with standard SQL types, `CHECK` constraints, epoch-ms timestamps (`BIGINT` in PostgreSQL), nullable FKs (`user_id`, `opponent_user_id`, `arena_game_id`), match metrics (`match_code`, `mode`, `outcome`, `end_reason`, `level`, `score`, `moves_count`, `duration_ms`, `meta_json`), privacy-safe edge geo/device context (`country_code`, `region`, `city`, `device_kind` — no raw IP stored), and composite analytics indexes.
- **Sources & deduplication (`src/server/games/stats.ts`):** Combines `game_plays`, `arena_games` (`nard`, `morris` mapped to `dooz`, `moshaereh`), historical `ganj_players`, and historical `game_days` (`chistan`, `quiz`). Signed-in users are keyed as `u:<user_id>` and anonymous browsers as `g:<sha256_24>`, so repeated rounds count as 1 unique player publicly while every round and arena match is tracked for admin analytics with zero double-counting.
- **Endpoints (`src/server/gameStatsApi.ts`):**
  - `getPublicGameStats`: returns strictly `Record<GameSlug, number>` (unique players per game), cached in-memory for 30s and invalidated on new plays/tables.
  - `recordGamePlay` / `finishGamePlay`: fire-and-forget, rate-limited play event endpoints extracting privacy-safe country/city/device headers on the server.
  - `syncArenaTelemetry`: links Arena table lifecycle (`create`, `join`, finish) into `game_plays` with opponent, moves, duration, and geo/device context.
  - `adminGamesReport`: gated by `analytics.view`, powers `/admin/games` with 7d/30d/all time windows, daily trends, per-game metrics & average duration, country/device breakdowns, recent matches feed, and an Arena deep-dive.
