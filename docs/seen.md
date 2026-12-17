# «چند درصد ایران را دیده‌ای؟» (`/seen`)

A reader marks the provinces they have been to and the World Heritage properties they have seen, sees a number, and
sends a card of their own map. Built to be shared: the card asks «تو چند درصد؟».

## What the reader does

- Taps a province on the map or in the list. One tap is «رفته‌ام», a second «زندگی کرده‌ام», a third clears it.
- Ticks World Heritage properties (the 30 in `src/data/heritage`), grouped as on `/heritage`.
- Optionally writes a name, picks a size (story, post, square, wide), and sends or saves the card.
- A shared link opens `/seen/map/<code>`: the map, the provinces as links, and «نقشهٔ خودت را بساز». A reader who
  already has a map sees how many provinces the two share.

## The numbers (`src/lib/seen/model.ts`)

- **Percent**: marked provinces out of 31. One province is never 0% and only all 31 are 100%.
- **خاک ایران**: the area of the marked provinces out of the country's, from the areas in `src/data/provinces`.
- **Title**: هنوز در آغاز راه, تازه‌سفر (1+), مسافر (16+), راه‌دیده (36+), جهان‌دیده (56+), ایران‌گرد (81+), همهٔ ایران (100).
- The page says plainly that visiting a province is not seeing all of it.

## The code

`a` + 19 base64url letters: 2 bits per province in `PROVINCE_ORDER` (fixed for ever), then one bit per property in
`HERITAGE_ORDER` (**append only**; room for 48). A property UNESCO adds later goes at the end of `HERITAGE_ORDER`;
`model.test.ts` fails until it is there. A code with stray bits is refused, so one map has one link.

## Privacy

Nothing is stored on the server. The map lives in the browser (`localStorage` `ih.seen.v1`) and inside the shared
link. Names pass through `cleanName` (letters only, 24 at most). `/seen/map/*` is `noindex`, not prerendered, and
in `PRIVATE_PREFIXES`.

## The card

`src/lib/og/seenCard.ts` draws it; `/card/seen/<code>/<size>?n=` serves it through the shared drawing room
(`src/server/og/draw.ts`: two at a time, a short line, recent cards kept). The province outlines are
geoBoundaries on OpenStreetMap data (ODbL); the credit is on the card and under the map.

## Steps (feature `iran-seen`)

`open` (returning), `first-mark` (what, province or site, via), `result` (percent, provinces, lived, heritage, area;
once a few seconds after the reader stops), `all-iran`, `name`, `jump-to-card`, `pick-size`, `share` (method),
`save-image`, `copy-link`, `read-heritage`, `open-suggestion`, `reset`; on a shared map `map-open` (has_own) and
`make-own`.
