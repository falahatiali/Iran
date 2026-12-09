# تولد تو در تاریخ ایران

`/birthday` lets a reader pick a birthday (Solar Hijri by default, Gregorian on a toggle, the year optional) and see
what the site's own, sourced material says about that day. Nothing on the page is generated: every line comes from
a dossier entry, a festival page or the rulers table, each with its source.

## What the reveal shows

| part | from | when |
|---|---|---|
| events of the day | `onThisDay` (dated dossier entries, by Gregorian month-day) | the exact day, or the nearest dated days |
| notables and events of the day | `src/data/notables` (Wikidata, built by `scripts/notables.ts`) | always: every Gregorian day has some |
| festival of the day, next festival | `src/data/festivals` | always (next festival); the banner only on a festival day |
| the month and what its name means | the month's name-day feast page (`name_meaning` and its cites) | always |
| age, days lived, weekday, next birthday | `src/lib/birthday/age.ts` | with a year |
| who reigned in that year | the dynasties and rulers table | with a year, only for years a ruler of a dynasty covers |

Without a year the Gregorian day is approximate («در بیشتر سال‌ها»): the same Solar Hijri day can fall a day apart in
the Gregorian calendar from year to year. Without a year, 30 Esfand is taken from the latest leap year.

Coverage today: of 366 Solar Hijri days, 109 have an exact dated event, 19 are a festival day, 122 have one or the other
(those are in the sitemap; the rest are `noindex`), and every other day shows the nearest dated events.

## Notables and events of the day (Wikidata)

«نامداران و رویدادهای این روز» lists births and deaths of notable Iranians and dated events of Iran's history on the
birthday's Gregorian day, grouped (events, births, deaths), the most notable first (by the number of Wikipedia
editions with an article), at most 12 per group; the heading gives the day's total. Each line links its Persian
Wikipedia article and cites the Wikidata item that states the date.

- **Data**: `src/data/notables/notables.json`, built by hand with `npx tsx scripts/notables.ts` (the build never
  fetches). `NOTABLES_RAW=/path/rows.json` keeps the raw query rows so a re-run only re-cleans.
- **Who**: humans with citizenship of Iran, Pahlavi, Qajar, Safavid or Afsharid Iran or Persia (`NOTABLE_STATES`) with
  at least 5 Wikipedia editions and a Persian article; events whose country, participant or place is one of those,
  with at least 3 editions and a Persian article.
- **Rules** (`src/data/notables/build.ts`, tested): day-precision dates only; a person or event with two different
  dates for the same thing is left out, not guessed; deprecated statements are ignored; Wikidata's astronomical
  years become BCE years (-0329 → 330 BCE); labels and descriptions are re-read from the entity API because the query
  service drops the zero-width non-joiner; event descriptions are not used (they are often another item's); the
  site's spellings apply (e.g. «شاهزاده رضا پهلوی»); never-named names are dropped.
- Wikidata is CC0; only titles and short descriptions are used, with links to the articles. No images.
- The narrative («روایت هوش مصنوعی») gets up to 8 of them as facts (ids `w1`…), so it is richer too.

Coverage with notables: every one of the 366 Solar Hijri days shows at least 5 sourced items of its own (average
13.6, from 0.47 exact items before).

The rulers card deliberately skips the Islamic Republic period (`NO_REIGN_CARD` in `src/server/birthday/day.ts`): a
year in that range shows age, events of the year (if any) and festivals, but no "who reigned" card.

## AI sections

After the sourced sections, two AI sections may load, each in its own frame and only when the AI layer is on:

1. «روایت هوش مصنوعی»: written only from the sourced facts already on the page, each paragraph citing them.
2. «بیشتر از این روز»: more events of the day that the AI writes from its own knowledge, in a dashed amber frame with
   the badge «تولید هوش مصنوعی — تأییدنشده» and a note that they may hold errors and are not part of the site's sourced
   data. It is kept apart from the sourced events, never stored as site data, and never in the share cards or SEO markup.

If AI is off, neither shows. If the story fails, it shows one calm line with a «دوباره امتحان کن» button that asks
again (disabled while the request is in flight; failures are never cached, so it really reaches the provider, within
the usual per-IP limits and circuit breaker); «بیشتر از این روز» shows nothing at all on any
failure, so it appears only when the AI returned valid events. The sourced page is untouched either way. See
`docs/ai.md`.

## Sharing

The share link and card carry only day and month: `/birthday/<MM-DD>` (Solar Hijri) and `/og/birthday/<MM-DD>.jpg`
(366 cards, made by `scripts/og.ts` at build time). The year never leaves the reader's device in a URL.
In the Telegram Mini App the deep link is `startapp=birthday-MMDD` (`birthday` alone opens the picker).

## The lookup log

Each reveal is recorded once through a CSRF-checked POST (`recordBirthdayLookup`) in `birthday_lookups`
(migration `c0003`). Columns: the day as entered and in both calendars; the signed-in user id (set to null if the
account is deleted); the source (`web`, `telegram_miniapp`) and path; the Telegram user id **only** after the server
verified the Mini App's signed launch data; device, OS and browser with versions parsed from the User-Agent and the raw
User-Agent truncated; Accept-Language and the browser's language; time zone and offset; screen size; referrer host; UTM
tags of the landing; `CF-IPCountry`; a keyed hash of the IP (never the IP itself) and a keyed hash of the anonymous
device cookie (for unique visitors); and, if the reader shares, when and how.

Bots (by User-Agent) are not recorded; a visitor or address that sends too many lookups is rate limited.
`BIRTHDAY_LOG=off` turns the log off (staging, load tests). The form says, under the button, that the date and
device details are recorded anonymously for site statistics.

`CF-IPCountry` is trusted as sent: behind Cloudflare it is Cloudflare's; without Cloudflare in front a client could set it.

## The report

`/admin/birthdays` (admin only; the layout checks the session and so does every admin server function, both POST):
totals, unique visitors, today / 7 / 30 days, shared, with a year, signed in; births per Solar Hijri month; the most
entered birthdays; lookups per day; breakdowns by device, OS, browser, source, country, calendar, language, referrer
and `utm_source`; the newest lookups with paging; and a CSV of everything (formula-safe cells).

## Deploying

- The `/birthday/*` pages are public and cacheable; the log goes through POST, so a CDN cache does not lose lookups.
  After deploying, purge the Cloudflare cache for `/birthday*` and `/og/birthday/*` so the new pages and cards show.
- The report needs `ADMIN_EMAILS` to name the admin account.
- Screenshots (not CI): `scripts/birthday-shots.ts`, its header says how to run it.
