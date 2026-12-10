# گذرنامهٔ تاریخ (history passport)

A reader collects a **stamp** (مُهر) for each dynasty they actually read, and **badges** (نشان) follow from the stamps.
It works with no account. With an account, the passport follows the reader to every browser.

## URLs

| URL | What it is |
| --- | --- |
| `/passport` | The book: a cover (count, progress bar, share), «مُهر بعدی», one page per era with a slot per dynasty in time order, the daily stamps, rulers read, and the badges. Prerendered. The reader's own state is filled in in the browser. |
| `/passport/s/<n>` | What a shared link opens. It carries **only a count** (0…number of dynasties), with its own card. `noindex`, outside the sitemap (`PRIVATE_PREFIXES`). An invalid count is a 404. |
| `/og/passport/index.jpg`, `/og/passport/<n>.jpg` | Share cards built at build time (`scripts/og.ts` → `passportCards()`). |

The home page shows the return hook under «مسیر تو»: «n مُهر تا نشان …» and the dynasty that brings it closer. No new notifications.

## Earning a stamp (`src/lib/passport/stamps.ts`)

A hit is not enough. `PassportTracker` (in `__root.tsx`) counts the seconds a page is **in front** (visible tab) and the furthest **part of the page seen** (`(scrollY + innerHeight) / scrollHeight`):

| Page | Stamp | Rule |
| --- | --- | --- |
| `/dynasty/<slug>` | `dynasty:<slug>` | 20 s in front **and** 40 % of the page seen |
| `/king/<id>` | `figure:<id>` | the same |
| `/birthday/<MM-DD>` | `birthday` | 8 s in front |
| `/today` | `today` | 8 s in front |
| the daily quiz | `quiz` (any answer), `quiz-week` (a 7-day streak) | from the quiz record |

Earlier reading counts once: on the first load, dossiers already read half way (`iiraan-progress:reading`, `READ_PCT`) and the quiz record become stamps quietly (`backfill.ts`).

## State (`src/lib/passport/state.ts`, `store.ts`)

`localStorage['iiraan-progress:passport'] = { v: 1, stamps: { "<stamp id>": <first earned, ms> } }`

- Always read through `parsePassport`: broken JSON, another version, unknown ids, bad times → dropped (an empty or partial passport, never an error). The next write stores a clean copy.
- At most 1000 stamps. Ids are checked against a strict pattern. Unknown dynasties or rulers are ignored by the views (`inCatalog`).
- `earn` is idempotent (a stamp keeps its first time). `mergeRecords` is a **union that keeps the earliest time**, so merges commute and repeat safely.
- SSR-safe: nothing reads storage on the server; the page renders the empty book and fills in after hydration.

## Badges (`src/lib/passport/badges.ts`)

Declared in one list, evaluated by pure functions, never stored (they follow from the stamps, so a merge cannot disagree with them).

| id | Name | Rule |
| --- | --- | --- |
| `first-stamp` | نخستین مُهر | any 1 dynasty |
| `ancient` | ایران باستان | every dynasty of the ancient era |
| `classical` | دوران کلاسیک | every dynasty of the classical era |
| `pre-islamic` | ایران پیش از اسلام | every dynasty of the ancient and classical eras |
| `medieval-ten` | سده‌های میانه | 10 dynasties of the medieval era |
| `early-modern` | آغاز دوران نو | every dynasty of the early-modern era |
| `modern` | دوران معاصر | every dynasty of the modern era |
| `every-era` | پنج دوران | one dynasty in every era |
| `half-way` | نیمی از راه | half of all dynasties |
| `all-dynasties` | جهانگرد تاریخ ایران | every dynasty |
| `figures-ten` | پرونده‌خوان | 10 ruler dossiers |
| `birthday` | زادروز در تاریخ | the `birthday` stamp |
| `quiz-week` | هفت روز پیاپی | the `quiz-week` stamp |

`nearestBadge` picks the unearned, already-begun badge with the fewest stamps left (the return hook). `nextStamps` (`suggest.ts`) suggests that badge's missing dynasties first, then the next dynasty in time after the latest stamp. A new stamp or badge shows a small notice (`PassportToasts`, `aria-live="polite"`, closes by itself).

## Catalog

`getPassportCatalog` (GET server function, public and cacheable, no per-reader state) returns eras → dynasties (slug, name, years, accent) and ruler names, built from `src/data/dynasties`. The browser loads it lazily, so the dynasty data stays out of the main bundle; `/passport` gets it from its prerendered loader.

## Account sync

- Table `passport_stamps (user_id → users ON DELETE CASCADE, stamp_id, earned_at, PRIMARY KEY (user_id, stamp_id))`, migration **`c0006_passport`** (additive). Both the SQLite and the memory adapters implement `PassportRepository`, covered by the storage contract test (incl. removal with the account).
- `syncPassport` (POST, CSRF-checked, signed-in only): cleans the input (known ids, sane times, ≤ 500 per call, rate-limited) and returns the account's whole passport after a min-time union.
- In the browser (`components/passport/sync.ts`): on sign-in, every local stamp is sent and the account's passport merged back. While signed in, new stamps follow 3 s later (or on `pagehide`). On sign-out, the local copy is cleared, so a shared computer does not show the last reader's passport. An anonymous reader never calls the server.

## Share

The link carries only a number, so nothing about the reader's history leaves the browser. Cards for every count are built at build time.

## Tests

- Unit: `src/lib/passport/*.test.ts`, `src/components/passport/progress.test.ts`, `src/server/passport/*.test.ts`, the storage contract.
- e2e: `e2e/passport.spec.ts` (anonymous: empty book, the reading rule with a fast-forwarded clock, badge notice, daily and quiz stamps, three kinds of corrupted storage, backfill, home hint, share) and `e2e/passport-account.spec.ts` (union on sign-up and sign-in, earliest time kept, sync while signed in, clear on sign-out, no calls when anonymous).
