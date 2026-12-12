# Return-visit features

Everything around «تولد تو در تاریخ ایران» that gives a reader a reason to come back. The discovery features work for
any visitor, with no account, no session and no cookie of their own; only the reminders collect a contact, and only
the anniversary reminder (for followed entries, `docs/following.md`) needs a site account.

| feature | where | data | stored |
|---|---|---|---|
| birth year | `/birthday/year?y=1365` (`&c=g` for Gregorian) | dossier entries, dated Wikidata events (`src/data/notables`) and dynasty timelines of that year, rulers of that year, the eight most notable Iranians born that year; a thin year adds the nearest sourced years | nothing |
| birthday twin | `/birthday/twin/MM-DD`, card `/og/twin/MM-DD.jpg` | the Wikidata notables' births (`src/data/notables`, built by `scripts/notables.ts`), the most notable first, plus the dossiers' own births; `NOT_A_TWIN` in `src/server/retention/twins.ts` leaves out people known first for an office of the Islamic Republic, its armed forces or clergy (a celebratory line), who stay as facts on the birthday page | nothing |
| compare | `/birthday/compare?p=name~MM-DD\|…` (2–5 people), card `/og/compare/all.jpg` | each day's highlights, as on the birthday page | nothing: the people live in the link only; pages with people are noindex |
| countdown | the birthday page | the next birthday and a sourced teaser from that day | nothing |
| daily quiz | `/quiz` | one askable sourced entry a day; the year is the question | the streak, in the reader's own `localStorage` (`ih_quiz_v1`); with an account the days also go to the account (`docs/games.md`) |
| today | `/today` | `onThisDay` for the reader's Tehran day | nothing |
| birthday reminder | the birthday page, the Mini App | the day's highlights, once a year | a confirmed subscription |
| daily digest | `/today`, the birthday page, the Mini App home | one sourced entry of the day | a confirmed subscription |
| anniversary reminder | `/following`, signed in | the anniversaries of the followed entries that come round today | a subscription to the account's address |

All public reads are `GET` server functions in `src/server/retentionApi.ts` that depend only on their input
(`cacheSafety.test.ts`). The quiz never sends its answer before the pick: `getDailyQuiz` returns the prompt and four
years, `judgeDailyQuiz` returns the verdict for one choice.

## Reminders

Off unless `RETENTION_NOTIFICATIONS=on`; then each channel switches on by itself when it can work:

| variable | default | meaning |
|---|---|---|
| `RETENTION_NOTIFICATIONS` | off | the master switch; off hides every reminder form |
| `RETENTION_EMAIL` | on | email, when a mail transport is configured (`MAIL_TRANSPORT`, `SMTP_*` or `RESEND_API_KEY`, see `docs/accounts.md`) |
| `RETENTION_TELEGRAM` | on | Telegram, when `TELEGRAM_BOT_TOKEN` is set (the Mini App's bot sends the messages) |
| `RETENTION_SCHEDULER` | on | this process sends the due messages |
| `RETENTION_SEND_HOUR` | 9 | the Tehran hour from which the day's messages go out |
| `TELEGRAM_API_BASE` | `https://api.telegram.org` | only for tests |

No new secret: confirm and unsubscribe links are signed with the service secret (`AUTH_SECRET`, or the one generated
once and kept in the comments database).

### Subscribing

- **Email, double opt-in.** The reader gives an address (and, for the birthday, the Solar Hijri day and month they
  already picked). The server mails a signed confirm link valid for 7 days and stores nothing. Opening the link stores
  one row: kind, channel, address, and the day and month for a birthday. Limits: 10 requests an hour per IP, 3 a day
  per address. The answer is the same whether or not the address is already subscribed.
- **Telegram.** Only inside the Mini App: the reader taps the switch, Telegram asks them to let the bot write
  (`requestWriteAccess`), and the server stores the Telegram user id it reads from the signed `initData` (never from
  `initDataUnsafe`). On the web the card links into the Mini App instead.
- **Unsubscribing.** Every message carries a signed one-click link (`/remind/stop?t=…`) that deletes the row; email
  also has `List-Unsubscribe` and `List-Unsubscribe-Post` (RFC 8058). In the Mini App, the same switch turns it off.
  The confirm and unsubscribe pages act from their own script (a POST with the CSRF token), so a mail scanner that
  only fetches the link changes nothing.

- **Anniversary reminder.** Email only, for a signed-in reader, to the account's verified address, switched on and
  off on `/following` (no confirm mail; 20 changes an hour). It cannot be asked for through the public form or a
  confirm link. See `docs/following.md`.

Apart from the anniversary reminder, no step reads or needs a site session. A stale or forged Telegram launch, an expired or edited link: each is a calm
line on the page, never an error.

### Sending

`src/server/retention/job.ts` sends, once the Tehran clock passes `RETENTION_SEND_HOUR`:

- to every daily subscriber, the day's entry (`daily:<Solar Hijri date>`);
- to every birthday subscriber whose Solar Hijri birthday is today, the day's highlights (`birthday:<Solar Hijri
  year>`); on 29 Esfand of a common year, 30 Esfand birthdays too;
- to every anniversary subscriber whose followed entries have an anniversary on today's Gregorian day (in Tehran),
  those anniversaries (`anniversary:<Solar Hijri date>`); nothing on a day with none. A subscription whose account is
  gone is dropped.

`src/server/retention/scheduler.ts` runs it in the app process 30 s after start and then every 5 minutes; Nitro starts
it with the server (`server/plugins/retention.ts`, registered in `vite.config.ts`). No cron and no extra container.

Each message is claimed in `retention_sends` (primary key: subscription and send key) before it is sent, so a
restart, an overlapping run or the second blue/green container never sends it twice. A failed send gives its claim
back and is retried on the next run; a recipient Telegram reports as gone (blocked the bot) is unsubscribed. A crash
between sending and recording loses at most that one message rather than repeating it (at-most-once).

### Admin

`/admin/retention` shows subscriber counts per reminder and channel, and messages sent in the last 24 hours and 30
days. It never shows an address.

## Data and attribution

The birthday twins and the birth year's notables and events come from the site's Wikidata notables dataset (CC0,
`src/data/notables`, built by `scripts/notables.ts`); each person or event cites its Wikidata item and its Persian
Wikipedia article. No images were added.
