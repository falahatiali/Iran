# «چهار گوشهٔ من» (`/corners`)

A reader picks the home town of each of their four grandparents (any may stay empty) and gets a page and a picture:
the province map, the towns as numbered pins, four threads drawn into one knot, a few lines computed from data, and
one card per town. Built to be shared. It says plainly that it is a picture of places, not proof of ancestry.

## What the reader does

- Four slots, پدرِ پدر، مادرِ پدر، پدرِ مادر، مادرِ مادر, each a type-ahead over the site's towns
  (`src/lib/city/search.ts`, the same index as `/city`). At least one town; the same town may be picked twice.
- «نقشهٔ چهار گوشه‌ام را بساز» opens `/corners/r/<code>`: map, lines, town cards, the share card.
- `/corners?c=<code>` opens the picker with the slots filled («شهرهای این نقشه را عوض کن»).

## The code (`src/lib/corners/model.ts`)

`a_<s1>_<s2>_<s3>_<s4>`: each slot is the town's Wikidata number in base 36, or `-` when empty. Order is kept, the
version letter is `a`, and decoding is strict: wrong shape, an id not in the index, no town at all, or any spelling
other than the one `encodeCorners` writes gives the normal not-found. Towns without coordinates (7 of 1287) are not
offered, since they cannot be pinned. Nothing personal is stored on the server and no names are asked.

## What is said (all from data, never invented)

- Per town (at most three lines): population (city index), the oldest recorded layer of its dig and the find in it,
  the first event of this site's own timeline that names it, or else the count of registered monuments. A thin town
  shows fewer lines. The dig is `loadCity` (`src/server/cities/generated.ts`); `pickFindings` selects from it.
- Together: provinces covered; «فاصلهٔ هوایی» between the two farthest towns (haversine on stored coordinates,
  rounded km); the town with the oldest recorded layer, only when exactly one town holds it.

## Picture

`src/lib/corners/geometry.ts` projects towns onto the province map (`data/provinces/map.ts`), spreads pins that
would overlap, and draws the threads (curves that all bend one way) to the knot (centroid). The page
(`CornersMap.tsx`) and the card (`src/lib/og/cornersCard.ts`) both read it. `/card/corners/<code>/<size>` serves
four sizes (`src/lib/share/cardSizes.ts`, shared with `/seen`) through the drawing room. The picker's own link
preview is a fixed sample (`SAMPLE`). `/corners/r/*` is `noindex`, not prerendered, in `PRIVATE_PREFIXES`.

## Steps (feature `corners`)

`open` (edit), `first-town` (slot, province), `made` (towns, provinces), `result-open`, `open-city`, `make-own`,
`edit`, and from the share card `pick-size`, `share`, `save-image`, `copy-link`. Funnel: open, first-town, made, share.
