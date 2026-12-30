# «دفتر حق» (`/rights-ledger`)

One chronological ledger of the moments when an ordinary owner's or person's rights grew wider or narrower, drawn
**only** from rows the site already holds. It adds no historical claim.

## What it is made of

- Each row is a door entry of `liberty`, `law`, `ownership`, `taxes` or `concessions`. Its **date wording** (the entry's own
  «زمان» fact), its **sentence** (the entry's `line`), its **citations** (`refs`) and its **link** are read from
  `src/data/doors` at build time (`src/lib/rightsLedger/model.ts`). A unit test checks that a row says exactly what its entry says.
- `src/data/rightsLedger/tags.ts` holds only the site's reading: themes (ملک، مالیات، دادرسی، تن و جان، بازرگانی), a direction
  (گشوده‌تر / تنگ‌تر / دوپهلو) and a one-line reason that restates what the entry or its «نگاه ما» already says. The page shows it in
  a box labelled «خوانش سایت», apart from the evidence.
- Views: the timeline grouped by century with jump links; filters by theme and direction; a running balance per century as an
  SVG (a plain count, +1 / −1 / 0 per row, with a table underneath for screen readers). The page says the count is not a measure.

## Left out, and why

- The treaties door (nothing in its text is about an individual's rights; the Turkmenchay capitulations appear through the concessions row).
- Rows whose entry gives no direction on its face: royal judges, the Siyasatnameh on hearing complaints, Safavid sharia and urf courts,
  crown lands, the Millspaugh budget, the 1919 and 1933 agreements.
- The kings' liberty-lens sections, because they sit inside long king pages and are not stand-alone sourced rows; they can be added as rows later.

## For the owner's second look

All 32 direction tags are interpretation. Most doubtful: `persepolis-wages` (mixed), `kharaj-jizya` (narrow, for non-Muslims),
`capitulations` (narrow), `land-reform-1962` and `nationalization-1951` (mixed), `unveiling-1314` (mixed).

## Tests

`src/lib/rightsLedger/model.test.ts`, `e2e/rights-ledger.spec.ts`.
