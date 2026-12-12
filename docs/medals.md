# نشان‌های دودمانی (dynasty medals)

One medal for each of the site's dynasties (47), and two grand medals. A medal has three grades, bronze (مفرغ), silver (سیم) and gold (زر).
Medals are for readers with an account: a guest sees every medal closed, and how many are waiting for them if they sign up.
They are built on the history passport (`docs/passport.md`): the passport's stamps are the raw material, nothing is counted twice.

## URLs

| URL | What it is |
| --- | --- |
| `/medals` | The hall: the two grand medals, then every dynasty's medal in time order under its era, with the reader's standing. Prerendered; the reader's part fills in after mount. In the sitemap. |
| `/medals/<id>` | One medal: the large medal, what it is modelled on, the three grades, the rulers to read, the neighbours in time. `<id>` is the dynasty slug (`achaemenids`) or `grand-ferdowsi` / `grand-cyrus`. `noindex`, outside the sitemap (`PRIVATE_PREFIXES`). Unknown id: 404. |

## The rules (`src/lib/medals/rules.ts`, pure)

For a dynasty with `n` rulers (every ruler of `src/data/dynasties`, not only those with a dossier):

| Grade | What the reader has |
| --- | --- |
| مفرغ bronze | the dynasty's own stamp (`dynasty:<slug>`) |
| سیم silver | bronze, and `min(6, ceil(n / 2))` of the dynasty's ruler stamps (`figure:<id>`) |
| زر gold | bronze, and `min(12, n)` ruler stamps |

A dynasty always asks for at least one ruler for silver and for gold. Ruler stamps alone earn nothing: the dynasty page is the way in.
Grand medals follow from the others: **فردوسی** is bronze or better in every dynasty, **کوروش** is gold in every dynasty.
A stamp needs 20 seconds in front of the reader and two fifths of the page seen (`docs/passport.md`), so a click is not a read.

## The catalog (`src/lib/medals/catalog.ts`)

Hand-written, one place: the id (never renamed), the name, `motif` (the real thing the emblem is modelled on, one sentence with its date or builder), the emblem
and the rim. Medals whose motif is still to be confirmed carry `review: true` (`medalsToReview()`); the list is in the improvement log.
A test checks that every dynasty has exactly one medal.

## Drawing (`src/components/medals`)

No image files. `MedalFrame` draws the rim (by era: merlons, beads, teeth, star, scallop) and the disc; each of the 43 emblems in `emblems*.tsx` is a small function
drawing in three tones of the metal (`--a` light, `--b` middle, `--c` dark; `medals.css` sets them per grade, and a closed medal is dark).
`MedalsTeaser` is a self-contained card for the home page: it draws only the three emblems it shows. It sits on the home page under the almanac («تقویم و ساعت»), after the caravan camp, which it does not touch.

## Storage and sync

- Table `medal_awards (user_id → users ON DELETE CASCADE, medal_id, grade 1..3, awarded_at, seen_at)`, migration **`c0011_medals`** (additive, `IF NOT EXISTS`). Both adapters implement `MedalRepository`
  (`raise` only ever raises a grade, and a raise is unseen again; `markSeen`; `list`; `clear`), covered by the storage contract test.
- `syncMedals` (POST, CSRF-checked, signed-in only) reads the account's passport, works out every medal with the rules above, keeps the highest grades and returns what the account holds.
  The grade is therefore computed on the server from stamps the account already holds; the browser cannot claim a medal.
- `markMedalsSeen` (POST, CSRF-checked) takes ids; unknown ones are ignored.
- `getMedalShelves` (GET, public, cacheable): every dynasty with its rulers' ids, built on the server (`server/medals/shelves.ts`).
- In the browser the passport sync (`components/passport/sync.ts`) calls `refreshMedals()` after it has pushed stamps to the account; `useMedals()` also refreshes once per page for a signed-in reader.
  Signing out clears the medal store, like the passport.

## The unlock (`MedalCeremony`, in `__root`)

A medal the reader has not seen (`seen_at` empty) is shown once: a card rises at the bottom of the screen, the medal turns over like a coin and takes its metal, a ring of light leaves it.
It never covers the page and takes no focus. One at a time, with «و n نشان دیگر»; «باشه» marks it seen, «ببینش» opens its page. With `prefers-reduced-motion` it is still.
No analytics event is sent (adding one is for the owner to decide).

## Contributions (stage two): «پیشنهاد اصلاح» and «نشان بیهقی»

A reader with an account opens `/contribute` (noindex; `?page=/dynasty/elam` fills the page), picks a kind (a correction, an addition, a new source), quotes the text if any, writes the proposal (20 to 2000 characters) and a source.
Limits, per reader: three proposals waiting at once, five in any 24 hours. The page must be a path on this site (never a link, a query, `/admin`, `/account`).

An admin sees them in one tab, `/admin/contributions` (the other admin views are untouched), and accepts or rejects each once, with a note the reader gets. **Accepting records the decision only**: the site's texts live in code, so the change itself is made by a person and reviewed like any other.

Mail, at each step, only when a mail transport is set up (`mailer.name !== 'disabled'`; the same transport as the account mails, so nothing is sent until the owner sets one):
the reader gets a receipt, the admins (`ADMIN_EMAILS`) a heads-up, the reader the decision. Mail failures are logged and never fail the request.

Accepted proposals feed the third grand medal, **«نشان بیهقی»** (bronze 1, silver 5, gold 20 accepted). `syncMedals` counts them with the stamps; the grade logic is `lib/contributions/rules.ts` and `lib/medals/rules.ts`.

Code: `lib/contributions/rules.ts` (pure checks), `server/contributions/{service,mails}.ts`, `server/contributionsApi.ts`, table `contributions` (`c0012_contributions`, additive, goes with the account),
`components/contributions/ContributePage.tsx`, `components/admin/AdminContributions.tsx`. No analytics event is sent.

Not done: a «پیشنهاد اصلاح» link on every dynasty and ruler page (those pages belong to the rewrite in progress); the entry point today is `/contribute`, the medals pages and the account.

## Tests

- Unit: `src/lib/medals/*.test.ts` (rules, text, catalog coverage), `src/lib/contributions/rules.test.ts`, `src/server/medals/service.test.ts` and `src/server/contributions/service.test.ts` (both adapters), the storage contract.
- e2e: `e2e/medals.spec.ts` (the hall and a medal page for a guest, clean hydration of a medal page opened directly, 404, sitemap) and `e2e/medals-account.spec.ts`
  (stamps become medals at sign-up, one unlock at a time and shown once, grades rise, sign-out leaves nothing), `e2e/contribute.spec.ts` (guest, propose, admin accepts, the medal; ordinary reader refused).
