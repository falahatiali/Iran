# «زندگی من کنار تاریخ» (`/life`)

A reader writes a birth year and gets a life line: every Solar Hijri year from that year to this one, with their
age in it and the entries the site holds for Iran in that year.

## Where the lines come from

Nothing is written for this page. `src/server/life/line.ts` reads the same pool as «سال تولدت در تاریخ ایران»
(`server/retention/birthYear.ts`): the dated entries of the dossiers, the dynasties' timeline lines, and the
Wikidata events that have a Persian Wikipedia article. Each entry keeps its page, its link and its source, and the
page shows them. An exact-day entry is placed in its own Solar Hijri year; a timeline line that has only a
Gregorian year goes to the Solar Hijri year that begins in it.

- At most four entries a year are shown, the weightiest first (`lib/birthday/importance.ts`: the site's own
  entries, then Wikidata by reach, small news last); the rest are one link to that year's page.
- Two entries with the same title in a year (the site's and Wikidata's) are shown once.
- Years with nothing are one quiet line. The page says plainly that the list is what the site has recorded so far,
  not the whole history of those years, and labels the list as **historical evidence**.
- Rulers: those whose reign, as the dynasty pages give it, touches the life, with the reader's age at its start
  and end.
- The life is cut into plain age bands (کودکی، نوجوانی، جوانی، …) only to make a long line walkable.

## The card

`/card/life/<year>/<size>`: the birth year, the count, and up to four entries by age. Candidates are lines of the
site's timeline first (they say a whole thing in a few words), then well-known Wikidata events; a dossier's day
entry is never a candidate because it does not stand alone. The picks are spread over the life.

## Privacy

Only a birth year is asked, and it lives in the address the reader opens (`/life/1365`, or `/life/1986g` for a
Gregorian year); nothing is stored on the server. The browser remembers the last year typed (`ih.life.year`). The
pages are `noindex`. The step log gets the **decade** of birth, not the year.

## Steps (feature `life-line`)

`open` (view: form/line, calendar, decade, age), `submit` (calendar, decade), `bad-year`, `stage-jump` (stage),
`event-open` (age, where: site/wikipedia), `more-year` (age), `pick-size`, `share` (method), `save-image`,
`copy-link`.
