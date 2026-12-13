# گنج‌نامه (`/ganjnameh`)

A hard puzzle journey. The traveller leaves their own front door, crosses the town at night, reaches the foot of
Mount Alvand at dawn and then climbs: valley, pass, snowfield, cave mouth, stone hall, treasure room. Each stop
(«منزل») holds one puzzle; solving it opens the next stretch of the road. There are seven «خان» of seven stops:
49 puzzles.

The puzzles are logic, cipher and arithmetic puzzles. They need no knowledge of history; the names and places come
from the site's world (Rostam and Ardashir Babakan stand guard at the same gate), the reasoning is the player's own.

## Pages

| Path | What | Index |
| --- | --- | --- |
| `/ganjnameh` | landing page: what the game is, the rules, the pack, the seven khans, live counts | yes |
| `/ganjnameh/rah` | the game itself; asks for an account | no |
| `/admin/ganjnameh` | the admin's view | no |
| `/` | an animated banner for the game under the calendar block of the home page (`GanjTeaser`) | |

## The road

| Khan | Name | Stops 1 to 6 | Levels |
| --- | --- | --- | --- |
| 1 | دامنه | cipher, lock, scales, guards, skins, bridge | all 1, seal 2 (very easy) |
| 2 | درّه | paths, ages, cycles, tiles, zebra, cipher | 1 1 2 1 2 2, seal 2 (easy) |
| 3 | گردنه | lock, scales, paths, guards, ages, skins | 2 2 3 2 3 3, seal 3 (middling) |
| 4 | برف‌گیر | tiles, cycles, bridge, zebra, cipher, lock | 2 3 3 3 3 3, seal 3 (middling) |
| 5 | دهانهٔ غار | scales, guards, paths, ages, tiles, skins | all 3, seal 3 (middling) |
| 6 | تالار سنگی | zebra, cycles, lock, cipher, guards, bridge | all 4, seal 4 (hard) |
| 7 | گنج‌خانه | scales, paths, ages, tiles, zebra, lock | 4 4 4 4 4 5, then the last door at 5 (hard) |

The twelve kinds of puzzle (`src/server/ganj/puzzles.ts`, `moulds2.ts`):

- `cipher`: a sentence in a shifted alphabet; from level 3 each word is also written backwards.
- `lock`: a code of 3, 4 or 5 different digits from "right digit, right place" clues; level 1 uses only the digits
  1 to 6, higher levels keep fewer clues. The board numbers the places from the left over the guesses and under the
  answer boxes, because digits run left to right inside a right-to-left page.
- `scales`: a grid of signs with row and column sums; find each sign's digit.
- `guards`: each always lies or always tells the truth; who lies, and who holds the key.
- `skins`: three water skins, measure an exact amount by pouring.
- `bridge`: cross with one lantern, two at a time, in the least time.
- `paths`: the cheapest way through a grid of numbers, stepping down or left; from level 4 some cells are closed.
- `ages`: ages of three or four heroes tied by sums, differences, and "years ago" and "years from now" clues.
- `cycles`: a count known only by what is left when it is counted in threes, sevens and so on.
- `tiles`: a tile pattern rebuilt from the run lengths at the edge of each row and column, 5×5 to 8×8.
- `zebra`: who came from which city with which gift (and on which day), from direct, linked and negative clues.
- `seal`: put six things in order from clues and read their digits.

How the pack works: the six tools (lantern, key, scale, compass, skin, rope) are won in the first khan. In every
khan each of the first six stops cuts that khan's digit into one tool, and the seventh stop asks for the tools in
the right order: their digits are the code of that khan's seal. The last stop of the road asks for the six seals
in order; their digits open the treasure room. The digits belong to one traveller alone, so nobody can skip ahead.

Difficulty climbs slowly, as the owner asked: the first stops are for everyone, a new kind of puzzle is first met at
a gentle level, every khan is harder on average than the one before, and only the last two khans use levels 4 and
5. A test keeps this true (`puzzles.test.ts`). The admin can move any stop up or down.

Each khan has its own cartoon scene (`RoadScene` in `src/components/ganj/art.tsx`): the town at night for the first,
then a backdrop and seven landmarks coloured for the valley, the pass, the snow, the cave, the hall and the
treasure room. All of it is inline SVG.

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
- Three hints («چراغ») in each khan, at most two at one stop.
- At most 40 answers an hour per account.
- A solve faster than a person can read the puzzle marks the account («نشان‌خورده») for the admin to look at. It
  does not block the player.

## The road a traveller picks, and the level shown on each stop

When taking the pack the traveller picks a road: «ساده», «متوسط» or «سخت». The middle road is the table above; the
easy road lowers every stop by one level and the hard road lifts it by one (never under 1 or over 5). On the way the
road can be made easier, never harder. Every puzzle card shows the level of that stop for that traveller: خیلی
ساده، ساده، متوسط، سخت، بسیار سخت. Under the question each puzzle has «این معما چطور کار می‌کند؟»: the rule that
could be misread and one small worked example.

## Points, titles and the hall

A solved stop gives ten points a level, less two for each wrong answer and three for each hint, never under two.
Stops solved before points were kept count by their level. Each khan left behind gives a title (نوسفر، رهرو،
درّه‌پیما، گردنه‌گذر، برف‌پیما، غارنورد، تالارنشین، گنج‌یاب). Whoever reaches the treasure gets a lasting number in
the order of arrival. `/ganjnameh#talar` lists the twenty travellers with the most points: display name, title,
khan, road, points, and the finder's number. Nothing else about the account is sent.

## Fair play

The answer should come from the player's own head. With each answer the page sends three yes-or-no marks about the
puzzle on screen: its text was copied, the tab was left while it was open, the answer was pasted. No text, no
address of another page, nothing about the device. The server adds what it measures itself: how long the solve
took. `suspicionOf` turns these into a mark for one right answer; one sign alone is small (leaving the tab for a
calculator is what honest people do). The marks add up in a running number that falls by two with every solve.

- At 6 the traveller gets one friendly warning, and keeps the points.
- After the warning, a solve marked 4 or more earns no points and costs 10 more. So does a solve marked 3 while the
  running number is still at 6 or more: a pattern that goes on, even when each solve alone is light.

Time is read against a pace for each kind of puzzle and level (`paceMs`: what a quick person needs). Right at the
first try in less than half of it, or within it after leaving the tab, adds to the mark. One such solve is nothing;
a run of them is what asking a chat machine for every answer looks like.

The clipboard trap. With each puzzle the server also sends its twin (`decoyFor`): the same kind, other numbers,
another answer. When anything in the puzzle card is copied, the clipboard gets the twin as plain text and not the
puzzle on screen. Whoever then sends the twin's answer solved the copied text somewhere else: the answer is wrong
like any other, the traveller is warned at once, and from the second time 10 points go. The marks of a puzzle are
kept in the tab's session storage so that a reload does not wipe them. The landing page and the privacy section say
that copied text is not the player's own puzzle. The pouring puzzle has no twin (it has many right answers).

What this cannot see: a photo of the screen given to a machine. For that there is only the pace and the pattern.
- The admin sees the number, the warning, the points taken and the three marks on each attempt, and can forgive:
  suspicion, warning and penalty go back to nothing.

The landing page says in plain words that the game looks at these things.

## Admin

Only accounts listed in `ADMIN_EMAILS` reach it. Every admin call checks this on the server; for anyone else the
call answers `not_found`, the same as an address that does not exist. Admin calls are rate limited and changes
need the CSRF header.

The tab shows: travellers, active today, right and wrong answers of the day, flagged accounts; for each stop how
many reached it, how many solved it, wrong answers, hints used and the median solving time. The admin can change a
stop's level (1 to 5), close or open it, and see a sample puzzle with its answer and solution. For a traveller:
lift a lock, start over, keep out of or return to the public count and the hall, clear the flag, forgive
(see Fair play). The list shows each traveller's road, points, suspicion and whether they were warned or fined.

## Data

Migration `c0014_ganj` (additive): `ganj_players`, `ganj_stages`, `ganj_attempts`, `ganj_settings`. All rows go
with the account when it is deleted. Migration `c0015_ganj_mode` (additive, with defaults) adds the road, the
suspicion number, the warning, the penalty, the points of a stop and the three marks of an attempt. Both storage adapters implement `GanjRepository`.

## Code

- `src/server/ganj/`: `rng.ts` (seeded generator), `puzzles.ts` (seven moulds), `stages.ts` (the road),
  `service.ts` (rules), tests beside them.
- `src/server/ganjApi.ts`: server functions.
- `src/components/ganj/`: drawings (`art.tsx`, plain SVG, no image files), boards, game page, landing page, styles
  scoped under `.gj`.
- `src/components/admin/AdminGanj.tsx`.

## Not built yet

A picture card to share, a badge on the profile and in the medals page, seasons (a new secret name
starts a new season).
