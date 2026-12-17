# «کجای ایران؟» (`/where`)

A daily puzzle: the outline of one province, without its name, and five guesses. Everyone gets the same province
on the same day (the day changes at midnight in Tehran).

## The game

- Each miss answers with the **distance** between the centres of the two provinces, the **direction** to go, and a
  square: 🟨 near (under 300 km), 🟧 middling (under 700 km), 🟥 far. 🟩 is the right province.
- Each miss also opens one **hint**, in this order: area and its rank, population (1395 census), number of
  counties, first letter of the capital. All four are the figures of `src/data/provinces` (sourced there).
- At the end: the province on the whole map, its facts, a link to its page, the time to the next puzzle, the
  reader's record (games, share found, streak, in how many guesses), and the card.
- Earlier days stay playable at `/where/<yyyy-mm-dd>`; the page lists the last week.

## The day's province

`whereAnswer(n)` in `src/lib/where/model.ts`: puzzle 1 is 26 Azar 1405 (`WHERE_FIRST`). Every 31 days each province
comes exactly once, in a shuffled order of that round; two days never repeat. The function is pinned by a test,
because changing it would change puzzles readers have already shared.

The centre of a province is the point its name is written at on the site's map, turned back into degrees, so the
distances are approximate and rounded to ten kilometres; the page says so.

## Sharing never gives the answer away

A result is its squares in order (`rog` = found on the third guess). The shared text, the card
(`/card/where/<day>/<squares|new>/<size>`) and the link (`/where/<day>?r=<squares>`) carry the outline and the
squares, never the name. The link opens that same day's puzzle, so a friend who opens it tomorrow still gets the
puzzle the sender played. The card of a day after tomorrow is refused, so the outline of coming days cannot be
read from the card route. (The answer of any day can still be worked out from the site's code, as in every game of
this kind; there is no prize.)

## Storage and steps

Nothing is stored on the server. The browser keeps each day's guesses in `ih.where.v1`; the record is counted from
them.

Steps (feature `where-iran`): `open` (n, day: today/past/future, state: new/resumed/done, invited), `guess`
(n, try, tone, km), `finish` (n, won, tries, day), `province-link`, `archive-pick`, `pick-size`, `share` (method),
`save-image`, `copy-link`.

## Credit

Province outlines: geoBoundaries IRN-ADM1 on OpenStreetMap data, © OpenStreetMap contributors (ODbL); written on
the page and on every card.
