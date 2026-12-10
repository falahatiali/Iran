# تولد تو در تاریخ ایران: «شناسنامهٔ تاریخی روز تو»

`/birthday` lets a reader pick a birthday (Solar Hijri by default, Gregorian on a toggle, the year optional) and see
the day's «شناسنامهٔ تاریخی»: what the site's own, sourced material says about that day. Nothing on the page is
generated: every line comes from a dossier entry, a festival page, the rulers table, the ancient day names or Wikidata,
each with its source. There is no AI section (removed 2026-12-10: it made factual errors; see «The story» below).

## What the page shows, in order

| part | from | when |
|---|---|---|
| the day in three calendars | Solar Hijri, Gregorian, lunar Hijri (`hijriLunar`, arithmetic, marked «تقریبی») | lunar only with a year |
| the ancient day name, its meaning, its feast | `src/data/calendar/ancientDays.ts` (30 names, Avestan form, sources) | always; the 31st has none |
| «روایت روز تو» | `src/lib/birthday/story.ts`: at most 4 sentences from a fixed template, each linked to an item on the page | always |
| age, days lived, weekday, next birthday | `src/lib/birthday/age.ts` | with a year |
| the month: meaning, feast, next festival, a verse | the month's feast page (`name_meaning`, cites); the month's verse (`src/data/calendar/monthVerses.ts`) | always, all twelve months |
| «هم‌روزهای تو» (births) | dossier births and Wikidata notables, most notable first | always: every day has its own |
| «در همین روز» (events) | dated dossier entries and Wikidata events, by importance (`importance.ts`, tested) | the exact day, else the nearest |
| «لحظهٔ شگفت» | `src/server/birthday/wonder.ts`: years since Cyrus took Babylon (539 BCE, sourced), no year 0 | always |
| who reigned in that year | the dynasties and rulers table | with a year, only for years a ruler of a dynasty covers |
| «یادشان گرامی» (deaths) | the same sources, folded (`<details>`) | when there are any on that very day |

**Dates**: from 1800 on (`MODERN_FROM` in `src/server/birthday/items.ts`) an item matches by its Solar Hijri day and shows
the Solar Hijri date; older items match by their Gregorian day and show it with «م» / «پ.م». A date that is a span, a
pair of Old/New Style dates or a date in another calendar (`isSingleDay` in `src/lib/daily/parseDate.ts`, kept on each
entry as `exactDay`) is never shown as one exact day: not here, not in «امروز در تاریخ» (`/today`), not in the
anniversary calendar. Such an entry keeps its year, for what needs only the year (the year page, «لحظهٔ شگفت»). Items from the days around (up to 3 days) carry the chip «نزدیک روز تو» and fill in only
when the day itself is thin (fewer than 4 births, or no events). All numbers are in Persian digits.

**Importance** (`src/lib/birthday/importance.ts`): a dossier entry scores 70 + 10 per source (up to 3); a Wikidata item
scores its number of Wikipedia editions; trivia (firsts of a brand, sports results, the like; `TRIVIA`) scores at most
1 and is never pulled in from a nearby day. A site entry wins over a Wikidata item for the same thing on the same date.

**The ancient day name**: day *n* of a Solar Hijri month takes the *n*-th of the 30 names, the same rule the site's
festival calendar follows (Mehregan 16 Mehr, Abangan 10 Aban); when the day's name is the month's name, the day is the
month's feast (in Dey: days 1, 8, 15 and 23). The ancient months had 30 days, so the 31st has no name and the page says
so plainly («بی‌نام»); 30 Esfand is انارام. Today's Zoroastrian calendars (Shahanshahi, Qadimi, Fasli) count days
differently; the page says this in «این نام‌ها از کجاست؟». Sources: Encyclopaedia Iranica «Calendars i», and the
Wikipedia articles on the Zoroastrian calendar (after Boyce 1982) and the Amesha Spentas.

Without a year the Gregorian day is approximate («در بیشتر سال‌ها»): the same Solar Hijri day can fall a day apart in
the Gregorian calendar from year to year. Without a year, 30 Esfand is taken from the latest leap year.

Coverage (2026-12-10): all 366 days have at least one birth on that very day (average 13.5 exact items a day), 265
have an exact event, 354 a death; 15 days are a month's name-day feast, 6 days (the 31sts) have no ancient name. Every
day has something of its own, so all 366 are in the sitemap (`indexableBirthdayKeys`, `hasOwnDay`).

## Notables and events of the day (Wikidata)

- **Data**: `src/data/notables/notables.json`, built by hand with `npx tsx scripts/notables.ts` (the build never
  fetches). `NOTABLES_RAW=/path/rows.json` keeps the raw query rows so a re-run only re-cleans.
- **Who**: humans with citizenship of Iran, Pahlavi, Qajar, Safavid or Afsharid Iran or Persia (`NOTABLE_STATES`) with
  at least 5 Wikipedia editions and a Persian article; events whose country, participant or place is one of those,
  with at least 3 editions and a Persian article. Project pages (namespaced titles such as «ویکی‌پدیا:…») are skipped.
- **Rules** (`src/data/notables/build.ts`, tested): day-precision dates only; a person or event with two different
  dates for the same thing is left out, not guessed; deprecated statements are ignored; Wikidata's astronomical
  years become BCE years (-0329 → 330 BCE); labels and descriptions are re-read from the entity API because the query
  service drops the zero-width non-joiner; event descriptions are not used (they are often another item's); the
  site's spellings apply (e.g. «شاهزاده رضا پهلوی»); never-named names are dropped.
- Wikidata is CC0; only titles and short descriptions are used, with links to the articles.

## Portraits (births)

`scripts/portraits.ts` (run by hand) takes, for every person the 366 pages show, the Commons picture Wikidata names (P18),
keeps it only if its licence is CC0, public domain, CC BY or CC BY-SA (`isFree`, tested; never NC, ND, GFDL-only or fair
use), and saves a 112 px square webp thumbnail (about 3 KB) as `public/portraits/<Q>.webp`. They are local copies on
purpose: no reader's browser calls Wikimedia (faster and private on any network, and the CSP stays `'self'`). The credit
(author, licence, Commons page) is in `src/data/portraits/portraits.json` and `public/portraits/CREDITS.txt`, which
`public/media/ATTRIBUTION.txt` points to. On the page a portrait is lazy-loaded and has a «©» button: hover shows the
credit, a tap opens it (author, licence, links to the Commons page and the licence). A person with no free picture
keeps the monogram. Dossier births (kings) have no portrait here.

## Month verses

One verse per month (`src/data/calendar/monthVerses.json`, written by `scripts/extract-ganjoor-month-verses.py`): the
couplet is read from the Ganjoor API word for word, and the script stops, writing nothing, if a poem or couplet is not
found. Each has the poem's ganjoor.net link and a reason (`why`: the month's name or its festival is in the couplet,
which a test checks).

The rulers card deliberately skips the Islamic Republic period (`NO_REIGN_CARD` in `src/server/birthday/day.ts`): a
year in that range shows age, events of the year (if any) and festivals, but no "who reigned" card.

## The story

«روایت روز تو» is at most four plain sentences, built by `storyLines` from a fixed template: the ancient day (and its
feast), the first person born on that very day, the first event on that very day, and the wonder. Each sentence is a
link to the item it comes from. Nothing is written by an AI. The AI layer (`src/server/ai`) is kept for a later,
separate feature; no page uses it now.

## Sharing

- **Cards** (`/card/birthday/<MM-DD>/<size>`, `size` = `story` 1080×1920, `post` 1080×1350, `x` 1200×675): drawn on
  request by `src/server/birthday/cardRender.ts` with resvg and the fonts in `scripts/og/fonts` (Vazirmatn, embedded,
  so the card looks the same everywhere). One big line («من آبان‌روزم»), the feast or the meaning of the day, the most
  notable twin of that very day, the date; a faint girih lattice; iiraan.com/birthday. The SVG is
  `src/lib/og/dayCard.ts`, the words `src/lib/birthday/cardText.ts` (both pure, tested).
- **A name** (`?n=`) is optional and cleaned by `cleanName` (`src/lib/birthday/cardName.ts`): Persian or Latin letters,
  marks, ZWNJ and spaces only, at most 24 characters; everything else is dropped. Cards without a name are kept in
  memory; at most two cards are drawn at a time, and when busy or on any error the route redirects (302) to the day's
  prebuilt card. `@resvg/resvg-js` is a runtime dependency for this (native; never bundled, see `vite.config.ts`).
- **«هم‌روز با …»** on a card names the most notable person of that very day who is known for culture, science, art or sport:
  never one known mainly for a political, official, military, royal or clerical role, and never one with no
  description (`cardTwin`, `isPolitical` in `src/lib/birthday/political.ts`, tested).
- **The card page** `/birthday/card/<MM-DD>?n=…` shows the card and leads to the day and to the reader's own; its
  og:image and twitter:image are the X-size card with the same name, so a shared link previews the card itself. It is
  `noindex` and never prerendered.
- **The share bar**: the name, the size, a live preview; «هم‌رسانی» hands the image file itself to the system share
  sheet where it takes files (the link otherwise); «ذخیرهٔ تصویر» downloads it; Telegram and «رونوشت پیوند کارت» share the
  card page. The method is noted on the lookup (`SHARE_METHODS`: web_share, copy, telegram, save).
- The link-preview card of each day page is `/og/birthday/<MM-DD>.jpg` (366 cards, `scripts/og.ts` at build time, with
  the same words as the share card). The year never leaves the reader's device in a URL or on a card.
- In the Telegram Mini App the deep link is `startapp=birthday-MMDD` (`birthday` alone opens the picker).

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
  After deploying, purge the Cloudflare cache for `/birthday*`, `/og/birthday/*` and `/card/birthday/*` so the new
  pages and cards show.
- The report needs `ADMIN_EMAILS` to name the admin account.
- Screenshots (not CI): `scripts/birthday-shots.ts`, its header says how to run it.
