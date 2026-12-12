# گنج‌نامه (`/ganjnameh`)

A hard puzzle journey. The traveller leaves their own front door, crosses the town at night and reaches the foot of
Mount Alvand at dawn. Each stop («منزل») holds one puzzle; solving it opens the next stretch of the road and puts a
tool in the pack. Seven «خان» are planned, each with seven stops. The first one, «دامنه», is built.

The puzzles are logic, cipher and arithmetic puzzles. They need no knowledge of history; the names and places come
from the site's world (Rostam and Ardashir Babakan stand guard at the same gate), the reasoning is the player's own.

## Pages

| Path | What | Index |
| --- | --- | --- |
| `/ganjnameh` | landing page: what the game is, the rules, the pack, the seven khans, live counts | yes |
| `/ganjnameh/rah` | the game itself; asks for an account | no |
| `/admin/ganjnameh` | the admin's view | no |

## The first khan

| Stop | Place | Puzzle | Tool won |
| --- | --- | --- | --- |
| 1 | درِ خانه | a letter in a shifted alphabet | فانوس |
| 2 | کوچهٔ کهنه | a box lock: find the code from "right digit, right place" clues | کلید |
| 3 | بازار زرگران | a grid of signs with row and column sums; find each sign's weight | ترازو |
| 4 | دروازهٔ شهر | guards who always lie or always tell the truth; who lies, and who holds the key | قطب‌نما |
| 5 | کاروان‌سرا | three water skins, measure an exact amount by pouring | مشک |
| 6 | پل شبانه | cross a bridge with one lantern in the least time | طناب |
| 7 | پای الوند | put the six tools in order from clues; their digits make the seal | مُهر دامنه |

Difficulty climbs slowly. Every mould has five levels. The first khan starts at level 1 (a short alphabet shift, a
three-digit lock, four signs on the scales, five guards) and ends at level 3; the later khans go up to level 5
(mirrored words, five-digit locks with the fewest clues, six guards, longer pourings). The admin can move any stop
up or down.

Each tool carries a digit that belongs to this traveller alone. The last stop uses them, so nobody can skip ahead.

## Why it cannot be copied from a friend

- There is no stored list of puzzles. A puzzle is made on the server when it is needed, from a seed:
  `HMAC-SHA256(season secret, "p:<user>:<stage>:<variant>:<level>")`. Same traveller, same stop: the same puzzle
  every time. Another traveller: another puzzle.
- The season secret is created once inside the database (`secrets` table, name `ganj_season_1`). It is not an
  environment variable and needs no setup.
- Every mould checks by brute force that its puzzle has exactly one answer before it goes out.
- The browser receives only the puzzle's face (`PuzzleView` in `src/lib/ganj/types.ts`). The answer is worked out
  and compared on the server (`src/server/ganj/puzzles.ts`); nothing from that folder is in the client bundle.

## Rules the server keeps

- A wrong answer closes the stop for 1 minute, then 5, then 30, then 6 hours. With the 6-hour lock the traveller
  also gets a fresh copy of the puzzle, so guessing by elimination does not pay. While a stop is locked an answer
  is not read at all.
- Three hints («چراغ») for the whole khan, at most two at one stop.
- At most 40 answers an hour per account.
- A solve faster than a person can read the puzzle marks the account («نشان‌خورده») for the admin to look at. It
  does not block the player.

## Admin

Only accounts listed in `ADMIN_EMAILS` reach it. Every admin call checks this on the server; for anyone else the
call answers `not_found`, the same as an address that does not exist. Admin calls are rate limited and changes
need the CSRF header.

The tab shows: travellers, active today, right and wrong answers of the day, flagged accounts; for each stop how
many reached it, how many solved it, wrong answers, hints used and the median solving time. The admin can change a
stop's level (1 to 5), close or open it, and see a sample puzzle with its answer and solution. For a traveller:
lift a lock, start over, keep out of or return to the public count, clear the flag.

## Data

Migration `c0014_ganj` (additive): `ganj_players`, `ganj_stages`, `ganj_attempts`, `ganj_settings`. All rows go
with the account when it is deleted. Both storage adapters implement `GanjRepository`.

## Code

- `src/server/ganj/`: `rng.ts` (seeded generator), `puzzles.ts` (seven moulds), `stages.ts` (the road),
  `service.ts` (rules), tests beside them.
- `src/server/ganjApi.ts`: server functions.
- `src/components/ganj/`: drawings (`art.tsx`, plain SVG, no image files), boards, game page, landing page, styles
  scoped under `.gj`.
- `src/components/admin/AdminGanj.tsx`.

## Not built yet

Khans 2 to 7, the hall of finders, a share card, seasons (a new secret name starts a new season), puzzles that tie
a myth to a historical place.
