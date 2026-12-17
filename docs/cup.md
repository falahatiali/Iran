# «جام جمعه» (`/cup`)

A live quiz every Friday at 21:00 in Tehran. The doors are open for ten minutes; everyone gets the same ten
questions; the first three get a medal. No account is needed.

## How a cup goes

- **Before**: `/cup` counts down to the next cup, offers a calendar file (every Friday, with a reminder ten
  minutes before), and shows the podium of the last cup.
- **Open** (21:00 to 21:10): the page says so, with the time left and how many have come in. A reader writes a name
  (optional) and comes in; ten questions follow, twenty seconds each, no going back.
- **Done**: the score, the place so far, the right answers with the fact and a link for each, the board, and a card
  to send. The place is provisional until the doors close.
- **After**: `/cup/<friday>` is the final board of that week (top 50, and the reader's own row). Anyone can then
  practise with the same ten questions; practice is never written to the board.

## What keeps it fair (`src/server/cup/service.ts`)

- The seed of a week's questions is drawn when its **first player comes in**, so the questions cannot be known
  before the doors open. Players get the questions **without the answers**.
- The clock is the **server's**: a play's time runs from the moment the player came in to the moment the answers
  arrive. The page shows the server's clock, so a wrong clock on the phone opens and closes nothing.
- The server counts the answers. One play per browser key and week. Answers are taken until 15 seconds after the
  doors close (a slow network at the last second), not later.
- The board is closed to those who have not finished until the cup is over.
- More right answers win; between equals the faster; then whoever finished first.

The questions are the duel's (`lib/duel/questions.ts`), two rounds of its five kinds: read from the site's data,
never written by hand.

## Storage

Migration `c0031_cup`: `cups` (week, seed) and `cup_plays` (week, player key, public name `pub`, name, start, picks,
score, time, finish). No IP or device is stored in these tables. Cups older than a year are swept. A player is a
random key in the browser (`lib/share/player.ts`, shared with the duel); the name passes `cleanName`.

## Card and links

`/card/cup/<friday>/<pub>/<size>`: the week, the name, the score, the place (a medal for the first three), and the
invitation to next Friday. `/cup/<friday>?p=<pub>` marks that player's row; its link preview is their card.

## Steps (feature `friday-cup`)

`open` (phase: waiting/live/playing/done/board, week), `remind` (how), `enter` (week, named, late, resumed),
`enter-failed`, `answer` (q, timeout), `finish` (week, score, rank, players, seconds), `finish-failed`,
`review-open` (where), `board-open`, `practice-start`, `practice-finish` (score), `pick-size`, `share` (method),
`save-image`, `copy-link`.

## Tests

`CUP_CLOCK_FILE` (end-to-end tests only, never set on the site) makes the cup's clock the instant written in a
file, so `e2e/cup.spec.ts` can stand before a cup, open it and close it.
