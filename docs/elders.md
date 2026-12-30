# «از خودش بپرس» (`/ask-elders`)

A private interview kit. The reader gives an elder's birth year (Solar Hijri, or Gregorian converted by -621), an
optional town, name and relation, and gets a sheet of questions and, from the answers, a printable book. Not related to
`/ask` («از راوی بپرس», the narrator): different route, different purpose.

## Questions

- **Fixed bank** (`generalQuestions`): open questions in six themes: خانهٔ کودکی، مدرسه، کار، سفر و کوچ، ملک و خانه،
  روزهای بزرگ. Every one is skippable («نپرس») and can be brought back.
- **From the site's data** (`eventQuestions`): entries of the years of that life, taken from the existing life line
  (`getLifeLine`, `src/server/life/line.ts`: dossier days, timeline lines, Wikidata events). Each question repeats the
  site's own title word for word and asks openly («چیزی به یاد دارید یا شنیده‌اید؟»), never as if the person had been
  there; a «چرا می‌پرسیم» line gives the year, the approximate age and a link to the page and its source.
- **Ranking**: the entry's rank in its year, years when a memory is likely (age 8 to 35), and, strongest, the town's
  name appearing in the title. The site's events carry no coordinates, so "closeness of place" is only this name
  match; the line says so when it applies. At most two per year, none before age 4, twelve in all.
- Sensitive events keep the site's own wording; the page tells the reader to leave painful questions to the elder.

## Privacy

Nothing is sent to the server except the public read of the life line for a birth year. Answers live in
`localStorage` (`ih.elders.v1`), can be saved to one JSON file (`ketab-zendegi.json`), read back (cleaned and
bounded: `unpackFile`) and wiped. Steps (feature `ask-elders`) carry only counts, the decade of birth and booleans.

## Print

`@media print` hides the form and shows a cover, the themes with questions and answers (answers as plain text, with
ruled space when empty) and the list of sources of the historical questions. No audio, no new dependencies.
