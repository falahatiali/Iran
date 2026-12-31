# «طومار خاندان» (`/family-scroll`)

A private family tree drawn as an Iranian-style scroll beside the line of history.

- **Family column** is the reader's own: name, Solar Hijri birth year, optional death year, optional town (picked from the site's town list), up to two parents already on the scroll. Cleaning (`cleanPeople`) bounds years, drops bad rows, limits parents to people who exist and breaks cycles. Plain-words warnings (a parent born after the child, died long before the birth) never block.
- **History column** is the site's records: for each birth year the rulers whose reign touches it (`data/dynasties`, year read as Gregorian = Solar Hijri + 621, so a year at a turn may be off by one), linked to `/king/<id>`; the Islamic Republic appears as the government, as in «تولد تو در تاریخ ایران». Where nothing is recorded the card says so; nothing is guessed.
- **Privacy:** data lives in localStorage (`ih.family.v1`), can be saved to and restored from a file (`kind: family-scroll`, 400 kB limit), cleared with a confirm step. Nothing goes to a server; steps are anonymous (`family-scroll`: open, add, png, svg, print, export, import) and carry no name or town.
- **Shared module:** `src/lib/keepsake/store.ts` (load/save, file envelope with kind, size limit, save-to-file) is used by this page and by «از خودش بپرس»; both keep their own cleaners.
- **Output:** PNG (canvas, up to 4096 px) and SVG built in the browser; print stylesheet shows only the scroll.
- Not included: spouses as a link between two people (a child names its parents; nothing else is drawn), more than 120 people, other calendars.
