# «شعر پنهان در نام تو» (`/name-poem?n=…&r=…`)

An acrostic from Hafez: for each letter of a name, the opening line of one ghazal of the Divan that begins with that letter.

- Data: `src/data/library/hafez/text/index.json` (the 495 ghazals' opening lines with their numbers, Ganjoor's edition, the same file the site's Hafez pages read; loaded lazily, 92 KB). Lines are shown unchanged with ghazal number and a link to `/library/hafez/ghazal/<n>`.
- Layers: this is a letter game, not an interpretation; the page says the only link between the name and the lines is the first letter.
- Model `src/lib/namePoem/model.ts`: deterministic (FNV hash of name, position, round), a ghazal is not repeated while another is free, a letter with no opening is reported. Tests check every line against the real index. e2e `e2e/name-poem.spec.ts`. Nothing is stored; name and round travel in the link.
- Not duplicating `/name/<slug>` (meaning and history of names).
