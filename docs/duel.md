# «دوئل دوستان» (`/duel`)

Five questions in sixty seconds, then a link for friends, who get the same five. More right answers win; between
equals, the faster. Any number of friends (up to 60) can play one link, so it works for a family group too.

## How it goes

1. `/duel`: the reader (optionally) writes a name and plays. The browser picks a seed; the five questions come from
   it (`src/lib/duel/questions.ts`).
2. The server makes the duel with the host's play in it and the page moves to `/duel/<code>`: score, table, the
   right answers with the fact and a link for each, and the card to send.
3. A friend opens `/duel/<code>`: who invited them and how many have played, **not the scores**. They play the same
   five; then both see the table. The table refreshes while it is on the screen.

## The questions are the site's data

One of each kind per duel: which event came first (`ORDER_POOL`), a province's centre, a ruler of a dynasty, whose
work this is (poets and thinkers), and the province of a World Heritage property. Nothing is written by hand: the
question, the options and the fact shown afterwards are read from the data, and `duel.test.ts` checks 400 seeds
against it. Changing the data changes old duels' questions, which is accepted (a duel lives for 90 days).

## The server (`src/server/duel`, migration `c0030_duel`)

- `duels` (code, seed, host key, time) and `duel_plays` (duel, player key, name, picks, score, ms, time).
- **The score is never taken from the browser**: the server gets the picks and counts them from the seed. The time
  is the browser's, clamped to 0..60 s (a friendly game; there is no prize).
- One play per player key and duel. 40 new duels a day per key. Duels older than 90 days are swept.
- No account: the player is a random key in `localStorage` (`ih.duel.player`). The name passes `cleanName`
  (letters only, 24 at most). No IP or device is stored in these tables.
- State-changing calls carry the CSRF token like every other form.

## The card

`/card/duel/<code>/<size>`: the leader's name, score and time, the next players, and the dare
(`src/lib/og/duelCard.ts`). `?v=<players>` only keeps a fresh picture from an old cache.

## Steps (feature `duel`)

`open` (mode: new, invite, result, missing), `start` (role, named), `answer` (q, kind), `finish` (role, score,
seconds, players, rank), `save-failed`, `review-open`, `pick-size`, `share` (method), `save-image`, `copy-link`,
`new-duel`.
