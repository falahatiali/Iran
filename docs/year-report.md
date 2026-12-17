# «کارنامهٔ سال» (`/year`)

A reader's own Solar Hijri year on the site, and a card of it to send. It is shown all year and is at its best
around Nowruz: in the first fortnight of Farvardin it opens on the year that has just ended.

## Where the numbers come from

Everything is counted **in the reader's browser** from what the browser already keeps. Nothing is sent to the
server to make a report, and the server keeps no report.

| Line | Source in the browser | Counted when |
| --- | --- | --- |
| دودمان, فرمانروا | the passport (`iiraan-progress:passport`; merged with the account's stamps for a signed-in reader) | the stamp was first earned in that year |
| صفحهٔ خوانده | the reading shelf (`iiraan-progress:reading`) | last read in that year, at least half way down |
| آزمونک درست | the daily quiz (`ih_quiz_v1`, the newest 60 days only) | the day falls in that year and the answer was right |
| استانِ پیداشده | «کجای ایران؟» (`ih.where.v1`) | the day falls in that year and the province was found |
| روز با تاریخ ایران | all of the above | distinct Tehran days with at least one of them |

A year runs from midnight in Tehran on 1 Farvardin (`yearStart`). The busiest month is the Solar Hijri month with
the most such days. The page says in its own words what it is built from and that the quiz keeps sixty days.

The year's name (`TITLES`: تازه‌رسیده، رهگذر، همسفر، کاروانی، راه‌بلد) comes from a plain score: three per dynasty,
two per ruler, one per page, right quiz answer and found province. The names are the site's own words for its
readers, not historical claims.

## Sharing

A shared report is its numbers in the address: `/year/r/<year.dynasties.figures.pages.quiz.where.days.month>`,
with an optional name (`?n=`). The card (`/card/year/<numbers>/<story|post|square|wide>`) draws the same numbers.
Neither says **which** pages, dynasties or rulers were read. The numbers are the sender's own claim; the shared
page says so. Codes out of range are 404. `/year/r/` is `noindex`, out of the sitemap and never prerendered.

## Steps logged (`year-report`)

`open` (`view` own or shared, `year`, `empty`, `days`, `title`), `pick-year`, `next` (which door), `own-from-shared`,
and the share card's own steps (`card-shown`, `size`, `download`, `share`, `copy`).

## Files

`src/lib/yearReport/model.ts` (pure, tested), `src/lib/og/yearCard.ts`, `src/server/yearReport/cardRender.ts`,
`src/components/yearReport/`, `src/routes/year/`, `src/routes/card/year/`, `e2e/year.spec.ts`.
