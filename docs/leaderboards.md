# Game tables («تالار»)

Every game with points has a public table on its own page, and `/games` carries the hall of all of them together.
A win gives points, a loss takes a few, and a table shows this week (Saturday to Friday, Tehran time) and all time.

## What is shown

Only a first name: the first word of the display name, cut to 14 letters, or «مسافر» when there is none. Never a
surname, e-mail or username. When two rows of one table share a first name, each gets a three-digit tag (`#٤٦١`) made
from the account id (`tagOf`, `src/lib/leaderboard/rules.ts`): stable, and it says nothing about who the person is.
The reader's own row is marked, and shown under a «⋯» gap when it is below the first twenty. Blocked accounts are left
out. A deleted account takes its results with it.

## Points (all in `src/lib/leaderboard/rules.ts`)

| Game | Source of the points | Win | Loss |
| --- | --- | --- | --- |
| تخته‌نرد `nard`, دوز دوازده‌سنگه `dooz` (arena `morris`), مشاعره `moshaereh` | `arena_results`, written by the arena when a game ends | against a person 10; against the computer 2 / 4 / 6 by strength; gammon ×2, backgammon ×3 (nard); caps 5 computer wins and 3 wins against the same person a day | against a person −4; against the computer −2 / −1 / 0 (beginner / middle / master); a draw 0; a game stopped before each side played twice 0; **no more than −12 a day in one game** |
| چیستان `chistan` | `game_days`, **judged again on the server** | 1 guess 10, 2: 8, 3: 6, 4: 5, 5: 4, 6: 3 | a lost day −1; an unfinished day nothing |
| آزمونک `quiz` | `game_days`, judged again on the server | right +3 | wrong −1 |
| ردیف‌کن `order` | `game_plays` of signed-in readers (the browser reports the score) | right cards − 2 (−2 … +3) | included in the same number; 3 rounds a day count |
| نقشه‌بازی `mapgame` | `game_plays` (browser-reported) | right answers (provinces or cities) − 4 (−4 … +6) | included; 2 rounds a day count |
| گنج‌نامه | its own hall (`ganjHall`): the stage reached and the points of the game | | the hall now shows only a first name too |

One bad day cannot be ruinous: arena losses stop at −12 a day per game, the daily games lose at most 1 a day, and the
weekly tab starts again every Saturday. Totals may be negative; the table shows the real number.

### Why the riddle and quiz can be trusted

The browser sends its days, but the table never reads its verdict: for the riddle, every guess id is judged again with
`judge(day, id)`; for the quiz the choice with `judgeQuiz`. A day counts only if the row was written before the end of
the day after it (`updated_at < day start + 2 days`), so history cannot be filled in later, and an anonymous day that
is merged at sign-in earns no points. `order` and `mapgame` are reported by the browser, so they are limited by
tight daily caps and a minimum round time (`MIN_ROUND_MS`); a determined cheater can still gain at most +9 (order) or
+12 (mapgame) a day. A reader who turned «ثبت مسیر من» off leaves no `game_plays` row with their account, so those two
games do not count for them.

A map game round with «مگه داریم؟» on and a run of «ایرانِ بی‌پایان» are practice: the browser reports them without a
score, and `playLines` reads only rows that have one, so they neither earn points nor use up the day's two rounds.

## Code

| Piece | Where |
| --- | --- |
| rules, `firstName`, `tagOf`, `dressLines` | `src/lib/leaderboard/rules.ts`, texts `text.ts` |
| the service (one query per source, 30 s cache, overall hall) | `src/server/leaderboard/service.ts`, `runtime.ts` |
| HTTP edge (`getGameBoard`, `getOverallBoard`, readable by anyone) | `src/server/leaderboardApi.ts` |
| the table | `src/components/games/GameLeaderboard.tsx` (`GameLeaderboard`, `OverallLeaderboard`), `leaderboard.css` |
| arena loss points | `scoreOf` in `src/server/arena/service.ts`, `lossSince` in `store.ts` |
| old losses | migration `c0043_arena_loss_points`: earlier loss rows stored as 0 become −4 / −2 / −1 / 0. Only rows before 2026-12-29 00:00 UTC (`at < 1798502400000`) are touched, so it is safe to run twice. **Undo:** `UPDATE arena_results SET points = 0 WHERE won = 0 AND points < 0 AND at < 1798502400000` (it also resets penalties the new code wrote before the cutoff; restore with the migration again if needed). |

Tests: `src/lib/leaderboard/rules.test.ts`, `src/server/leaderboard/service.test.ts`, `src/server/arena/service.test.ts`
(loser pays, daily cap), `e2e/leaderboards.spec.ts`.

## Not done

- No privacy sentence about the tables was added to `/about` (the owner decides). Arena points were already public.
- Titles exist only for the three arena games.
- There is no option for a reader to hide from the tables.
