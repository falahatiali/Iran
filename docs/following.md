# Following and the anniversary calendar

«دنبال‌شده‌ها» lets a reader follow rulers, dynasties, events, places and provinces, and see the anniversaries they
bring: soonest first on `/following`, in their own calendar app through an `.ics` feed, and (signed in, if reminders
are on) by email on the day. Nothing in it is written for it: every day comes from the site's own sourced data, with
the date as the source writes it and the source's name.

## Where

| URL | what |
|---|---|
| a ruler, dynasty, event, place or province page | «دنبال کردن» (`src/components/following/FollowButton.tsx`) |
| `/following` | upcoming anniversaries (days left, Solar Hijri and Gregorian date, which anniversary, the source), those of the last 30 days, the followed entries with related pages, suggestions, «افزودن به تقویم», the email reminder; `noindex`, not in the sitemap |
| `/calendar/anniversaries.ics` | the site's whole anniversary calendar |
| `/calendar/anniversaries.ics?f=king:reza-shah~event:mashruteh` | the anniversaries of these entries (up to 100 keys, `~`-separated) |

A follow key is `<kind>:<slug>` with kind `king`, `dynasty`, `event`, `place` or `province`
(`src/lib/following/keys.ts`). An unknown or malformed key is dropped, never an error.

## Where the days come from

Only exact days (year, month and day all known) are used:

- **the dossiers' dated entries** (`allDayEntries()` in `src/server/daily/onThisDay.ts`), each told on a ruler or
  event page, with its sources;
- **births and deaths from the Wikidata notables dataset** (`src/data/notables`, CC0) for a featured ruler, joined by
  Wikidata item only. `src/data/following/rulers.wikidata.json` maps each ruler to the item that Wikidata links to the
  English Wikipedia article the dossier already cites; nothing is matched by name. It is built by hand with
  `npx tsx scripts/following-wikidata.ts` (the build never fetches). A few cited articles have no item yet; those
  rulers simply have only their dossier days.

Each kind brings:

| kind | anniversaries |
|---|---|
| ruler | the entries told on its page, plus its Wikidata birth and death (a day both give is kept once, the dossier's) |
| dynasty | the union of its rulers' |
| event | the entries told on its page |
| place | the union of the rulers the place page lists |
| province | the entries that name one of the province's places as a whole word (`mentions` in `src/server/provinces.ts`) |

Dates before 1582 are proleptic Gregorian, as the sources give them; BCE years count with no year zero. 29 February
comes round only in leap years.

## Where the list lives

- **Signed out:** in the browser only, in the shared progress store (`localStorage`, key `iiraan-progress:follows`).
  Nothing is sent anywhere except the list itself, as the input of the public view (`getFollowingView`, a `GET` that
  depends only on its input, so it is cache-safe).
- **Signed in:** also in the account, in the existing `favorites` table with kind `follow` (no migration). On sign-in
  the browser's list and the account's are merged (`syncEntryFollows`); each follow or unfollow goes to both
  (`setEntryFollow`, `POST` with the CSRF token, 240 changes an hour). On sign-out the browser's copy is cleared, so a
  shared computer does not show the last reader's list.

## The calendar feed

`src/server/following/ics.ts` writes RFC 5545:

- one all-day `VEVENT` per day (`DTSTART;VALUE=DATE` in the fixed leap year 2000, `DTEND` the next day),
  `RRULE:FREQ=YEARLY`, `TRANSP:TRANSPARENT`;
- a stable `UID` (`<anniversary id>@<site host>`), so a calendar that refreshes updates rather than duplicates;
- Persian `SUMMARY`, and a `DESCRIPTION` with the date as the source writes it, the source, and the page's link;
- CRLF line ends, lines folded at 75 octets without splitting a UTF-8 character, text escaped;
- `REFRESH-INTERVAL` and `X-PUBLISHED-TTL` of a day.

The feed depends only on its URL: `Cache-Control: public, max-age=3600, s-maxage=21600` (`nitro.config.ts`), and it is
not prerendered. A link with nothing valid in it is an empty, valid calendar.

«افزودن به تقویم» offers the same feed three ways (`src/lib/following/calendarLinks.ts`): `webcal://` (Apple Calendar,
Outlook and most phone calendars subscribe to it), Google Calendar (`calendar.google.com/calendar/r?cid=…`), and a
one-off download. A subscribed feed of followed entries is a snapshot of the list in its link: after following more,
the reader adds it again.

## Email reminder

`«یادآوری سالگردها»`, under the reminders of `docs/retention.md`: off unless `RETENTION_NOTIFICATIONS=on` and email is
on. Only for a signed-in reader, to the account's verified address, switched on `/following` (no confirm mail: the
reader is signed in and the address is theirs). On a day one of their followed entries has an anniversary, the
sender mails them those, each with its source and link; on other days nothing. Every message has the one-click
unsubscribe link. If the account is gone (deleted, or its address changed), the subscription is dropped on the next
send. Telegram is not offered: the Mini App has no site account to read a followed list from.

## Code

| | |
|---|---|
| `src/lib/following/` | keys, the next occurrence and anniversary number, calendar links, the browser store (pure, tested) |
| `src/server/following/anniversaries.ts` | the anniversary index: every followable key's days |
| `src/server/following/catalog.ts` | what can be followed, names, notes, related pages, suggestions |
| `src/server/following/view.ts` | the `/following` view for a list and a day |
| `src/server/following/ics.ts`, `feed.ts`, `feedResponse.ts` | the calendar feed |
| `src/server/following/service.ts` | the account's followed list |
| `src/server/following/reminders.ts` | what the reminder sends one account on one day |
| `src/server/followingApi.ts` | the server functions |
| `src/components/following/` | the button, the page, the calendar card, the reminder card, the sign-in sync |

Tests: `src/**/following/*.test.ts`, `src/server/retention/job.test.ts`, and `e2e/following.spec.ts` (signed out) and
`e2e/following-account.spec.ts` (with an account).
