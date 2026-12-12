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
