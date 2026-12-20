# The games arena and «تخته‌نرد» (`/games/nard`)

A small engine for games two people play over the internet, and backgammon as its first game. A later game plugs
in by writing a `GameModule` (`src/server/arena/modules.ts`) and its own rules and page.

## Pages

| Path | What | Index |
| --- | --- | --- |
| `/games/nard` | the story of nard (in the three layers, with sources), the three ways to sit down, the reader's open tables, the rules, the standings | yes |
| `/games/nard/<code>` | one table; the same address for both players and for anyone watching | no |

The table's code is not the table's id: 8 characters from a 31-letter alphabet, made from random bytes.

## Layers

| Layer | Where | Knows |
| --- | --- | --- |
| rules | `src/lib/nard/rules.ts`, `game.ts` | pure functions over a plain state (no clock, no randomness, no I/O); the dice come in as a function |
| computer | `src/lib/nard/ai.ts` | lists every complete play of the dice, scores the positions; 3 strengths (server only) |
| pieces | `src/lib/nard/pieces.ts` | each checker as an object with an id, so a move is a slide; always rebuildable from a board |
| game module | `src/server/arena/modules.ts` | the interface the table lifecycle needs from a game |
| lifecycle | `src/server/arena/service.ts`, `store.ts` | seats, links, presence, idle closing, points, the line for a random opponent |
| HTTP edge | `src/server/arenaApi.ts` | server functions, CSRF on every change, sign-in on everything but the standings |
| page | `src/components/nard/*` | the board (SVG; a wide drawing, and an upright one for phones up to 640px with the borne-off checkers in trays above and below), the dice (CSS 3D), sounds (WebAudio), the live table hook, the information above the board (each name with its checkers, the hand, whose turn) |

## Rules the lifecycle keeps

- The server rolls the dice (`crypto.randomInt`) and judges every action; the page only asks. The opening: each side
  throws one die, the higher starts and plays both, a tie is thrown again.
- A turn of nard belongs to the player until they end it. Playing the last die does not hand it over: the player may
  take steps back one at a time (`undo`, the «غلط کردم» button) and play them differently, and then says `end`
  («اتمام حرکت»). `end` is refused (`must_play`) while a die can still be played, so the rule "play as many dice as
  you can" is kept by the server. Only then is the other player on turn. Two things end a turn by themselves: a
  throw with nothing to play (a `pass`), and bearing off the last checker (the game is over). The computer ends its
  own turns.
- The state of a table is one row (`arena_games.state` as JSON, `version`). A write names the version it was made from
  and changes nothing if someone wrote first, so two phones, and the two blue/green containers, never overwrite
  each other. Nothing lives only in memory.
- A link opens the same table for everyone. The first other signed-in person to open a waiting table takes the second
  seat; the owner opening it again, or the seated friend from another browser, is the same seat; anyone else only
  watches (and cannot act). Coming back to the address returns to the same game.
- Every request of a seated player is a sign of life (`seen`, written at most every 10 s). With none for 15 minutes a
  waiting table closes; in a game, the player who owes a move and was away 15 minutes forfeits if the other is still
  there, and if both are gone it closes without a result. Against the computer, 15 minutes of silence closes it.
  The closing is done when someone looks (`settle`) and by a sweep every 3 minutes.
- Live updates without any server setting: the page keeps one request waiting (`waitArenaTable`, at most 20 s); the
  server looks at the table's `version` every 0.7 s and wakes at once on a write in its own process. No websockets, so
  nothing at the proxy needs to change, and a change made by the other container is seen within a second.
- Abuse limits (in memory, they only slow a flood): 90 opens a minute, 120 actions a minute, 12 new tables per 10
  minutes, 6 open tables, 6 waiting requests per player.

## Points

A win against a person is worth 10, against the computer 2, 4 or 6 by strength; a gammon (loser has borne off
nothing) doubles it, a backgammon triples it; a resignation or a forfeit counts once. The loser keeps what they
have. A game that stops before each side has played two turns leaves no result. Caps against farming: 5 scoring wins
a day against the computer, 3 a day against the same person. Titles come from lifetime points (`TITLES` in
`src/lib/arena/types.ts`). Standings are for this week (Saturday to Friday, Tehran time) and for all time, kept for
20 s in memory.

## Storage

Migration `c0016_arena` in the comments database (additive): `arena_games`, `arena_results` (one row per game and
player, unique), `arena_queue`. A deleted account empties its seat and loses its results. Finished and closed tables are
deleted after 30 days; results stay. The arena opens its own handle on the same file (`arenaApi.ts`).

## What is stored about a player

Their account id, the game's seats and moves (as the table state), and a result row per finished game (opponent id or
"computer", win or loss, points, time). The standings show only the display name. This needs a line in the privacy
text; it has not been added (the owner is to decide).

## Tests

`src/lib/nard/rules.test.ts` (every rule, 200 random games to the end), `ai.test.ts`, `pieces.test.ts`,
`src/server/arena/service.test.ts` (seats and links, idle closing, forfeit, points, caps, the line, a race, waiting
request), `e2e/nard.spec.ts`.

## Plugged-in games

1. `nard` (`/games/nard`, `/games/nard/<code>`): Backgammon.
2. `morris` (`/games/dooz`, `/games/dooz/<code>`): Twelve Men's Morris (`src/lib/morris/rules.ts`, `ai.ts`). Supports draw results (`board_full`, `threefold`, `fifty_moves`) with `winner = null`.
3. `moshaereh` (`/games/moshaereh`, `/games/moshaereh/<code>`): Live Moshaereh (`src/lib/moshaereh/rules.ts`, `normalize.ts`, `src/server/moshaereh/corpus.ts`). Uses `GameModule.tick` and `nextTickAt` for server-authoritative 30-second turn timeouts.
