# «تقویم و ساعت» (the almanac)

A clock, today's date in three calendars, the day's occasions, a date converter and ten world clocks. On the home page
under the caravan (`AlmanacSection`), and as the page `/calendar` (`AlmanacPage`).

## Where things are

| what | file |
|---|---|
| lunar Hijri of Iran (month lengths, estimate beyond them) | `src/lib/almanac/hijri.ts` |
| three calendars side by side, converter logic | `src/lib/almanac/convert.ts` |
| occasions: official, lunar, festivals, UN/UNESCO, the yearly guide | `src/lib/almanac/occasions.ts` |
| clocks of a zone (Intl), the offset from Tehran | `src/lib/almanac/clock.ts`, `cities.ts` |
| shell on the home page (static, held space) | `src/components/almanac/AlmanacSection.tsx`, `almanac-shell.css` |
| the live part (lazy chunk) | `AlmanacLive.tsx` with `ClockCard`, `MonthGrid`, `DayPanel`, `Converter`, `WorldClocks`, `almanac.css` |
| the shared one-second clock | `useNow.ts` (ticks on the second, sleeps when off screen or the tab is hidden) |
| the page and its route | `AlmanacPage.tsx`, `src/routes/calendar/index.tsx` |

## Rules it keeps

- The prerendered HTML carries no date or time. The live part reads the clock after hydration, so the cached page is
  true every day and there is no hydration mismatch.
- Solar Hijri comes from `data/festivals/calendar.ts` (checked against `Intl` for 1900–2100 in `intl.test.ts`).
- Lunar Hijri follows Iran's calendars, not Umm al-Qura. `MONTHS` in `hijri.ts` is twelve bits a year (three hex digits,
  1 = 30 days) from Muharram 1265 to Ramadan 1448; `KNOWN` is the number of months. A date past the table is marked
  `exact: false` and shown with a star.
- Every occasion names its source (`OCCASION_SOURCES`). Add an occasion only with one.

## When the 1406 calendar is published

Append the month lengths of Ramadan 1448 onward to `MONTHS` (keep it a multiple of 12 months with trailing zero bits
as padding), raise `KNOWN`, add the new month starts to the test in `hijri.test.ts`. The source for month starts is the
official calendar of the Institute of Geophysics, University of Tehran, and `github.com/roozbehp/qamari` (CC0).

## Ideas not built

Prayer times, sunrise and sunset; a link in the header menu and footer; an `.ics` of the year's occasions; an English page.
