# Improvement log

A running record of substantial product and research work. Older infrastructure notes live in git history.


## 2026-12-31 — «نقشه‌بازی»: the end of a round, «ایرانِ من», a line about each place, the ten of the day, a friend's round (`/mapgame`)

- The end of a round lists what was missed, the record of that kind and the nearest goal, with one large button: a make-up round from the missed places and their neighbours.
- «ایرانِ من»: provinces and counties found at the first tap are coloured in three levels; kept in the browser. «این بخش را قوی کن» starts a round from the weakest part.
- One line about the place after an answer, generated from the site's own province notes, census figures and heritage records (`scripts/mapgame-facts.ts`), loaded as its own chunk.
- «ده پرسش امروز» from the Tehran date, the same for everyone, shared as squares; a link that sends a friend the same ten questions and compares results.
- No schema change. None of the new rounds sends a score. Not built: account copy of the map, daily percentile.
- Tests: `src/lib/mapgame/base.test.ts`, `e2e/mapgame-base.spec.ts`. See `docs/mapgame.md`.

## 2026-12-31 — «نقشه‌بازی»: the feel of a tap, the teasing map, invented names and «ایرانِ بی‌پایان» (`/mapgame`)

- Every mode: a ring and a rising note for a right tap, a shake and a low note for a wrong one, a hint with the distance and the direction, a faint mark on a twice-missed place until the round ends, and a sound switch kept in the browser. Sounds are WebAudio notes, no file.
- «نقشهٔ بی‌رحم»: 39 fixed lines chosen by the real mistake (far, near, in the sea, across the border, a port put in the desert) and kind ones for a near miss or answers in a row.
- «مگه داریم؟»: 66 invented names; a switch adds three to a round, which then is practice. «ایرانِ بی‌پایان»: three lives, harder questions, a new rule every five right answers (invisible borders, flood, sand cloud, scorched provinces) and a boss at every tenth question; best run in the browser, result card drawn in the browser.
- The public table is untouched: practice rounds and endless runs are reported without a score, which the table does not read.
- Tests: `src/lib/mapgame/thrill.test.ts` (distance, direction, seas and desert, lines, invented names against every list of the game, all rules of the endless game), a table test in `src/server/leaderboard/service.test.ts`, `e2e/mapgame-thrill.spec.ts`. See `docs/mapgame.md`.

## 2026-12-31 — «شعر پنهان در نام تو»

- `/name-poem`: acrostic of real Hafez openings with ghazal numbers; see `docs/name-poem.md`.

## 2026-12-31 — «ابجدیار»

- `/abjad`: letter-by-letter abjad sums and a chronogram check; table and examples from Iranica's ABJAD article, our own counting conventions labelled as such. See `docs/abjad.md`.

## 2026-12-31 — «میان من و تو»

- `/between`: two towns, straight-line distance, midpoint, nearest town; the link carries the pick. See `docs/between.md`.

## 2026-12-31 — «عروسی در هفت اقلیم»

- `/weddings` and one page per region (Shiraz, Isfahan, Kurdistan, Khorasan, Gilan, Baluchistan, Owrazan), customs by stage, a two-region comparison. Each custom carries a source label, a link and a locator; only written sources (three Iranica articles) today; gaps and the thin Baluch entry are stated. See `docs/weddings.md`.

## 2026-12-31 — Menus tidied

- A menu section shows seven choices at once; the rest wait behind «بیشتر (N)» (header panels and phone sheet; nothing removed). Fresh pages first, three at most.
- The «تازه» mark is fed from «تازه‌ها»: `scripts/menu-fresh.ts` (run in `npm run build`) writes `src/data/menuFresh.ts`, measured from the newest entry (5 days); a menu test fails if the committed file is stale.
- Plainer section names; site search finds every «کاوش» page by name (seven added). Caravanserai scene, admin and home weight untouched. Screenshots `menu-before-*.png`, `menu-after-*.png`.


## 2026-12-31 — «خانه و حریم» (`/house`)

- Four walks through a simplified courtyard-house plan, each step cited to two Iranica articles (andarun, bādgīr); honest label for the plan and a closing paragraph on class and region. See `docs/house.md`.

## 2026-12-31 — «سفرنامهٔ ناصرخسرو» as an illustrated book (`/library/safarnameh`)

- All 100 sections from Ganjoor, stored once (`src/data/safarnameh/sections/<n>.json`, one small file a section) and shared with «نامه می‌رسد»; a map beside the text draws the route read so far and walks a small caravan (CSS only, the home scene untouched); places only where the section names them, with the source of each coordinate; doubtful places marked and left off the line; own line vignettes. See `docs/safarnameh-book.md`.
- Tests: gazetteer against the text and the site's city data, route-so-far, reading position, meta descriptions for all sections; `e2e/safarnameh-book.spec.ts`.

## 2026-12-31 — «طومار خاندان" (`/family-scroll`) and the shared keepsake module

- New `/family-scroll`: a private family tree drawn as an SVG scroll, generations top to bottom, with the ruler (or the dynasty, for the Islamic Republic) of the site's own data beside each birth year, linked. Years are Solar Hijri; the history column converts by adding 621, said on the page.
- The private-keepsake pieces of «از خودش بپرس» (localStorage read/write, a file envelope with a `kind`, the size limit, saving a file) now live once in `src/lib/keepsake/store.ts`, used by both pages; the elders page behaves as before. The town search of «چهار گوشهٔ من» (`catalogOf`) is shared too.
- Nothing is stored on a server and no name is sent anywhere; the only steps are anonymous (`family-scroll`: open, add, png, svg, print, export, import).
- Tests: `lib/keepsake/store.test.ts`, `lib/family/model.test.ts` (cleaning, cycles, generations, problems, reigns, layout); Playwright `e2e/family-scroll.spec.ts`. See `docs/family-scroll.md`.

## 2026-12-27 — Membership, step 3: «رأی اعضا» on the next weekly piece (branch, not merged)

**Done in this pass**

- `/weekly` ends with a poll: «پروندهٔ بعدی دربارهٔ چه باشد؟». Everyone sees the options and the count; a member taps one to vote and may change it until the poll's last day (Tehran); a guest is pointed to sign-up. The poll and its options are in `src/server/weekly/pieces.ts` (`WEEKLY_POLL`; `null` hides it); each option is a question a sourced page of the site already answers.
- Table `poll_votes` (migration `c0050_poll_votes`, additive): one vote per member per poll. Step `weekly` / `vote`.
- Tests: `src/lib/weekly.test.ts`, the service test, the storage contract (three adapters), `e2e/weekly.spec.ts`.

**Not built from step 3**: the weekly personal letter by email (needs a mail provider and the owner's decision on consent).

## 2026-12-27 — Membership, step 3: the certificate of «هفت روز با ایران» (branch, not merged)

**Done in this pass**

- `/course`: once all seven days are marked, a member gets a certificate with their name, the day they finished (kept on the account and never moved; table `course_done`, migration `c0049_course`, additive) and their member number, to print (only the sheet prints) or send. A guest sees a sample behind the wall (door `course-certificate`, switchable in `/admin/gates`).
- Badge «دانش‌آموخته» on the profile. The days are the reader's own word, as on the course page itself.
- Tests: the service test, the storage contract (three adapters), `e2e/course-certificate.spec.ts`.

## 2026-12-27 — Membership, step 3: «دعوت دوستان» (branch, not merged)

**Done in this pass**

- Every member has an invitation link, `/invite/<member number>`, on a card in the panel («دوستانت را بیاور») with a share button, the count of friends and the way to the badge.
- The invitation page says who invited (the name only when that member's profile is public), what an account gives, and remembers the invitation in the browser for 30 days. After the friend signs in, the browser tells the server once (`claimInvite`); the server counts it only for an account younger than 7 days, never for oneself, never for a host who joined later, once per guest. Only guests with a proven address and not blocked are counted.
- Three friends earn the badge «میزبان» on the profile. Rules: `src/lib/invite.ts`; table `invites` (migration `c0048_invites`, additive).
- Steps: `invite` / `open`, `click`, `joined`, `share`.
- Tests: `src/lib/invite.test.ts`, the service test, the storage contract (three adapters), `e2e/invite.spec.ts` (two browsers).

## 2026-12-27 — Membership, step 2: «از راوی بپرس» (branch, not merged)

**Done in this pass**

- `/ask`: a member writes a question and is shown the passages of the site's own sourced pages that fit it, word for word, each with a link to its page and section. Nothing is composed and no AI is called: the site's rule is that no machine states a fact (`docs/ai.md`). A question the texts do not answer gets a plain "nothing found".
- Rules, pure: `src/lib/narrator.ts` (Persian-aware words, a few same-meaning groups, ranking, at most three passages and two per page). Corpus: `src/server/narrator/corpus.ts`, the evidence layer of the featured ruler pages and the short lives of rulers and dynasties (879 passages today); not the site's own reading.
- Door `narrator` in `/admin/gates` (closed to guests by default). A member has 30 questions a day; questions are kept without the asker's name in the admin's list (table `narrator_questions`, migration `c0047_narrator`, additive), newest 2000. The admin's page lists them and marks the ones that found nothing: they name the pages readers miss.
- Tests: `src/lib/narrator.test.ts` (with the real corpus), the service test, the storage contract (three adapters), `e2e/narrator.spec.ts`.

**Open for the owner**: widening the corpus (events, cities, the library); whether an AI may later pick among passages (never write).

## 2026-12-27 — Membership, step 2: «پروندهٔ هفته» (branch, not merged)

**Done in this pass**

- `/weekly` and `/weekly/<slug>`: one piece a week. A member reads it from its day of release; seven days later it opens to everyone. Rules in `src/lib/weekly.ts`; the pieces in `src/server/weekly/pieces.ts` (server only, so the words of a piece in its members' week are not in the page or its script).
- The pages are answered at request time (not prerendered), the same for every visitor: the lead always, the words only once the piece is public; until then the page is `noindex`. A member's browser asks for the words with a POST (`readWeeklyEarly`).
- A new door `weekly-early` in `/admin/gates` (on by default): switched off, every released piece is open to all at once.
- First piece: «کوروش چگونه مرد؟ چهار روایت و یک سال», release 2026-12-28. Every sentence restates the sourced «مرگ» section of `/king/cyrus-ii`; it adds no fact of its own.
- Links: the header's panel, the phone's list, `/explore`. Steps `weekly` / `open`, `read`.
- Tests: `src/lib/weekly.test.ts`, the service test, `e2e/weekly.spec.ts` (test pieces with moving dates: `WEEKLY_TEST_PIECES=1`, set only by `e2e/accounts.ts`).

**Open for the owner**: who writes the piece each week, and its topics; the pages are not in the sitemap yet.

## 2026-12-26 — Membership, step 2: «دفتر من» on the account (branch, not merged)

**Done in this pass**

- A member's underlined sentences now live on the account (table `notebook_notes`, migration `c0046_notebook`, additive; SQLite and PostgreSQL). On sign-in the browser's notes join the account's and the account's come back; a change is sent a few seconds later; on sign-out the browser's copy is cleared. A guest's notebook stays in the browser as before and nothing is sent.
- The rules are pure (`src/lib/notebook/sync.ts`): the later review wins, a removal leaves a mark so the line does not come back from another browser (marks are forgotten after 180 days), newest 300 lines are kept. A note whose id does not match its path and words is dropped.
- Server: `syncNotebook` in `src/server/membership/service.ts` (POST, CSRF, signed-in only, 120 writes an hour). Browser: `src/components/notebook/sync.ts`, started beside the games' sync.
- The page says where the notebook is kept: in this browser for a guest, on the account for a member.
- Tests: `src/lib/notebook/sync.test.ts`, the service test, the storage contract (three adapters), `e2e/notebook-account.spec.ts` (two browsers).

**Not built yet from the step-2 list**: the weekly special piece, «از راوی بپرس».

## 2026-12-26 — A table for every game: wins give, losses take (branch, not merged)

**Done in this pass**

- One table per game (`nard`, `dooz`, `moshaereh`, `chistan`, `quiz`, `order`, `mapgame`) on its own page, with «این هفته» and «همیشه», first names only (a three-digit tag when two names collide), the reader's own row marked, and a hall of all games on `/games`. Rules and sources in `docs/leaderboards.md`.
- Arena losses now take points (−4 against a person, −2/−1/0 against the computer, at most −12 a day per game); migration `c0043_arena_loss_points` gives old losses the same value.
- Riddle and quiz points are judged again on the server; browser-only games are capped per day.
- The Ganjnameh hall shows only a first name now (it used to fall back to the account's whole display name or username).

**Not verified**

- Never seen on the live site or with real data; screenshots use test data. The migration was run on SQLite only, not on the live Postgres.

**Open for the owner:** a privacy line for the tables in `/about`; whether readers may hide from them.


## 2026-12-26 — Membership, step 2: «ویژهٔ اعضا» wall, admin switches, «دفتر فال» (branch, not merged)

**Done in this pass**

- `src/lib/gates.ts`: the list of members-only doors (`fal-diary`, `notebook`, `year-report`), each with its label, pitch, perks and default. `MemberGate` / `MemberWall` (`src/components/join/MemberGate.tsx`) is the one wall of the site: a faded preview, what an account gives, Google in one tap (when configured), sign-up and sign-in, all returning to the same page.
- `/admin/gates` («ویژهٔ اعضا», right `content.manage`): a switch per door. Table `member_gates` keeps the choice; the doors' state travels with `getMe`, so no page makes an extra request. Defaults: the fal diary closed to guests, «دفتر من» and «کارنامهٔ سال» open.
- «دفتر فال» on `/library/hafez`: a member's draws are kept on the account (table `fal_draws`, newest 200, 40 a day) and listed with the date and the ghazal's first line. While the door is closed a guest has one fal a day; the second one shows the wall.
- Migration `c0041_member_gates` (additive; SQLite and PostgreSQL).
- Steps: `join` / `shown`, `click`, `signed-in` with `why=wall-<door>`; `fal` / `draw`.
- Tests: `src/lib/gates.test.ts`, `src/server/membership/service.test.ts`, the storage contract (three adapters), `e2e/member-gates.spec.ts`.

**Not built yet from the step-2 list**: highlights saved to the account, weekly league (needs scores the server can verify), the weekly special piece, «از راوی بپرس».

**Open for the owner**: which further parts should become members-only.
## 2026-12-26 — The caravan on every page: the strip, the arrival, the fire lit by reading (branch, not merged)

**Done in this pass**

- `src/components/caravan/CaravanCompanion.tsx` (loaded when the page is idle, only on reading pages and list stops): a slim strip hung under the header on a stop of the reader's path («منزل ۲ از ۹», filling as the page is read, sealed half-way down, the next stop one tap away, can be put away for the sitting), and a card at the end of the page: the arrival with its seal, the road in dots, the next stop and the days of the fire. Another reading page points back to the road; a reader with no path is invited on a page that is a stop and can set out there.
- `src/lib/home/companion.ts`: the rules, pure. Today's fire is now lit by reading any page (before, only by opening the home page); a list stop counts once the reader stayed on it. A passer-by with no caravan is never turned into a traveller.
- A seal is now earned by reading, not by scrolling: the end of the text reached and the page open for a fair time by its length (`sealTime`: a quarter of an unhurried reading, 20 seconds to 2 minutes). Earned seals are kept in the journey (`sealed`, synced with the account); pages read under the older half-page rule keep their seal (`SEAL_SINCE`, `adoptSeals`). A reader who rushes to the end is told so, kindly.
- A stop begun and left comes before a new one («نیمه‌خوانده · ۲۵٪»), and on that page one tap goes back to the place it was left.
- Every stop says in one sentence why it comes here on the road (`why` in `src/lib/home/caravanPaths.ts`, 25 sentences; each restates a well-known fact of the page it points to and should be read once by the owner).
- Steps `caravan` / `join`, `arrive`, `next`, `road-end` are logged for the admin (`src/lib/funnels.ts`).
- The night camp on the home page is untouched.

**Verified**: unit tests (`src/lib/home/companion.test.ts`, 10) and the whole unit suite (1849); in the browser on phone and desktop `e2e/caravan-companion.spec.ts` together with `e2e/home.spec.ts` and `e2e/caravan-account.spec.ts` (38 passed); lint, typecheck, Persian check.

- The first page of a path is a stop like the others: the story and question on the home page no longer seal it; a journey begun before this keeps that seal (`firstStop.byReading`).

**Verified also**: the full e2e suite once on the branch before main was merged in: 557 passed, 5 skipped; 18 failed only on pages that load outside resources the test sandbox blocks (wave pages, luminaries, monuments), none of them touched here.

**Not verified**: the strip on every kind of page (seen on ruler and province pages); the full e2e suite after merging main.


## 2026-12-26 — Membership, step 1: «مُهرت را نگه دار», member number, founder seal (branch, not merged)

**Done in this pass**

- `src/components/join/` and `src/lib/join.ts`: a guest who has just earned a stamp, solved the day's riddle or reached three quiz days in a row is offered, once, to keep it on an account. One tap goes to Google (when it is switched on) and returns to the same page; the other way is the sign-up page. A closed offer rests a week, a passed one a day; the account pages, the panel, the admin and the Mini App are never interrupted. No reading page asks for sign-in.
- Member number («عضو شمارهٔ …») on `/me` and on the public profile as «کارت عضویت», with the founder's seal and the badge «بنیان‌گذار» for the first thousand accounts. The number is the account's own number, so it never changes.
- Admin «قدم‌ها»: the road `join` (`shown`, `click`, `signed-in`, and `close` beside it) with the reason and the way (Google or email) as props; `member-card` / `share`.
- Docs: `docs/accounts.md` (section «Asking a guest to join»).
- Tests: `src/lib/join.test.ts` (7), `e2e/join.spec.ts`, `e2e/member-card.spec.ts`.

**Not verified**: the Google button of the offer against real Google (the test server has no Google keys; the link and the return path are the ones the sign-in page already uses).


## 2026-12-26 — Monitoring and tracing: OpenObserve, Vector, traces, metrics, alerts (branch, not merged)

**Done in this pass**

- `src/server/observability/`: a small OTLP/JSON sender and the telemetry (a trace per request, a child span per SQL statement on SQLite and Postgres, request and query metrics, process gauges, the server's log lines with trace ids). Plugin `server/plugins/observability.ts`, registered in `vite.config.ts`; off unless `OTEL_ENABLED=on`.
- `docker-compose.obs.yml` (OpenObserve pinned to v0.14.7 and Vector, memory-capped, 14 days of data) and `deploy/observability/vector.yaml` (host, Postgres, an outside check of `/healthz`); Docker container logs are an opt-in extra (`docker-compose.obs-docker.yml`, `docker-logs.yaml`) because they need the Docker socket.
- `scripts/observability/setup-alerts.sh`: ten alert rules (site down, errors, 5xx, slow pages, slow queries, disk, memory, process memory, event loop, Postgres).
- `docs/observability.md`: the how-to, the privacy statement and the server steps.
- Tests: `src/server/observability/observability.test.ts` (17).

**Verified**: the built server ran against a real OpenObserve and its traces (with database children), metrics and logs arrived; Vector's host metrics and uptime events arrived; an alert fired a webhook.

**Postgres numbers** come from the site (`pgStats.ts`, tested on Postgres 18.7), because Vector's `postgresql_metrics` fails on Postgres 17/18.

**Not verified**: Docker logs (opt-in); OpenObserve newer than v0.14.7; the cost in CPU under real traffic.

**Open for the owner:** the server steps in `docs/observability.md` (env lines, `docker-compose -p iran-obs ... up -d`, where alerts should go).


## 2026-12-25 — «هفت خاندان بزرگ ایران»: a landing page and seven house pages (`/houses`)

**Done in this pass**

- `/houses`: the story from Darius's six companions to the mountains of Tabaristan, a map of the seats, seven cards with an evidence badge each, where a great house's power came from, four differing lists of the «seven», «نگاه ما», sources.
- `/houses/<slug>` for Suren, Karen, Mihran, Ispahbudhan, Varaz, Spandiyadh and Zik: sections labelled «سند» or «افسانه و تبارنامه», people, dated lines, «آنچه نمی‌دانیم», «نگاه ما», «امروز», credited photos, numbered sources that say whether each text was read or is cited through another work.
- 19 free photos (Commons, licence and author read from each file page), webp, 1.7 MB in all, listed in `public/media/houses/ATTRIBUTION.txt`.
- Reachable from the «تاریخ» menu, search, `/explore`, the sitemap (own section `houses`) and the reading progress labels. Steps `houses` / `open`, `house`, `read-end` are logged for the admin.
- Tests: `src/data/houses/houses.test.ts` (every claim has a known source, layers present, photos are local and credited) and `e2e/houses.spec.ts`.
- `docs/houses.md`: rules, what was read and what was not, the gaps.

**Decisions**

- The research note this started from came from Wikipedia. It was rechecked against nine Encyclopaedia Iranica entries and five ancient authors; what could not be checked is marked on the page instead of removed or asserted.
- Emblems are the site's own line drawings and are captioned as such everywhere they are shown large. No banner of these houses is attested.
- Varaz has no dot on the map: no source for its seat was found.
- Thin houses (Varaz, Spandiyadh, Zik) get short pages.

**Not verified**

- Pourshariati 2008, Gyselen 2008, Lukonin, Christensen, Ṭabari, Dinavari and Movses were not read; they are cited through Iranica or Wikipedia and shown as «از راه منبعی دیگر».
- The Avesta passage behind the boar as a form of Verethragna was not opened.

**Owner:** saw the screenshots and approved the move to main on 2026-12-25.


## 2026-12-25 — The visit log keeps guests 90 days and members 400, and its numbers stay

- `housekeeping` now forgets a guest's raw log rows after 90 days and a signed-in reader's after 400 (before: everyone 400). The windows can be set on the server with `LOG_KEEP_GUEST_DAYS` and `LOG_KEEP_MEMBER_DAYS`.
- Rows are summed per day and page (`page_daily`) and per day and step (`feature_daily`) in the same transaction that deletes them (migration `c0038_log_rollups`, both engines). The site totals, the day charts, the page list, a page's numbers and «قدم‌ها» read the raw rows and the sums together.
- Tests on SQLite, memory and PostgreSQL: every one of those reports is read before and after pruning and must be equal; a second pass changes nothing; a member's rows of the same day stay; the windows from the environment and what is refused.
- Limits, also written on the admin page: for guests older than 90 days there is no visit-by-visit view, no flow, hour, device or referrer chart and no audience breakdown. Partitions, batched writes and windows for the five small tables are not built (reasons in `docs/data-architecture.md`, section 4).
- On the live site nothing is deleted yet: the log starts in December 2026, so the first guest rows reach 90 days in March 2027.

## 2026-12-25 — The site's container drops every capability

- `docker-compose.prod.yml`: `cap_drop: ALL` and `no-new-privileges`. Checked on the published image with a fresh volume: it migrates, seeds and answers healthy with an empty capability set.
- Read of the file found no published port, a non-root user, secrets only on the server and limits on memory, CPU and log size. Still open: a read-only root file system (needs a test of what the start writes), and whether the server's port 443 accepts only Cloudflare (a server setting, not visible from here).

## 2026-12-25 — Production moved to PostgreSQL

- Merged to `main` and deployed with the site still on SQLite. A first CI run failed: the `pg` driver had been pulled into the browser bundle and the duel, cup, nard, dooz and moshaereh pages broke. The driver is now loaded on demand inside `src/server/db/pg.ts`, with a test that guards it.
- The move was rehearsed inside the published image, then run by the owner on the server. Rehearsal and real run gave the same result: readers' database 6,266 rows, memorial 86 rows, 30 accounts, 8 with a password, 29 open sessions, every table equal by count and digest, «moved and proven» for both. The site runs with `DB_CONNECTION=pgsql` since 2026-12-25 about 18:13 UTC. The owner signed in and opened comments and the admin panel.
- By the owner's choice: the database host is `irandb`, the database services read the site's own env file (one file on the server), and server commands are written with `docker-compose`.
- The SQLite files of that moment are kept on the server in `/home/deploy/iran-sqlite-before-pg`. Keep them at least a month.
- Not verified here: the copy of the nightly dump to R2 (it needs the owner's token on the server).

## 2026-12-25 — Readers' data can live in PostgreSQL: one line switches the engine

**Done in this pass**

- `DB_CONNECTION=sqlite|pgsql` picks the engine for all readers' data, as in Laravel. One port (`Store`), one schema written once and rewritten for PostgreSQL on the fly, one SQL dialect. Accounts, comments, the reading log, the agora, games, the arena, duels, the cup, campaigns and the memorial all run on both. The content database stays SQLite.
- Shared fields on the eight record tables: `uuid`, and `updated_at` kept by a database trigger (migration `c0037_common_columns`, additive, both engines).
- `scripts/db-transfer.ts`: moves SQLite to PostgreSQL inside one transaction and commits only when every table has the same row count and the same SHA-256 digest on both sides, and the account, password and session counts agree. Rehearsal by default; `--commit` to keep; refuses a filled target unless `--replace`.
- `docker-compose.db.yml`: PostgreSQL 18 on port 5433, loopback only, tuned for 1 GB, checksums, capabilities dropped, plus a checked dump every night at 01:00 Tehran time that keeps 14 copies, and a service that copies each dump to a private Cloudflare R2 bucket (waits until its four `R2_` lines are set). A separate file, so a deploy of the site never touches it and merging it starts nothing.
- Tests: every server test runs on SQLite, memory and PostgreSQL (`npm run test:pg`, added to CI with a throwaway PostgreSQL). New: `src/server/db/connection.test.ts`, `src/server/db/transfer.test.ts` (readers made on SQLite, moved, then signed in with the old password and the old session on PostgreSQL), a PostgreSQL case for the memorial.
- `docs/database.md`: the switch, the design, the container, the move step by step, the way back.

**Decisions**

- Logs get no `uuid` and unchanging rows no `updated_at`: the columns would cost space and say nothing.
- PostgreSQL text collation is byte order (`C`), the order SQLite sorts in, so lists read the same on both engines.
- The database is in its own compose file instead of the site's, so the site's automatic deploy cannot restart or break it.

**Not verified**

- Nothing was run on the server. The move was rehearsed on test data and the nearly empty local database, not on the production files; the rehearsal step in `docs/database.md` does that without changing anything.
- Report speed on PostgreSQL under real traffic.
- The upload to R2: no bucket or token exists yet.

**Open for the owner:** approve the server steps in `docs/database.md` (start the container, rehearse, move, switch); decide whether deleting an account should become soft.

## 2026-12-25 — Audit of the logs and readers' data; «قدم‌ها» gets a fixed road per feature

**Done in this pass**

- **Audit and architecture (`docs/data-architecture.md`).** What is kept for a member and for a guest, where, and for how long; eleven findings with their weight; a calculation of how large the log can grow; the target design (raw rows for a short window, daily rollups kept for good, a page dimension, windows per table); the sources of «قدم بعدی»; the storage rules of the new schema.
- **«قدم‌ها» (`/admin/features`).** Each feature has a road in `src/lib/funnels.ts`. The report shows the road in its fixed order (also steps nobody reached), the share from the step before and from the first step, the drop, and one conversion number; side steps are listed under the road. Before this the order depended on the period chosen and a share could pass 100%.
- **Two core funnels.** `account` (form shown, form sent, signed in) and `comment` (sent, posted, needs sign-in, failed).
- **The game play log honours the opt-outs.** A browser sending Do Not Track or Global Privacy Control leaves no place or device; a member who turned the log off leaves no account either. The play is still counted.
- **Tests:** `src/lib/funnels.test.ts` (4), `src/server/journey/audience.test.ts` (road order on both adapters), `src/server/games/stats.test.ts` (the privacy rule), `e2e/journey-log.spec.ts` (the account funnel in the panel).

**Not verified**

- Production data was not read. Sizes in the document are calculated from the schema.
- Shares are «visits that reached this step over visits that reached the step before», not a strict in-order funnel; the document says so and lists the strict version as the next step.

**Open:** unpruned log tables, the page dimension and the rollups (document, section 4) come after the move to PostgreSQL.


## 2026-12-23 — «پروندهٔ شاهنامه» and the kin game «راه خون» (branch `claude/project-thread-8q96xk`, not merged)

**Done in this pass**

- **A dossier for each person of the Shahnameh (`/shahnameh/character/<id>`, list at `/shahnameh/character`).** Counts are read from the poem text the site holds (19 stories, 13,462 bayts): bayts that name the person, stories, first and last mention, and who shares a bayt with them. A name counts only as a whole word with the old joined prefixes and endings (`src/lib/shahnameh/count.ts`), so «رخش» is never «رستم» and «توران» is never «تور». Ambiguous names are scoped to stories or left uncounted, and the page says so.
- **Precomputed, small.** `npm run shahnameh:dossier` writes `src/data/shahnameh/dossier/stats.json` (about 22 KB, with the text of the 61 quoted bayts copied from the poem files). A unit test fails when the file is stale. Pages never load the poem files for this.
- **Kin by hand (`src/data/shahnameh/dossier/people.ts`).** 73 people, father / mother / spouse / far-forefather links. A link with a bayt on the site carries it («بیت سند»); the rest are marked «روایت عمومی». The page shows the line of forefathers from the father's and the mother's side.
- **«دفتر داد» for Rostam.** Nine lines, each tied to bayts read by hand (mostly his own account in Rostam and Esfandiar, parts 16 and 18, and his answer to Kavus in Sohrab, part 10). What the bayts say and the site's reading are separate, labeled fields. The bayt «سوی تخت شاهی نکردم نگاه» is not in the site's text (Ganjoor, Moscow edition) and is not quoted.
- **Story mode.** A full-screen walk through the dossier's facts that moves on its own (pause, next, previous, Escape).
- **Site search.** A query that names a person shows an answer card on top (bayts, stories, door to the dossier). Its index is a lazy chunk loaded when the dialog opens.
- **«راه خون» (`/shahnameh/rah-khun`).** From one person to another, one tie of kin per step; breadth-first search gives the shortest road. A puzzle of the day by Tehran date, random puzzles with their own address, and a share card drawn on request (`/card/rah-khun/<from.to.steps>/<size>`), which is refused for a result shorter than the shortest road. Steps go to the admin step log as `rah-khun` and `shahnameh-dossier`.
- **Tests:** `src/lib/shahnameh/dossier.test.ts` (10), `e2e/shahnameh-dossier.spec.ts` (3, mobile and desktop).

**Open**

- Counts cover names only, not epithets or pronouns («دستان», «خسرو», «پیلتن» are not counted), and only the 19 stories on the site.
- Links marked «روایت عمومی» have no bayt on the site yet; they should get one as more stories arrive.
- «دفتر داد» exists for Rostam only.


## 2026-12-23 — Shahnameh «رازها»: the Rostam and Sohrab model (branch `feature/shahnameh-saga`, not merged)

**Done in this pass**

- **A third tab on a story page, «رازها» (`?view=secrets`, `src/components/shahnameh/secrets/`).** Only stories listed in `src/data/shahnameh/secrets/load.ts` get it (Sohrab for now). The tab is its own lazy chunk, so other story pages load nothing new.
- **«تار و پود», the carpet (`src/lib/shahnamehWeave.ts`).** One knot for each of the 1,057 bayts of the story, in two colours by part. A word lights its knots: ready words, or the reader's own. It opens with «پدر» and «پسر» in one bayt: four bayts only (102, 140, 153, 910), with 756 bayts before the last. A knot shows its bayt and links to it in the full poem.
- **«هفت درِ بسته».** Seven moments where the ending could have turned (Tahmineh, Zhende-Razm, Hojir, «رستم نیم», Human, the offer of peace, the cure), each with Ferdowsi's bayts and who knew what at that moment. Afrasiab's order comes first; Ferdowsi's own words on fate and the site's reading come after, each under its own label.
- **«درفش‌های لشکرگاه ایران».** The six banners Sohrab asks Hojir about, with the colours and figures the bayts give, and the one name Hojir hides.
- **No verse is typed in the data.** `src/data/shahnameh/secrets/sohrab.ts` holds only references (Ganjoor part id + bayt number) and the page prints the bayt from the poem text. Tests check that every reference exists and holds the words the page relies on.
- **Two corrections in the Sohrab story text.** «نگاه ما» said the question «تو کیستی؟» was never asked in the field; Ferdowsi has Sohrab ask («من ایدون گمانم که تو رستمی») and Rostam deny («رستم نیم»). The summary now also tells the killing of Zhende-Razm.
- **Tests:** `src/lib/shahnamehWeave.test.ts` (6), the story-view test, `e2e/shahnameh-secrets.spec.ts` (4, mobile and desktop).

**Next**

- The same model for the other great tragedies (Siyavash, Rostam and Esfandiar), the houses and their banners across stories, and a weekly «دادگاه» vote.

## 2026-12-18 — Public game player counts (/games) and rich admin games report (/admin/games)

**Done in this pass**

- **PostgreSQL-migration-ready play telemetry (`c0033_game_plays`, `src/server/games/stats.ts`, `src/lib/games/track.ts`):** Added additive SQLite migration `c0033_game_plays` with standard SQL types, `CHECK` constraints, epoch-ms timestamps (portable to `BIGINT` in PostgreSQL), nullable FKs (`user_id`, `opponent_user_id`, `arena_game_id`), match telemetry (`match_code`, `mode`, `outcome`, `end_reason`, `level`, `score`, `moves_count`, `duration_ms`, `meta_json`), privacy-safe edge geo/device context (`country_code`, `region`, `city`, `device_kind` — no raw IP stored), and composite analytics indexes. Syncs live Arena matches (`nard`, `morris` -> `dooz`, `moshaereh`) and merges historical `arena_games`, `ganj_players`, and `game_days` with strict deduplication and zero double-counting.
- **Public `/games` counts (`src/components/games/GamesHub.tsx`):** Added one clean Persian-digit stat pill under every game card (featured Nard card + all 7 hub cards) backed by a 30s in-memory cached `getPublicGameStats` endpoint returning strictly unique player counts («تا الان X نفر بازی کرده‌اند», or «نخستین بازیکن باش» when 0 — no invented numbers). Wired real play events into Moshaereh solo, Dooz solo, Ganjnameh, Chistan, Quiz, Order, and Mapgame.
- **Admin Games Report (`/admin/games`, `src/components/admin/AdminGames.tsx`):** Added a dedicated `analytics.view`-protected admin report wired into `AdminShell` under «گزارش‌ها» with 5 KPI summary cards, 7d/30d/All time range switcher, daily plays & unique players SVG trend chart, per-game comparison bar charts, sortable 8-game table with average duration & mini sparklines, country distribution, mobile/desktop/tablet device donut, recent matches & sessions feed (player vs opponent, mode, outcome, duration, moves/score, location/device), and an Arena deep-dive.
- **Tests:** Added unit tests (`src/server/games/stats.test.ts`) and Playwright e2e suite (`e2e/game-stats.spec.ts`).

## 2026-12-17 — Live Moshaereh («مشاعرهٔ زنده») and Twelve Men's Morris («دوز دوازده‌سنگه»)

**Done in this pass**

- **Twelve Men's Morris (`/games/dooz`, `/games/dooz/$code`):** Pure functional rules engine (`src/lib/morris/rules.ts`) covering all 24 intersections, 40 edges (orthogonal + diagonal corner lines), 20 mill lines, placing, sliding, flying at 3 stones, mill capture protection and all-in-mill exception, double mill = 1 capture, and all three draw conditions (`board_full`, `threefold`, `fifty_moves`). Fast 3-level alpha-beta AI (`src/lib/morris/ai.ts`), carved stone Persian SVG board with >=44px touch targets, instant solo play with undo, and full online 2-player arena tables + standings.
- **Live Moshaereh (`/games/moshaereh`, `/games/moshaereh/$code`):** Server-only indexed corpus (`src/server/moshaereh/corpus.ts`) of 18,000+ authentic verses directly from the site's Hafez (495 ghazals), Shahnameh (19 stories), and Khayyam (Foroughi rubaiyat) data. Robust Persian normalization (`src/lib/moshaereh/normalize.ts`) with diacritic/ZWNJ stripping, Arabic-to-Persian unification, fuzzy matching, duplicate prevention, automatic rare-letter phonetic fallbacks, 30-second server-authoritative turn timer (`GameModule.tick`), 3 lives, live corpus search & 3-suggestion helper, instant solo vs bot, online invite-link play, and on-demand PNG share cards (`/card/moshaereh/<code>/<size>`).
- **Integration & tests:** Added both games to `/games`, `/explore`, search, sitemap, OG cards, `llms.txt`, and `logStep` journey tracking. Added unit tests (`src/lib/morris/*.test.ts`, `src/lib/moshaereh/*.test.ts`, `src/server/moshaereh/corpus.test.ts`, `src/server/arena/games.test.ts`) and Playwright e2e suites (`e2e/morris.spec.ts`, `e2e/moshaereh.spec.ts`).

## 2026-12-17 — Admin panel upgrade: charts, reader files, roles and one super admin (branch, not merged)

**Done in this pass**

- **Charts and detail.** The overview `/admin` gained «مردم، تیم و سامانه» (`AdminInsights.tsx`): member counts with sparklines, a membership trend for 7, 30, 90 or 365 days with a tooltip on hover and on the arrow keys, a ring of the team by role, a split meter of account status (verified, unverified, blocked), the comment review queue, the size of each table in the readers' database and the latest changes. The readers page shows its own counts and a 30-day sign-up trend; the audience page shows rings for connections, devices, operating systems and countries. The charts (`charts.tsx`, `charts.css`) are plain SVG and HTML, with no chart package, and each has a text table for screen readers.
- **Reader files and editing.** `/admin/users` has search, a status filter (all, verified, unverified, blocked, team) and a file for each reader (`?id=`, `AdminUserDrawer.tsx`): record, dates, sessions, comments, and an edit form for display name, username, bio, email and blocked state. Collisions of username or email are refused; changing an email is for the super admin only and ends that reader's sessions; nobody blocks their own account.
- **Roles and permissions.** `/admin/roles` (`AdminRoles.tsx`): the four roles (مدیر ارشد، مدیر، ناظر، ویراستار), the team matrix of six permissions, adding a member by email, per-member switches, and the audit log. The side menu shows only the sections a member's permissions allow, and every admin server function checks its own permission (`src/server/accounts/staff.ts`).
- **Exactly one super admin.** The bootstrap email (`SUPER_ADMIN_EMAIL`, or else the first `ADMIN_EMAILS` address) is the super admin on every request. Nobody can demote, block, delete or strip them, and no second one can be made: the service refuses it, and migration `c0032_admin_roles` adds a unique partial index and two triggers that abort it in the database. Only the super admin grants or revokes the admin role and edits an admin's permissions. Every change is written to `admin_audit`.
- Two fixes found on the way: the readers search is now parenthesised, so the status filter combines with it correctly; on a phone the wide team matrix scrolls inside its card instead of widening the page.
- e2e: `e2e/admin-panel.spec.ts` (dashboard, roles page, edit a reader, make a moderator, the moderator's view). The shared admin account signs in with one password across suites (`signInOrRegister`).
- Docs: `docs/accounts.md` has a «Roles and permissions» section and `SUPER_ADMIN_EMAIL`.

**Not verified**

- Nothing pushed or deployed; the branch waits for review.

## 2026-12-17 — Admin panel in its own dashboard frame (branch, not merged)

**Done in this pass**

- `/admin` no longer renders inside the public site's header and footer. `__root.tsx` gives it a bare frame, and `src/components/admin/AdminShell.tsx` draws the panel's own: a grouped side menu with icons (folds to icons on wide screens, slides over the page on phones), a top bar with breadcrumb, a link back to the site and the admin's account menu, and a footer strip.
- `src/components/admin/adminShell.css` holds the panel's own dark look, scoped under `.adm`: flat cards with a header line, coloured number cards, blue and green chart marks (checked for colour-blind separation on the card surface). It re-dresses every existing admin page; no page component was rewritten and no CSS framework or icon package was added, so the public pages carry none of it.
- The overview gained a «سنگینی پایگاه داده» card: file size and the row counts of the log tables (`AudienceRepository.weight()`), with the retention period, so growth is decided on numbers.
- e2e: `signOutViaMenu` leaves `/admin` first (the site header is not there); `journey-log.spec.ts` opens the side menu on phones.

**Not verified**

- A light mode and a world map card are not built. The map needs country outlines that the repo does not have.
- Checked with tsc, unit tests (1568), eslint, Persian check, build and the full Playwright suite (637 passed, one registration-step flake that passed on rerun).

## 2026-12-14 — Shahnameh story page: one reading column

The two sticky side columns (the list of stories on the right, the characters on the left, each with its own scroll
bar) are gone. The page is now a single centred column:

- The painting stands beside the title at every width from 720 px up (it used to disappear on wide screens), with a
  small border band and a faint shamseh behind the title.
- «در این داستان»: one chip per section that jumps to it.
- «تالار شخصیت‌ها»: a card for each character with a seal, name, role and a short line, always in the page.
- «نقشهٔ خواندن شاهنامه» at the end: every story, grouped by age, the current one marked.
- The phone drawers («نقشه و داستان‌ها», «شخصیت و نگاره») and the glossary side box are removed; the book reader holds
  the word meanings now. Tests: `e2e/shahnameh-story.spec.ts`.

## 2026-12-14 — Shahnameh «کتاب‌خوان»: a reading room for deep, quiet reading

On the full-poem tab of every Shahnameh story there is now a «کتاب‌خوان» button. It opens a full-screen reading room
with nothing else on it:

- One bayt rests in the middle of a ruled page (gold double rule, leaf-fan corners, a small «سرلوح»); the bayts before
  and after fade above and below. ↑ ↓, space, j/k, the mouse wheel, a swipe, the two round buttons or the slider move
  one bayt; PageUp/PageDown move five.
- Beside it (below it on a phone) stands the «حاشیه»: the meaning of that bayt, its hard words, and the note on its art
  where the data has one. All 13,462 bayts have a meaning. Hard words are dotted in the bayt itself; tapping one lights
  it in the margin (about 89 % of the 2,447 glossary words are found in their verse). Notes keep the line «برداشت این
  سایت است، نه سخن فردوسی»; the text is still Ganjoor's (Moscow edition). Nothing new was invented.
- Index: the parts of the story, a search over verses and meanings, the characters. Copy the bayt, copy its link, or
  make the picture card (the same functions the old reader uses).
- It remembers the place per story (localStorage only) and the poem tab offers «ادامه از بیت …»; the address carries
  `#read-<poem>-<n>`, so a refresh or a shared link returns to the same bayt; the back button closes the room.
- The three colour themes, the two scripts and the size steps of the old reader are reused (the same saved settings).
- Light: the room is a lazy chunk (about 17 KB JS and 15 KB CSS before compression) fetched only when someone presses
  the button; no images, the ornaments are inline SVG drawn for the site. Hemistichs are measured with the font in use
  and the few long ones are shrunk to stay on one line.
- Code: `src/components/shahnameh/reader/`, pure helpers `src/lib/shahnamehReader.ts` (+ tests), `e2e/shahnameh-reader.spec.ts`.
  The old inline reader and its focus mode are unchanged.

## 2026-12-14 — «تخته‌نرد» online, and a small engine for two-player games

`/games/nard`: the story of nard first (legend, what the sources say, this site's reading, today), then backgammon
for two people: by a link for a friend, against whoever is waiting, or against the computer (three strengths).

- A rules engine of pure functions covering entering from the bar, blocked points, hits, both dice and the larger
  die, doubles, bearing off, gammon and backgammon; 200 random games are played to the end in the tests.
- The server rolls the dice and judges every move. A table is a row with a version; sessions come back to the same
  game from any browser; a table with no sign of life for 15 minutes is closed.
- Live updates by one waiting request (no websocket), so no server configuration changes.
- The board is one SVG with a khatam frame, turquoise and ivory points; the dice are thrown and tumble in CSS 3D;
  checkers slide and hop; small synthesised sounds (mutable). Works on phone and desktop.
- Points, titles, this week and all-time standings. Details, limits and the privacy question in `docs/arena.md`.
- Migration `c0016_arena`, additive.

## 2026-12-13 — «گنج‌نامه»: a gentler curve, clearer questions, points, fair play and a hall

After the owner played it: the lock was hard to read, some questions were vague, and the road was harder than it
needs to be.

- Difficulty is set khan by khan: the first very easy, the second easy, the third to fifth middling, and only the
  last two hard. Level 5 is kept for the last two stops of all. A test holds this curve.
- The traveller picks an easy, middle or hard road when taking the pack and can make it easier on the way. Every
  puzzle card shows the level of that stop.
- Every kind of puzzle has a rewritten question and a short «این معما چطور کار می‌کند؟» with one worked example. The
  boards label what could be misread: places on the seal row (place 1 is the rightmost), start and end of the stone
  path, which skin is poured from and into, and the mirrored words of the later ciphers are now said outright.
- Points for each stop, a title for each khan, a number for each finder, and «تالار رهروان» on the landing page.
- Fair play: time to solve plus three yes-or-no marks from the page (copied, left the tab, pasted). A warning
  first, then no points for such a stop and ten taken away. The admin sees it all and can forgive.
- Migration `c0015_ganj_mode`, additive. Details in `docs/ganjnameh.md`.
- Stronger fair play for answers brought from a chat machine: text copied from a puzzle is its twin with another
  answer, and that answer gives the player away; time is read against a pace for each kind and level; a pattern that
  goes on after the warning costs points. The privacy section of `/about` says what is kept.

## 2026-12-13 — «گنج‌نامه»: all seven khans, and a card on the home page

**Directive:** owner, build the rest of the road, easy at first and hard only near the end, and put the game somewhere very visible on the home page.

**Done in this pass**

- Khans 2 to 7 (42 more stops, 49 in all) and the last door, which takes the six seals in order. Each stop has its place, its story and its puzzle (`src/server/ganj/stages.ts`, table in `docs/ganjnameh.md`).
- Five new kinds of puzzle (`src/server/ganj/moulds2.ts`): cheapest path through a number grid, linked ages, a count known by its remainders, a tile pattern from its edge numbers, and who came from where with what. With the first seven that makes twelve, each with five levels.
- The climb is kept by a test: the first khan stays at levels 1 to 3, a new kind is first met at a gentle level, every khan is harder on average than the one before, and levels 4 and 5 appear only in the last two khans.
- In each khan the six tools get that khan's digits and the seventh stop gives its seal; hints are three per khan. A made puzzle is kept in memory for a while so a page view does not make it again.
- A scene for every khan (valley, pass, snow, cave, hall, treasure room) from one backdrop and a small set of landmarks; boards for the new puzzles.
- Admin tab: the stops are shown khan by khan, with a sample and its answer for each of the 49.
- Home page: a wide treasure-map banner for the game right under the calendar and clock block (`GanjTeaser`), for new and returning readers: a marching road, a walking traveller with a lantern, a glowing mark on the peak, all in CSS and still for reduced motion. The whole banner is one link. The caravan night scene is not touched. The banner adds about 3.3 KB to the home HTML (120.7 KB of the 122.9 KB budget, so little room is left).
- Tests: all twelve kinds at five levels and forty seeds each; the whole road of 49 stops played on both storage adapters; one more browser test for the home card.
- Open: the owner's read of the 49 stories and of the puzzle wording; the hall of finders and a share card.

## 2026-12-12 — «گنج‌نامه»: a hard puzzle journey, first khan

**Directive:** owner, a very hard treasure-map game: the player starts at their own door and the road opens stop by stop, drawn like a cartoon; sign-in required; a landing page; an admin view for the owner alone.

**Done in this pass**

- `/ganjnameh` (landing) and `/ganjnameh/rah` (the game). First khan «دامنه» with seven stops and seven kinds of puzzle: cipher letter, code lock, weighing grid, lying guards, water skins, night bridge, and a seal built from the digits of the six tools won on the way (`docs/ganjnameh.md`).
- Puzzles are made on the server for each traveller from a keyed seed, checked to have one answer, and judged on the server. The secret is created inside the database; no setting is needed.
- Wrong answers lock a stop for 1 minute, 5, 30, then 6 hours with a fresh copy of the puzzle; three hints a khan; answers are rate limited; very fast solves are marked for review.
- The road is one hand-drawn SVG scene (house, alley, bazaar, gate, caravanserai, bridge, mountain) that clears and brightens from night to dawn as the traveller walks. No image files and no new dependency.
- Admin tab `/admin/ganjnameh`: counts, a funnel per stop, level and open/closed per stop, a sample with its answer, travellers with search and actions, latest answers. Server calls answer `not_found` to anyone who is not an admin.
- Data: additive migration `c0014_ganj` (four tables, removed with the account), in both storage adapters.
- Tests: puzzle moulds (every mould, five levels, forty seeds each), the rules on both adapters (16), three browser tests.
- Open: khans 2 to 7, hall of finders, share card. The puzzle wording needs the owner's read. The first khan is set gentle on purpose (levels 1 to 3 of 5) so that ordinary players get through the early stops; the levels are a first guess and can be tuned from the admin tab.

## 2026-12-12 — Ten more doors: liberty, debates, primary sources, taxes, water, advice, concessions, answers, name tool, glossary

**Done in this pass**

- Eight new sourced catalogues on the shared door engine (each entry has facts, text, debate where there is one, «نگاه ما» kept apart, links and references): `/liberty` (8 moments), `/debates` (8 open questions), `/primary` (8 documents), `/taxes` (8), `/water` (6), `/advice` (7), `/concessions` (7), `/answers` (20 questions). They are listed in «کاوش» under «گنجینه‌ها», in the search dialog and in `public/llms.txt`.
- `/cuneiform` («نامت به میخی»): writes a name in Old Persian signs from Persian or Latin letters (`src/lib/cuneiform.ts`, rules from Kent 1953; Kūruš and Dārayavauš are tested against the royal spellings), downloads a card image, shares by `?n=`. It uses the Old Persian font the site already ships; no new asset.
- «واژه‌نما»: on door entry pages, the first use of each word of the `/words` glossary shows its meaning on hover, focus or tap, with a link to the word. The glossary loads on first need, so the shared bundle does not grow; without script the text is plain (`src/lib/gloss.ts`, `src/components/glossary/Glossed.tsx`).
- Tests: door tests (links, meta descriptions, groups), gloss and cuneiform unit tests, one e2e for the name tool and the tooltip. The Persian style check is clean.
- Not verified: the texts are written from the cited references and need a human read, above all numbers in `/taxes` (Herodotus total, Tabari's poll-tax rates, the 1900 loan), the dates of the Gonabad clock and the Zayandeh Rud tradition in `/water`, and the Persian wording of article summaries in `/liberty/mashruteh-rights`. No images were added.

## 2026-12-12 — Thirty more doors: 23 sourced catalogues and 7 play pages

**Done in this pass**

- One generic engine for sourced list pages (`src/data/doors/`, `src/components/doors/`): every entry has its own page (facts table, text, «جای بحث», «نگاه ما», links, sources, previous/next). A door is a data file plus two generated route files.
- 23 catalogues, each page with references: «افسانه و واقعیت» (`/myths`), اندیشمندان, سخنوران, پایتخت‌ها, سفرنامه‌ها, تاریخ‌نگاران, پیمان‌ها, همسایگان, مالکیت در تاریخ ایران, قانون و دادگری, زبان‌ها و خط‌ها, آیین‌ها و باورها, ساخته‌ها, معماری, پزشکی کهن, دانشگاه‌ها و مدرسه‌ها, هنر و صنعت, سفره, سپاه و جنگ‌افزار, بازار و کاروانسرا, سرزمین, نام جاها, نخستین‌ها (`/firsts`).
- 7 play and tool pages built from the site's own data: `/records`, `/order` (daily event-order game), `/whoami` (ruler quiz), `/surprise`, `/mapgame`, `/course` (seven days, progress in localStorage `iiraan-course`), `/classroom` (print sheets).
- Weight: door data is loaded on demand (`data/doors/load.ts`), so the shared entry chunk went from 285 KB to 220 KB gzip; `sitePages` and the explore catalog only import the light manifest. Home HTML 117 KB (budget 120).
- Every page is reachable: two new /explore groups («گنجینه‌ها», «بازی و ابزار») are filled from the manifests; the menu test lets those two hub groups be reached through «کاوش». Search finds all of them.
- Verified in the cloud: lint, check:persian, tsc, 1359 unit tests, build, link crawler on a local server (3,526 paths and 242 new pages' links, no failure), full e2e 525 passed (3 flaky in contribute/sessions specs passed on retry).
- Open: human check of the texts; some references are Iranica entry titles, not links; no photos.

## 2026-12-12 — Ten new doors, and every page reachable

**Directive:** owner, ten new standout features with good names and addresses, and no page left hidden.

**Done**

- **No hidden pages:** `/calendar`, `/today/daftar`, `/birthday/year`, `/medals`, the five `/era/*` pages and `/contribute` now have doors in `/explore`, the header panels, the phone sheet and the footer. `src/components/explore/orphans.test.ts` fails if a fixed route has no door.
- **«قطب‌نما»** `/compass`: four questions lead to five pages of the site.
- **«رویاروی»** `/versus`: fourteen curated pairs side by side; other pairs work but are noindex.
- **«میراث جهانی»** `/heritage`: the thirty UNESCO properties of Iran, each with its UNESCO link. No photos yet (free licences not verified).
- **«واژه‌نامه»** `/words`: forty words of Iranian history, only etymologies that are certain.
- **«زنان ایران»** `/women`: nineteen women, ruler years tested against the site's own data.
- **«سنگ‌نبشته‌ها»** `/inscriptions`: ten texts with summaries, references and the open debates.
- **«سکه‌خانه»** `/coins`, **«راه‌ها»** `/roads` (the royal road is drawn as a dashed line and labelled as not the real route).
- **«هم‌روزگاران»** `/contemporaries/<year>`: Iran and sixty world events in one year.
- **«روزگار مردم»** `/everyday`: eight periods, every fact with a book as source.
- Every page has unit tests, an e2e spec and a 120 to 155 character meta description.

**Checked locally on the final tree:** lint, check:persian, typecheck, unit (1354), full build, the post-deploy crawler against the local server (176 routes, all 200) and the full e2e run, with the failures it found fixed and re-run.

## 2026-12-12 — The rest of the ten ideas: road, pocket, dilemmas, notebook, seasons, atlas, nuqal

**Directive:** owner, ideas 4 to 10 of the ten, built one branch each and merged in order. Nothing here touches analytics, the privacy page, secrets or server config.

**Done**

- **«ادامهٔ راه»** (idea 4): every king and dynasty page ends with where to go next: what followed, who ruled at the same time, and the journey it belongs to. Pure helpers in `src/lib/road/`, data in `src/server/road.ts`.
- **«ایران در جیب»** (idea 5): web manifest, icons, and a service worker that stays idle until a reader keeps a dynasty for offline reading at `/pocket`. Nothing is sent anywhere. Web Push is not built: it needs a VAPID key and a privacy sentence from the owner.
- **«دوراهی تاریخ»** (idea 8): `/dilemma`, two choices (Crassus 53 BC, Antony 36 BC), each restating what the site's own pages already say. The pick is kept in this browser only.
- **«دفتر من»** (idea 9): select a sentence in an article to keep it; `/notebook` (noindex) reviews them after 1, 7 and 30 days. Browser only, no account sync yet.
- **«هر جمعه یک قسمت»** (idea 10): each journey as a calendar feed (`/calendar/season.ics`), one step each Friday. The weekly e-mail letter is not built: it needs the mail provider.
- **«اطلس زمان»** (idea 7): `/atlas`, a year slider over the site's own approximate dynasty extents, and «شهر من» kept in this browser (`iiraan-mycity`). The page says the outlines are simplified.
- **«نقال»** (idea 6): `/nuqal` and `data/nuqal.ts` hold the shelf and the audio field; the podcast feed `/nuqal/feed.xml` answers 404 until a recording exists. No voice is generated.
- Daily leaf meta descriptions (`/today/MM-DD`) are now built by `leafDescription` so each is a whole sentence of 120 to 155 characters (the sitemap check failed 241 of them).

**Waiting on the owner:** Web Push key and privacy text; mail provider and a weekly-letter subscription kind; analytics events for the new pages; the voice for «نقال»; a human check of the Achaemenid texts and the two dilemmas.

## 2026-12-12 — Achaemenids, first five short rulers rewritten

**Directive:** owner, idea 2 of the ten (the big rewrite), pilot on the Achaemenids.

**Done in this pass**

- Teispes, Cyrus I, Cambyses I, Cambyses II and Bardiya had a single line. Each now has 45 to 60 words in plain Persian, naming the source the claim rests on (Cyrus Cylinder, Behistun, Herodotus 1.107 and 3.10–13, Ashurbanipal's prism, the statue of Udjahorresnet) and saying where scholars disagree. The other 12 Achaemenid rulers already have dossiers.
- The data-health ratchet moved (under 40 words: 278; under 20: 165).
- Needs a human check: the identification of Cyrus I with «Cyrus of Parsumash» and the date wording «بهار» and «پاییز» for 522 BCE come from memory of the standard references, not a fresh read of them.

## 2026-12-12 — Data ledger: a health report and a ratchet that stops the data getting worse

**Directive:** owner, idea 1 of the ten («دفتر سند»).

**Done in this pass**

- `src/data/health.ts` counts, from the typed data itself, where the records are thin: rulers under 40 and under 20 words, events without a description, dynasties without a dossier, map events without sources, photos without licence or author, and source ids a dossier cites but does not list. `npm run data:health` writes the table to `docs/DATA_HEALTH.md`.
- `src/data/health.test.ts` is a ratchet: today's numbers are the line (283 / 170 rulers, 108 events, 28 dynasties, 8 kings without photo); three must stay at zero. When a number improves, move its line in the same commit.
- Not done here: per-claim sources for the 215 rulers without a dossier. That needs the sourced rewrite (idea 2); nothing was invented to fill the gap.

## 2026-12-12 — «برگ امروز»: /today as one leaf a day, a page for each of the 366 days, and the reader's book

**Directive:** owner. The «امروز در تاریخ ایران» page was weak in idea and in look: a list, taken from a handful of dossiers, with an exact entry on only 101 days of the year; on the other 265 it showed "nearby days". It borrowed the birthday page's look.

**Done in this pass**

- **One leaf a day.** `/today` is now a leaf of a tear-off wall calendar: the Solar Hijri day large, one thing that happened on this very day told on the front, then the rest of the day in short. The lead is, in order, a leaf written for the day (`src/data/today/leaves.ts`), the day's entry from a dossier of this site, or the most widely covered Wikidata item of that day (the sourced set the birthday pages already use). History comes first: an event before 1979, then a person of the past, then letters, art and science; office-holders and sport go last (`leadRank` in `src/server/today/leaf.ts`).
- **No borrowed days.** Every one of the 366 days has at least five items of its own in the data, so nothing is taken from a nearby day any more. From 1800 on an item's day is its Solar Hijri day; before that it keeps the source's Gregorian day and the leaf says so.
- **«نگاه ما» apart.** A written leaf carries the site's reading in its own labelled box, under the account of what happened and above the sources. Two are written, both from the Mashruteh dossier and stating only what it states: 21 Azar (the sugar merchants) and 8 Dey (the Fundamental Law). The rest are to be written month by month.
- **A page per day.** `/today/MM-DD` (Solar Hijri) is prerendered for every day, with its own title and description, and is in the sitemap (366 new pages). Each leads to yesterday's and tomorrow's leaf; on the reader's own today, tomorrow is shown sealed.
- **The back of the leaf.** The bayt of the day (the existing card) and doors to the riddle and the quiz. The daily reminder card stays.
- **«دفتر برگ‌های من»** (`/today/daftar`, noindex). A leaf read for four seconds stays in the reader's book: the year as twelve rows, read leaves filled, days still ahead shown but not offered, a run of days, and a month's seal at twenty leaves. Kept in the browser only (`iiraan-leaves`), and the page says so.
- **Home.** The «برگ امروز» card on the home page shows the lead of the same leaf and opens `/today`. A leaf page earns the passport's «امروز» stamp like `/today` does.

**Tests.** Unit: the year of 366 keys and its turning, the book (parsing, first reading stands, run, seal), a leaf for every day with a sourced lead of that very day, the order of the lead, the written leaves standing on an entry of their own day (15). E2E (`e2e/today.spec.ts`): the leaf of a fixed day, a day page in the prerendered HTML with its neighbours, a Wikidata lead, 404 for a day that does not exist, and the book.

**Left untouched on purpose:** `TodayInHistory` on `/explore`, the text of the daily reminder messages, the birthday pages (the leaf links to them for the whole list), date conversion and occasions (the calendar page's work). No new analytics event.

**Left for the owner:** the written leaves, month by month; whether the book should go with the account like the caravan; a share card for a leaf.
## 2026-12-12 — «پیشنهاد اصلاح» and «نشان بیهقی»: stage two of the medals, and the medals card on the home page

**Directive:** owner. Readers with an account propose corrections; an admin accepts or rejects; mail at each step; accepted proposals earn a medal.

**Done.** `/contribute` (a form and the reader's own proposals), one admin tab `/admin/contributions` (other admin views untouched), table `contributions` (migration `c0012_contributions`, additive), the grand medal «نشان بیهقی» (1, 5, 20 accepted proposals), three mails that are sent only when a mail transport is set up, and `MedalsTeaser` on the home page under the almanac (the caravan camp untouched).
**Rules.** Three waiting proposals and five a day per reader; a page must be a path on this site; a decision is final. Accepting records the decision: the change to the text is made by a person in code.
**Tests.** Storage contract (both adapters), rules, service (limits, who may decide, mail, the medal), e2e `contribute.spec.ts`.
**Not done.** A «پیشنهاد اصلاح» link on dynasty and ruler pages (their rewrite is in progress). No analytics event (needs the owner's OK).
Details: `docs/medals.md`.

## 2026-12-12 — «نشان‌های دودمانی»: a medal for each dynasty, in three grades, for readers with an account

**Directive:** owner. Honours in the spirit of national orders, given to registered readers: one medal per dynasty, a design true to each, a hall that shows all of them and what earns each, a graceful unlock, dedicated pages. (The proposal was shown first; the owner said go ahead.)

**How they relate to the passport.** Nothing parallel. A medal's grade is worked out from the passport's stamps (a dynasty read = bronze; half its rulers = silver; all of them, at most twelve = gold), so the 13 passport badges stay as they are and the stamps are counted once. Two grand medals follow from the others: Ferdowsi (bronze in every dynasty) and Cyrus (gold in every dynasty).

**Done in this pass**

- **47 + 2 medals** with a name and the real thing each is modelled on (Chogha Zanbil, the seven walls of Ecbatana, the rosette of Persepolis, the Seleucid anchor, the Parthian bow, the Sasanian crown, the tomb of Ismail the Samanid, the tower of Qabus, the Band-e Amir weir, the Ghazni and Jam minarets, the dome of Nizam al-Mulk, Soltaniyeh, Goharshad, the Blue Mosque, Sheikh Lotfollah, the Naderi cap, the Arg of Karim Khan, the lion and sun, the Shahyad…). Drawn in code, in three tones of a metal, with a rim by era; no image files.
- **The hall** `/medals` and **a page per medal** `/medals/<id>` (modelled on what it is, the three grades with their numbers, the rulers to read, neighbours in time). A guest sees every medal closed and «n نشان آمادهٔ توست» if they sign up.
- **The unlock:** a card at the bottom of the screen (never over the page, no focus taken); the medal turns over like a coin, takes its metal, a ring of light leaves it. Stills with reduced motion.
- **Account:** table `medal_awards` (migration `c0011_medals`, additive), computed on the server from the account's passport, highest grade kept, a raise is shown again.
- **`MedalsTeaser`:** a small self-contained card for the home page; it is not placed on any page yet.
- A line on `/passport` leads to the hall; `/medals` is in the sitemap and the search, the single medal pages are `noindex`.

**Tests.** Unit: rules and catalog coverage (11), text (3), service on both adapters (8), storage contract (medals, deletion with the account). e2e: guest hall and pages, clean hydration of a medal page opened directly, sign-up with reading, grades rising, sign-out.

**Left for the owner (names and motifs still to be confirmed, marked `review` in the catalog):** the Caliphate (Tarikhaneh mosque), Alavids (forest and sea of Tabaristan), Sajids (gate of Barda), Hasanwayhids (Taq-e Bostan), Qutlughkhanids (Turkan Khatun's crown), Kartids (Friday mosque of Herat), Chobanids (Tabriz arch), Hotakis (Kandahar citadel), Islamic Republic (Mount Damavand, chosen because it belongs to no side).
**Not done:** stage two (readers propose corrections, admins decide, an email at each step); placing the teaser on the home page (left to the home page thread); no analytics event for unlocks (owner's decision); the passport's 13 badges keep their name «نشان», which now sits beside the medals.


## 2026-12-12 — «ایران من»: an interactive map of Iran instead of a list

**Directive:** owner. `/provinces` should draw Iran itself, show the provinces and cities on it, and let the reader click the one they want.

**Done in this pass**

- `/provinces` now opens with a map: 31 province shapes in the home page's navy and gold (lapis sea, gold borders, a compass rose, the three seas named). Hover or keyboard focus lights a province and names its centre; a click glides the view to that province, dims the others and draws its cities as dots, the larger ones with names. A city dot is a link to `/city/<slug>`. A panel beside the map (below it on phones) gives the province's centre, population, area, a button to its page, and every city as a chip. Escape, the «همهٔ ایران» button or the reset button go back.
- Touch: a first tap on an unnamed dot shows its name, a second tap opens the city.
- Nothing was taken away: every province is still a plain `<a href="/province/<slug>">` (the map's shapes and the old card list below it, now under «فهرست همهٔ استان‌ها»), so it works without JavaScript and the 31 links stay in the HTML for search engines. City pages are reached from the dots and chips, which load the province's cities from the server when it is picked (`listProvinceCities`).
- Data: the outlines are geoBoundaries IRN-ADM1 (built on OpenStreetMap, ODbL 1.0), taken from the copy in the npm package `@code-plate/iran-cities` 2.0.1 and simplified with mapshaper (shared borders stay shared). They carry today's borders (Alborz, Tabas in South Khorasan). Natural Earth was tried first and dropped: it still has the pre-2010 borders. Result: `src/data/provinces/map.ts`, 34 KB (13 KB gzip), generated by `scripts/province-map.ts` (steps in its header). Attribution is printed under the map. City places come from the Wikidata index already in the repository (1,275 cities with coordinates).
- Code: `src/components/province/ProvinceAtlas.tsx` (map), `src/lib/province/atlas.ts` (projection, framing, name placement), `src/server/provinceAtlas.ts`. No map library, no tiles, no external request.
- Tests: `src/lib/province/atlas.test.ts` (31 shapes, every capital found and standing on its own province, over 99% of all cities inside the province the index gives them, framing) and four new e2e tests in `e2e/provinces.spec.ts` (links, click-to-zoom, keyboard, chip to city page).

**Not done / for the owner**

- `/city` (the city list) was left as it is; it could link to this map, or reuse it, later.
- Counties are not drawn; only provinces.
- Province pages still have no pictures (site audit).

## 2026-12-12 — «تقویم و ساعت»: today in three calendars, the day's occasions, a date converter and ten world clocks

**Directive:** owner. A calendar block on the home page under the caravan, in the manner of time.ir but with this site's own design, and a page of its own (`/calendar`) that can draw searches. Scope only was taken from time.ir; no design or text.

**Done in this pass**

- Home page: a section «تقویم و ساعت» after the caravan (new visitor or returning). The first HTML holds only a heading and a held space (about 0.5 KB); the live part (`AlmanacLive`, 17 KB of script, its own CSS) loads when the browser is idle. The prerendered page carries no date or time, so the cache is true for every day.
- `/calendar`: the same panel, with text on where the dates come from, the fixed occasions of the year by month, and the sources, all in the HTML for readers without scripts. Listed in the sitemap and the search.
- The panel: a clock in Tehran time inside a ring of sixty ticks that fill with the seconds; today in Solar Hijri, Gregorian and lunar Hijri; a Saturday-first month grid (each day with its Gregorian and lunar number, dots for occasions, red for days off, arrow keys, previous/next month and year); the opened day with its occasions and where each comes from, its name in the ancient Iranian calendar, and the dated entries of the site's own dossiers for that day of the year; a converter between the three calendars (Persian digits accepted, days a month does not have are refused); clocks of ten cities (Los Angeles, Toronto, New York, London, Paris, Berlin, Istanbul, Dubai, Beijing, Tokyo) with the distance from Tehran, a day band and «دیروز / فردا», and a card for the reader's own zone when it is none of those.
- Dates: Solar Hijri uses the existing 33-year rule (`data/festivals/calendar.ts`). Over every day from 1900 to 2100 it equals the Persian calendar of the browser's own `Intl` (73,414 days, no difference). The lunar Hijri is Iran's own: `lib/almanac/hijri.ts` holds the length of every month from Muharram 1265 to Ramadan 1448 (month starts from Roozbeh Pournader's open «qamari» table, CC0, which gathers Iranian almanacs and the Institute of Geophysics' yearly calendars; Shawwal 1447 to Ramadan 1448 from the 1405 calendar). Beyond it the month follows the mean lunation and the page says so with a star (`exact: false`).
- Occasions (`lib/almanac/occasions.ts`): official holidays and marked days of the official calendar of Iran, lunar religious days (Safar 30 falls on the 29th in a short month), the Iranian festivals the site has pages for (read from the festival catalogue), and UN and UNESCO days. Each names its source.
- Tests: 18 unit tests (month starts, a day-by-day walk over 650 years, the two Intl checks, Nowruz boundaries for 1300–1500, leap years, refused days, holidays) and `e2e/almanac.spec.ts` (clock ticks, today against Intl, a day opened, converter, ten clocks, home placement, own chunk, reduced motion). The home HTML budget in `e2e/home.spec.ts` went from 108 to 116 KB: the merged branches of today had already taken it to about 109 KB (not the almanac, whose shell is 0.5 KB).

**Not verified / for the owner to check**

- The list of occasions was written from the official calendar's well-known days and was not compared line by line with a published 1405 calendar. Please read it once (`SOLAR`, `LUNAR`, `WORLD` in `lib/almanac/occasions.ts`); wrong entries are the main risk of a page this public. Days the official calendar adds each year (for example anniversaries of a given year) are not in it.
- The lunar dates after Ramadan 1448 are estimates until the 1406 calendar is published; then extend `MONTHS` and `KNOWN`. How to extend it is in `docs/almanac.md`.
- Prayer times, sunrise and sunset (time.ir has them) are not built: they need a location and astronomy we have not checked.
- Not added to the header menu yet (the menu tests count its items); a link from the menu and the footer is the natural next step.

## 2026-12-12 — Database and logs: backups, safe errors, one logger, housekeeping

**Directive:** owner («بهینه‌سازی دیتابیس و لاگ‌ها»), after the site audit found no backup of readers' data, no alert when the site fails, and raw error messages sent to readers. Everything runs inside the app; nothing on the server changes. The how-to is `docs/OPERATIONS.md`.

**Done in this pass**

- **Backups.** `comments.db` and `engage.db` are copied once a day with `VACUUM INTO` into `backups/` beside them, each copy checked with `integrity_check`, the newest 14 kept (`src/server/db/backup.ts`, `backupScheduler.ts`). By hand: `npm run db:backup now | list | verify | restore`. A restore moves the replaced database aside instead of deleting it and refuses a damaged copy. The copies are on the same disk: an off-server copy is still to do.
- **Errors.** The Nitro error handler returned the error's own message with status 200 (a malformed URL answered «Bad Request» as a 200). It now keeps the status and sends a fixed text; the message goes to the log only (`src/server/errorResponse.ts`).
- **Logs.** One JSON logger with levels (`src/server/log`), which redacts e-mail addresses, IPs, tokens and secret-named fields. The twelve scattered `console` calls of the server go through it; failed housekeeping, which was silent, is now a warning. `LOG_LEVEL` sets the level.
- **Database.** Migration `c0008` adds seven indexes: the housekeeping deleted by `expires_at`, `at` and `claimed_at` with a full scan of each table, and the two admin lists sorted a whole table by time. Housekeeping now also deletes expired AI cache rows (the function existed and was never called) and reminder send-log rows older than 90 days (the admin page counts 30), then runs `PRAGMA optimize` and a passive WAL checkpoint; the WAL file is capped at 8 MB after a checkpoint. `synchronous` stays at its safest setting on purpose: the site writes little, and readers' accounts matter more than a few milliseconds.
- **Health and alerts.** `GET /healthz` (200 while both databases answer, 503 otherwise, never cached) for an uptime monitor. Server errors are mailed to `ADMIN_EMAILS`: the first at once, then at most one an hour (`src/server/alerts.ts`; `ERROR_ALERTS=off` to stop).

**Measured.** Query plans of 34 real queries of the comments store were read with `EXPLAIN QUERY PLAN`; the seven that scanned a table are the ones indexed. Every other query already used an index.

**Tests.** Unit: logger and redaction (10), error response (4), backup and restore round trip through the real store, rotation, same-night second run, broken source, damaged backup (8), alerts (6), health (3), upgrade of a c0007 database with rows to c0008 with query plans checked, send-log pruning on both storage adapters, and housekeeping as a whole. E2E (`e2e/ops.spec.ts`): `/healthz`, a malformed address as a 400 with the fixed text, and the site's own 404 page unchanged.

**Left untouched on purpose:** `birthday_lookups` and `city_requests` are never deleted (owner's statistics); the admin pages; the `console` mail transport of development; the content database, whose queries already use its indexes and which is rebuilt on every start.

**Left for the owner:** an uptime monitor pointed at `/healthz`; a copy of `/data/backups` off the server.
## 2026-12-12 — The daily games: a new stage for «چیستان تاریخ», a new look for «آزمونک روز», and game days on the account

**Directive:** owner. Make the guessing game far more professional and engaging: the most beautiful page, a better and more compelling flow. The questions, clues and sources themselves are untouched.

**What was weak.** On a phone the first clue was below the fold (the stage filled the first screen with a blurred circle). Results, hints and buttons were drawn with emoji. The win was a small card with one link. Nothing was kept on the account. The quiz borrowed the birthday page's look.

**Done in this pass**

- **Stage** (`src/components/chistan/`): a tiled arch with an eight-point star lattice and a shamsa of six leaves over the hidden figure; each opened clue lights one arc and folds one leaf away. On a phone the stage is one compact row, so the newest clue is on the first screen; on a wide screen the stage stands still at one side while clues and guesses run beside it. All drawings are the page's own SVG and CSS: no image file, no emoji on the page.
- **Flow:** the newest clue leads as an illuminated leaf, older clues wait below. A «نوار زمان» shows what the hints have ruled out (after which guess, before which guess, how many rulers are left); the name box marks rulers outside that window and lists them last. It shows nothing the hints had not already said (`src/lib/chistan/journey.ts`).
- **The end:** rays and the name in nastaliq on the stage, a seal («گشوده شد» / «در پرده ماند»), the day's title and points, one tile per guess, then «اکنون او را بشناسید»: the site's own line about the figure with doors to the dossier, the dynasty, an older unsolved riddle and the day's quiz. A picture that cannot be fetched leaves the drawn figure in its place.
- **Reasons to return:** seven lamps for the week, the run, a standing that rises with the treasury of points (نوآموز to استاد تاریخ), and «تالار چهره‌ها», a seal for every figure named (gold, silver or copper by the number of guesses), each opening that figure's page.
- **Sharing:** the text result is unchanged; a new «کارت تصویری» draws a 1080×1350 card on a canvas (number, score, tiles, candles, points, run) and never names the answer or a guess (`src/lib/chistan/card.ts`).
- **Account:** game days of both games go to the account on sign-in and follow the reader to other browsers; the fuller game of each day wins and a finished game is never undone; signing out clears the browser's copy. New table `game_days` (migration `c0008_game_days`, additive), `syncGames` server function, input cleaned on the server. Details in `docs/games.md`.
- **«آزمونک روز»** (`/quiz`): its own night-and-gold page (`quiz.css`), four large year tiles with a clear right/wrong reveal, the week's lamps, a door to the event's page, the countdown to the next question, and a door to the riddle. The pick is final even when the day arrives from the account later.
- Not touched: the home page's riddle card and the daily teaser (they read the same stored state, whose shape is unchanged), the Telegram Mini App's own shell, the puzzle pool, clues and judging.

**Tests.** Unit: time window, week, standing, hall, merge rules, card model (no names), ruled-out ordering in the name box, cleaning and merging on the server per storage adapter, the repository contract. E2E: `e2e/chistan.spec.ts` (clue order, strip of time, end card and its doors, record, hall, picture card, loss, no emoji), `e2e/games-account.spec.ts` (two browsers, sign-in, sign-out, no call when anonymous), `e2e/retention.spec.ts` (quiz after the answer).

**Left for later:** a portrait for every figure in the hall (dossier pictures are remote and often not portraits); a combined «بازی‌های امروز» door on the home page, to be agreed with the caravan redesign; the pool of figures reshuffles when a dossier is added, which changes which figure an already-past day shows (known, older behaviour).
## 2026-12-11 — Navigation: the sections named in the header, a «فهرست» sheet on phones, a footer in columns

**Directive:** owner («the menus can be much better»). The header showed four words and hid everything else behind «کاوش»; a reader could not see that the site has a timeline, a library, the Shahnameh, festivals, names or cities, and did not know where they were once inside one of them.

**Done in this pass**

- One list for every menu (`src/components/nav/menu.ts`): three groups, «تاریخ»، «فرهنگ و ادب» and «من», each made of titled sections. Labels and hints come from the `/explore` catalog, so a page has one name everywhere. The header panels, the phone's sheet and the footer columns are all drawn from it.
- Desktop header: «امروز»، «کاروان», the three groups, «کاوش». A group opens a panel with its sections side by side and a way out to the full list. The current place carries a gold lozenge, also on pages that are in no list (`/king/…`, `/dynasty/…`, `/event/…`, `/province/…`). A panel that would leave the window slides back inside it (1024px checked). Keyboard as before: arrows, Home/End, Escape.
- Phones: the bottom bar is «امروز»، «کاروان»، «فهرست», search, «من». «فهرست» opens a sheet from the bottom with every section (a modal dialog: focus held inside, Escape and the shade close it, the page behind does not scroll, focus returns to the button). The current page is marked in it, and «فهرست» itself is lit on any page that is none of the bar's own.
- Footer (Persian): the single list of sixteen links became four titled columns («تاریخ»، «فرهنگ و ادب»، «سفر من»، «هر روز») beside the key events; the licence line and cookie settings moved to a strip below. No link was removed; the dynasties list, «امروز», the passport, following, the quiz, «کاوش» and the privacy note were added.
- `/explore`: the list of all dynasties has the anchor `#dynasties`, the target of «دودمان‌ها و فرمانروایان».
- Motion is transform and opacity only and stops under `prefers-reduced-motion`. No new dependency; the sheet is rendered only while open.

**Tests:** `src/components/nav/menu.test.ts` (no catalog page is missing from the header or the sheet, one label per page, footer keeps its old links, which group a path lights); `e2e/menu.spec.ts` (top row on one line at 1280 and 1024, panels inside the window, every major section reachable, keyboard walk, the bar's 44px targets, the sheet's content, focus trap, scroll lock and closing, footer columns).

**Not touched:** the home page and its own footer, the caravan, the account menu's entries, the English menu (same data shape, same look).
## 2026-12-12 — Home page: the library's shelf, a door a day, and «روزهای سرنوشت»

**Directive:** owner. The site has many rooms and a reader does not find them; the library and the long event pages should be seen from the home page, with a few special events always there and the rest changing day by day.

**Done in this pass**

- «قفسهٔ کتاب» (after «امروز در این سایت»): the library's ready books stand on a shelf, each a link to its own page, with one button to `/library`. The list comes from the library registry, so a new ready book appears by itself once its small cover is added under `public/media/home/shelf/`.
- «امروز این را کشف کن»: one door of the site a day (birthday, riddle, name, city, passport, festivals and so on), and «یکی دیگر نشانم بده» for the next. The dynasty medals get their door here when they are built.
- «روزهای سرنوشت» (last section, above the footer): five arched cards. Two are fixed (the Dey 1404 memorial and the Constitutional Revolution); three change with the reader's day, in turn, out of eleven: the Mongol invasion, Carrhae, 28 Mordad, Alexander and Darius III, Chaldiran, Valerian's capture, the 2,500-year celebrations, Qadisiyyah and Nahavand, Babylon, Manzikert, Karnal. Every card links to a page that already exists and repeats only what that page says.
- How the day's choice is made: the home page stays one cached HTML with every card in it. An inline script marks `<html>` before the first paint and CSS shows the chosen cards (`src/lib/home/discovery.ts`); without scripts the first cards stay.
- Images: five small copies (560×420) of photos the site already credits, and six small covers; all listed in `public/media/ATTRIBUTION.txt`. Cards without a free photo show their year instead.
- Not changed: the hero, «راه شاهی», the caravan panel, the header and the footer.
- Tests: `src/lib/home/discovery.test.ts` (every link is a real page and a battle link lands on its battle, credits, the rotation, the inline script against the code) and one e2e test in `e2e/home.spec.ts` (shelf, door, five cards, the next day's three).
## 2026-12-12 — Home page: one hero for every reader, and the caravan's camp at a caravanserai

**Directive:** owner. The same hero for a returning or signed-in reader as for a first-time one; the caravan feature rebuilt around the caravanserai, where travellers rested: graphic, light, exact, with fine motion; never force an account, keep the journey in the browser and say so.

**Done in this pass**

- The hero (`Hero.tsx`) is rendered for everyone. For a returning traveller only its first button changes («سفرت را ادامه بده», to «امروز در کاروان» under the hero).
- «امروز در کاروان» is now a camp at night (`ReturningView.tsx`, `CampScene.tsx`, `Caravanserai.tsx`, `Camel.tsx`, `caravan.css`): a caravanserai drawn after the Safavid roadside inns (long wall, pointed-arch niches, round corner towers, a tall gate with its deep arch and a low dome behind it), the fire standing in the gate, stars, a crescent and dunes. On each visit the caravan walks in once and passes out of sight at the gate. All of it is inline SVG and CSS: no image, no library.
- The آتشدان is redrawn as a stepped stone fire-holder (three steps below, three above) with a flame of three tongues and rising embers; the six sizes and the dimmed state are unchanged.
- A step forward is shown: the camp remembers how many stops of the path the reader had reached (`camp` in the caravan key, `settle()` in `lib/home/caravan.ts`). A stop further than last time is announced once on the plaque («به کاروانسرای تازه رسیدی»), and the niches are lit one after another; otherwise the plaque says where the caravan rests («اتراق در منزل ۳ از ۹»). A niche is lit for each part of the path walked.
- The reader's last seven days as seven lamps, and how many days until the flame grows a size (`lastDays`, `daysToNextFlame` in `lib/home/fire.ts`).
- «راه تو» replaces the continue card and the row of seals: one wide board with the next stop named large, the progress, the button, and the path drawn stop by stop (an eight-point seal on each stop read, a line that is gold as far as the reader has come, a camel waiting at the next stop). On a phone the row scrolls sideways to the next stop without moving the page.
- The other two cards became two rooms (حجره) of the caravanserai, each under a pointed arch with a hanging lamp: «چیستان امروز» is now an invitation (the first clue, cut to three lines, and one door to `/chistan`), no longer the riddle answered in place, so the event `chistan_answer` is gone; and «تازه از آخرین بازدید تو».
- A stop of the path earns its seal once the reader is half-way down its page (the reading log's own `READ_PCT`), not on a tap; a page the log does not follow (a list, a map) counts once opened from the home page.
- The journey goes with the account. Table `caravan_journeys` (migration `c0010_caravan`, additive): one small document per reader. On sign-in the browser sends its journey and takes back the merged one (`mergeCaravan`: days of the fire and stops joined, the earlier start, the path chosen later, the furthest camp); changes while signed in follow a few seconds later; sign-out clears the browser's copy. A reader without an account never calls the server (`components/home/caravanSync.ts`, `server/home/caravanService.ts`, `server/caravanApi.ts`).
- The first stop ends at a caravanserai too (the same scene, small, with its plaque); at the end of a path the next path is chosen on the board, and it begins at its own first stop.
- A plain line says where the journey is kept: in this browser, no account needed; signing in is offered, never required.
- Motion: transform and opacity only. The entrance plays once, when the camp is first seen (`useInView.ts`); loops rest while the camp is off screen; everything is still under reduced motion.

**Checks**

- Unit: the next flame, the week at the camp, settling at a caravanserai, the half-way rule, merging two journeys, the sync service on both storage drivers, the storage contract. e2e: the plaque and a first arrival, the week's lamps, a step forward announced once, the end of a path, the riddle's invitation, the journey into the account and back with two browsers, nothing sent without an account.

**Open**

- The privacy page does not yet say that an account also keeps the caravan journey (owner's decision).
- The road («راه شاهی») still counts a station once its page was opened, not half read.

## 2026-12-11 — CI/CD: the post-deploy crawler leaves Cloudflare's own links alone

**Directive:** owner (the first deploy of the new footer ended red). The deploy itself had finished and the site was healthy: 141 of 142 routes answered, and the one failure was `/cdn-cgi/l/email-protection` → 404. That path is not the app's. Cloudflare's email obfuscation rewrites the footer's `mailto:` into it on the live site, and the crawler followed it like a page.

- The crawler now skips `/cdn-cgi/` paths (`.github/workflows/ci.yml`, one filter). Nothing else in the pipeline changed.
- Checked: the filter against the failing list (the `/cdn-cgi/` line goes, every app route stays); `actionlint` clean.
- The owner's alternative, not taken here: turn off Email Address Obfuscation in Cloudflare, which leaves the plain `mailto:` in the page.

## 2026-12-11 — Footer: contact by email instead of the open-source note

**Directive:** owner. The footer no longer says the project is open source and no longer links to the GitHub repository; readers are invited to write to `hi@iiraan.com`.

**Done in this pass**

- Site footer (`src/components/Layout.tsx`): the open-source sentence and the repository link are replaced by a short invitation and a `mailto:` link, in Persian and in the (switched-off) English text. The first line of the footer is unchanged.
- Home page footer: «تماس» now opens a letter to the same address instead of the repository's issue list.
- Test: `e2e/menu.spec.ts` checks both footers (the address, no «متن‌باز», no GitHub link).

**Left for the owner's decision:** other pages still mention the repository: `/start` («این سایت متن‌باز است»), the city, city-index and province pages (links for sending sources), the about and Cyrus Cylinder pages (link to the project charter), and the footer's licence line («متن تحت مجوز MIT»).

## 2026-12-11 — Achaemenid pages, first of all Cyrus: the life told plainly

**Directive:** owner. Texts that a ten-year-old and a ninety-year-old can both read, short yet complete and exact; the site's own analysis through property and liberty as a separate layer; pages in the spirit of the new home page. Cyrus first, as the model for the other Achaemenid kings.

**Done in this pass**

- `/king/cyrus-ii` now opens, right after the key facts, with «داستان کوروش، ساده و کوتاه»: nine short chapters (Anshan, the end of Media, Sardis, the east, Babylon, the Cylinder, wife and children, death, the tomb) in plain Persian, each with its sources. It adds no fact of its own: every sentence rests on a source the dossier cites; Greek accounts carry the teller's name and the childhood tale is called legend. Data in `src/data/cyrus/story.ts`, shown by `src/components/featured/KingStory.tsx` on a leaf with the home page's dashed road and tilework band (`story.css`, no script, no image).
- «کوروش از عینک مالکیت و آزادی»: the site's reading in its own lapis frame under the label «برداشت ما», after the story and apart from it. It argues from the wording of the sources (peaceful entry, people sent home, gifts in place of fixed tribute), says plainly that this is not yet a right of property in today's sense, and does not hide the booty of Ecbatana and Opis.
- New, sourced: Cyrus' wife Cassandane and his children (Herodotus 2.1, 3.2, 3.88; Dandamayev's Iranica entries «Cyrus iii» and «Cassandane»; the Nabonidus Chronicle iii.23 for the public mourning of 21 to 26 March 538 BCE, with the identification marked as probable). Two key facts and a dossier section `family` were added.
- More exact: the month of Cyrus' death is no longer given as settled. The Kish tablet of 4 December 530 is Dandamayev's argument for the end of the year; Parker and Dubberstein's July or August is named beside it.
- Plainer words in the dossier, same facts: «کتیبهٔ بنایی», «طرح‌وار», «دست‌نشانده», «استنباط», «ساتراپی», «لچکی» and «مسح‌شده» are replaced or explained where they stand. The short biography line of Cyrus in the rulers list was rewritten, and the link «صفحهٔ پرچم» now reads «صفحهٔ ویژه».
- `FeaturedKing` gained two optional fields, `story` and `lens`, so every other king can receive the same treatment; kings without them are unchanged.

**Tests.** Unit: story and lens cite only the king's own sources in both languages; the Cyrus story stays short, names its tellers, keeps Opis and the twentieth-century label; the family section's dates and its «قطعی نیست». E2E (`e2e/king-story.spec.ts`): nine sourced chapters before the timeline and the dossier, the reading under its label, the door to the dossier, no sideways scroll on a phone, and a king without a story unchanged.

**Left for later:** the same treatment for the Achaemenid dynasty page and the other Achaemenid kings (Cambyses II and Bardiya still have one sentence each); the English texts of the changed Persian passages were updated only where a fact changed.

## 2026-12-11 — CI/CD: a faster pipeline, same gates

**Directive:** owner. A run to production took about half an hour (end-to-end about 11 minutes, each build 6 to 7); make it much faster without loosening anything that guards a deploy.

**Where the time went** (measured on a 4-core machine; the hosted runners are slower)

- The og cards: `scripts/og.ts` drew all 3,129 cards on every build (100 s here), and one run built three times: in `check`, in `e2e`, and again inside the Docker image.
- End-to-end: 330 tests against one server took 10 minutes with 2 workers and still 8 with 4, because the single Node server is the limit, not the browsers.
- The jobs ran in a chain: checks and e2e, then the image, then the deploy.

**Done in this pass** (`.github/workflows/ci.yml` only; no application code, Dockerfile, deploy script or server setting changed)

- The drawn cards are carried between runs (`actions/cache` on `public/og`). The script already skips a card whose manifest digest is unchanged, so a build redraws only what changed: 100 s became 3 s here. The cache key follows the card-drawing code, so a change there redraws everything. The Docker build gets the same cards through its build context.
- End-to-end runs on four machines (`--shard=n/4`), each with its own build and server: one shard took 2 min 43 s here against 10 min for the whole suite. Traces of failed tests are kept as an artifact for 7 days.
- `check` is split into `check` (lint, Persian style, types, db smoke, unit tests, sitemap fail-closed) and `build` (build and the prerender checks), which run side by side.
- The image is built while the checks run, under a `candidate-<sha>` tag that no deploy path accepts (the manual deploy takes only `latest` or a bare sha). A new `promote` job gives it the `<sha>` and `latest` tags only after `check`, `build`, every e2e shard and the deployment dry-run are green; `deploy` waits for `promote`. The deployed bytes are the ones the dry-run tested.
- The deployment dry-run now gates the deploy. Before, it ran beside the deploy and could not stop it.
- Trivy moved to its own report-only job, so it no longer sits between the image and the deploy; its table now reaches the run summary (the file it was read from was never written).
- Docker layer cache `mode=min`: the build stage changes with every commit, so exporting its large layers each run was time spent for nothing.
- A newer push to a feature branch or pull request cancels the run it replaces. Runs on `main` are never cancelled.

**Checked:** `actionlint` clean; lint, Persian style, types, db smoke, unit tests, build, the prerender checks and the full e2e suite pass on this commit; one shard run with the exact CI command; the og script with a warm cache.

**Not verified:** the timings on GitHub's own runners, the image, promote and deploy jobs (they run only on `main`), and the first run, which starts with an empty card cache and is therefore not yet fast. Expected from the second run on: about 6 to 7 minutes to a green feature branch and about 10 to a finished deploy.

**Left as it is, on purpose:** `deploy/deploy.sh` and its waits (about 20 s of zero-downtime safety), the post-deploy crawler (it runs after the site is already live), the Dockerfile (the image still builds itself from source), and the Playwright browser download (caching it would save seconds and cost 300 MB of cache).

## 2026-12-11 — Home page: «راه شاهی», the road of every dynasty

**Directive:** owner. A home page that holds a first-time reader, always shows the next step, never loses them, and brings them back; a look rooted in Iran's own material, not generic ornament; light and fast; works fully without an account, and a signed-in reader's path follows them.

**Done in this pass**

- Hero: the gift-bearers of the Apadana stairs (the site's own Persepolis photo, shown in grey tones under a lapis overlay, credited on the hero), inside the gilded double rule of a manuscript page, with the Old Persian line of CMa («من کوروش شاه، هخامنشی», already cited in the Cyrus dossier) and the live counts as one strip. New files `public/media/home/apadana-{720,1200}.{avif,webp}` (20 KB on a phone), listed in `ATTRIBUTION.txt`.
- «راه شاهی» (`src/components/home/Road.tsx`, `road.css`, `src/lib/home/road.ts`): every dynasty of the site once, in the order of time, on one road in five eras. Fifteen great stations (number, years, the opening sentence of the dynasty's own summary, capital, ruler count, up to three dossiers, one door); the 32 smaller dynasties are named between them as «میان‌راه». On wide screens the road runs down the middle, stations alternate sides and each faces its own name in nastaliq. No sentence was written for the road: each line is cut from the summary already on the dynasty's page (`firstSentence`, tested).
- The road remembers. It reads the existing reading log (`iiraan-progress:reading`): a station is sealed once its page or one of its rulers' dossiers was read, the next great station is marked «منزل بعدی تو», and the guide above the road says how far the reader has come and where to go next. A first-time reader is sent to the Achaemenid station. Signed-in readers need nothing new: the account already syncs the reading log (`reading_progress`, `components/account/sync.ts`), so their road continues on any device; the guide says so and links to sign-in otherwise.
- After the first stop's question the reader is no longer left at a disabled «منزل بعدی» button: the caravan's next stop still opens tomorrow, and the button now leads to the road.
- «عینک ما»: the site's lens said once and plainly (a question about the safety of people's home, land and earnings; the three layers kept apart), with doors to `/property` and `/cylinder`.
- Below: today's leaf with the turning points and the daily doors, the other rooms of the site, the journeys. The dossier mosaic and the photo rows (a dozen hot-linked Commons images) were removed.

**Weight.** The gateway commits of earlier the same day (not yet pushed) had put the site's data modules into the home route's browser chunk: 2.6 MB of script, about 800 KB compressed. The builder now lives in `src/server/home/buildGateway.ts` and is loaded inside the server function's handler; a test keeps `homeApi.ts` free of other imports. The home route chunk is 32 KB (11 KB compressed); all script and style of the page together about 233 KB compressed, of which the shared entry bundle is 178 KB.

**Left for later:** a photo for each great station (each dynasty gets one as its pages are rewritten, the Achaemenids first); the shared entry bundle (178 KB compressed) and the cookie banner's size on phones are site-wide and were not touched (the banner waits for the owner's decision on analytics consent).

## 2026-12-10 — «زادگاه من»: Borazjan, dug layer by layer

**Directive:** owner (the «شهر من» spec). A city page read as an excavation from today's street down to the oldest layer, with Borazjan first, and share posters for story, post and X.

**Done in this pass**

- Data model `src/data/cities/` (one file per city; finds with period, type, summary, sources, verified; open questions; poster lines that point at a find). Borazjan: 16 finds from Encyclopaedia Iranica, the excavation literature (Sarfaraz via Zehbari 2020, Yaghmaie 2019, the Parseh geophysics paper, Matin 2020), RICHT via IRNA, UNESCO and Wikidata; 4 open questions (Tamukkan, Charkhab's purpose and date, the unexcavated nine tenths of Sang-e Siah, the undated town near Shahzadeh Ebrahim).
- `/city`, `/city/<slug>` (depth gauge, finds that open with their sources, silent layers, open questions) and `/city/<slug>/poster/<story|post|x>` (noindex landing). Province pages link to their cities.
- Posters drawn at build time by `scripts/og.ts` (`src/lib/city/poster.ts`): 1080×1920, 1080×1350, 1200×675 and the 1200×630 link preview. The reader's optional name is drawn on their device only; links carry the city and size, never the name.

**Left out (no source we could open):** a Seleucid «تل خندق» (tourism site only), the year Borazjan became a city (uncited infobox), anything for the Safavid, early Islamic and prehistoric layers.

## 2026-10-30 — The late Achaemenids, Artaxerxes I to Bessus

**Directive:** owner. Present every king after Artaxerxes I to the end of the Achaemenids, in order and with their data, each on its canonical `/king/<slug>` page (+ `/en`).

**Done in this pass**

- Shared module `src/data/late-achaemenid/` (`common.ts`: one bibliography, places, Commons photos with licences read from the Commons API, event helpers; `late.test.ts`: order, bilingual three layers, certainty notes, photo licences, cited quotes).
- Compact featured pages: `xerxes-ii`, `sogdianus` (Ctesias flagged as almost the only source; Babylonian documents go straight from Artaxerxes I to Darius II), `artaxerxes-iv` (Arses; Bagoas; Xanthos trilingual stele, flagged), and a new ruler `artaxerxes-v` (Bessus, claimant 330–329, flagged).
- Full dossier `darius-ii` (Nothos): Parysatis, the Murašû archive, the revolts, the treaties with Sparta (Thucydides 8.18, 8.58 quoted from Crawley), Cyrus the Younger in Sardis, Elephantine and the loss of Egypt; animated map of the Ionian War 412–404 (`public/media/darius-ii/`).
- Full dossier `artaxerxes-ii` (Mnemon, epithet per Plutarch and Hesychius via Iranica): Cunaxa and the Ten Thousand (Anabasis 1.1.1, 1.8.26, 4.7.24 quoted from Dakyns), Cnidus and the King’s Peace (Hellenica 5.1.31 verbatim), Egypt, the Satraps’ Revolt, the court, and the A2Sa/A2Ha building texts naming Anahita and Mithra; animated map of the Anabasis route 401–400 (`public/media/artaxerxes-ii/`).
- Full dossier `artaxerxes-iii` (Ochus): the mercenary decree and Artabazus, Tennes and the burning of Sidon, the reconquest of Egypt (temple records sold back, Diodorus 16.51), Philip and Perinthus (Arrian 2.14.4–5 quoted from Chinnock, flagged as a literary letter), the Persepolis palace, Bagoas; animated map 358–340 (`public/media/artaxerxes-iii/`).

**Disputed points flagged:** the reigns of Xerxes II and Sogdianus (Ctesias 45 days / 6½ months vs Diodorus 1 year / 7 months; unknown to Babylon); whether the Xanthos “Artaxerxes” is Arses or Artaxerxes III; Bagoas' role in the poisonings; where Bessus was executed; for Darius II: the Ctesias-only accession story and Arsites' revolt, the date of Pissuthnes' revolt (c. 422 vs 415–413), the reconstructed Elephantine Passover letter, the lost “treaty of Boeotius”, and Tissaphernes' motives (Thucydides commits to none); for Artaxerxes II: the coronation plot and Stateira's poisoning (Ctesias/Plutarch only), who killed Cyrus at Cunaxa, the undated Cadusian campaign, the location of Mount Theches, and whether the Satraps' Revolt was one movement; for Artaxerxes III: the date of the Egyptian reconquest (Iranica 346/345–343, often 343/342, Diodorus under 351/350), the scale of Sidon's destruction, Aelian's hostile Apis story, the authenticity of Alexander's letter, and the poisoning by Bagoas; for Darius III: his origin, the pretenders in Egypt and Babylon, the peace letters (Badian: likely fictitious), the site of the Persian Gates, the motive for burning Persepolis, the account of his last days, army sizes, when he fled at Gaugamela, and whether the Mosaic shows Issus or Gaugamela.

**Next:** Shutruk-Nakhunte.

## 2026-10-30 — Xerxes' murder, Artaxerxes I Longhand, and royal epithets

**Directive:** owner. Explain how Xerxes was killed and what came before and after; give Artaxerxes I (“Longhand”) a full dossier; add the kings' epithets and titles where a source names them.

**Done in this pass**

- Xerxes: new dossier section `death` (the late court, Artabanus the hazarapat, four versions: Ctesias via Photius, Diodorus 11.69, Justin 3.1, Aristotle *Politics* 1311b; Artabanus' fall; Bactria; the date from BM 32234, c. 4–8 August 465, after Stolper 1988). Life map gained `crown-prince`, `artabanus-fall` and `bactria`; `murder` is now flagged disputed (the tablet says “his son”, the Greeks say Artabanus; Aspamitres vs Mithridates). Sources added: Justin, Aristotle, Manetho fr. 70, BM 32234, Stolper 1988.
- `/king/artaxerxes-i` and `/en/king/artaxerxes-i` are featured dossiers: a 14-step life map (accession 465 to death 424/423), an 11-step western campaign map (`reign`: Inaros, the Athenian fleet, Papremis, the White Wall, Spartan bribe, Megabyzus, Prosopitis, Mendes, Cimon at Cyprus, Callias, Samos) with fleet tracks, eleven three-layer sections (life, name and titles, accession, Egypt, the Callias peace, the court, Themistocles' three cities, Ezra and Nehemiah, the Murašû archive, buildings and A1Pa, the succession), seven Commons photos and a synthesis. Verbatim quotes only from A1Pa (Lecoq via Livius), Thucydides (Hobbes), Diodorus (Oldfather), Plutarch (Perrin) and Nehemiah (KJV).
- Clip rendered with `scripts/render-campaign-clip.py … --section reign` to `public/media/artaxerxes-i/reign-{fa,en}.{gif,mp4,webm,png}`; the PNG is the og:image.
- Epithets: `src/data/epithets.ts` keyed by ruler id (Persian form, original form and language, meaning, kind = official title / later byname / patronymic, source). Shown on king page headers (fa and en, `Epithets` component), as chips on dynasty ruler cards, and in search (hay and subtitle), so “درازدست” or “Longimanus” finds Artaxerxes I. Filled for Cyrus II, Darius I, Xerxes I, Artaxerxes I, Darius II, Artaxerxes II, Ardashir I, Shapur II, Bahram V, Khosrow I and Khosrow II. Tests in `src/data/epithets.test.ts`.
- Disputed and flagged: who killed Xerxes; whether Artabanus reigned; the Bactrian leader; the Egyptian war's dates and ship numbers; the Peace of Callias; Megabyzus' revolt (Ctesias only); Ezra's date (Artaxerxes I or II); the Murašû family label on the Nippur replica; the tomb attribution; the reign length (40/41/42); the meaning of Longimanus.

**Not filled (no source opened yet):** Mithridates II “the Great” and the Parthian “king of kings”; the meaning of Parvēz.

**Next:** Shutruk-Nakhunte.

## 2026-10-30 — Xerxes I: life, the Greek war, battle diagrams and a GIF clip

**Directive:** owner. Focus on Xerxes: everything known, his life in order, the Greek war in full, shown as an animation from beginning to end.

**Done in this pass**

- `/king/xerxes-i` and `/en/king/xerxes-i` became featured dossiers. The life map has 12 dated, sourced steps, from his birth c. 518 to his murder in 465.
- New zoomed campaign map, 15 steps from the Ionian revolt to the aftermath of 479. It shows the army route and a dashed blue fleet track, and labels every step secure, probable or disputed. `CampaignMap` gained the `view`, `places`, `stamp` and `fleet` options, plus the `window.__FK_STEP_MS` capture hook.
- Schematic `BattleDiagram` component with phase-by-phase Thermopylae (3 phases) and Salamis (4 phases) diagrams. Each phase cites Herodotus book.chapter and flags debated deployments (Tuplin).
- Clip rendered from the real page by `scripts/render-campaign-clip.py` (headless Chrome + ffmpeg) to `public/media/xerxes/war-{fa,en}.{gif,mp4,webm,png}`. The GIF is under 3 MB; the PNG is the og:image. `seo()` now takes `image`.
- Ten dossier sections keep the three layers separate: life, the revolts and the Esagila myth (Kuhrt & Sherwin-White 1987; Waerzeggers 2003/4), the war, army size (Herodotus' 1.7M / 5,283,220 given as his claim; modern estimates kept separate), economy and tribute, markets and the post, religion and XPh, law, freedoms, and reception (Aeschylus, Herodotus, Ctesias flagged unreliable, Esther, *300*).
- Ten Commons photos, with licences checked via the API.

**Next:** Shutruk-Nakhunte.

## 2026-10-29 — Cylinder: full text, real 3D, property/liberty reading

**Directive:** owner. Remove every named living commentator from the product; keep the liberty/property frame. Argue from the Cylinder’s wording that it recognizes individual property and liberty. Replace the blank reconstruction with a licensed model of the actual object. Print the complete open text.

**Done in this pass**

- Site-wide purge of the previously named commentator (pages, seed, bibliography, tests, philosophy addendum). Frame remains unattributed.
- Parallel reader on `/cylinder` and `/en/cylinder`: Rogers 1912 Akkadian transliteration + English (public domain, fragment A, lines 1–36), site Persian rendering of that English, Yale join 37–45 marked empty. Property/liberty lines highlighted and anchored.
- Interpretation rewritten passage-by-passage from lines 8, 22–26, 30–34 (yoke, peaceful entry, houses, return, cults). Historical quotation stays a separate layer.
- 3D: Sketchfab photogrammetry of BM 90920 by artfletch, **CC BY 4.0** (159 photos, Reality Capture). Not an official museum scan. Photo fallback: Daderot CC0 + Mike Peel / Prioryman CC BY-SA 4.0.

## 2026-10-29 — Public origin must be the real site URL

**Bug:** production canonical, `og:url`, all sitemap `<loc>` entries, and the robots `Sitemap` line pointed at `https://iran-history.example`.

**Done in this pass**

- Site origin comes from `VITE_SITE_URL` / `APP_DOMAIN` (GitHub `PRODUCTION_URL` / `APP_DOMAIN`, default `https://iiraan.com`). Production and sitemap generation fail if that value is missing, `http://`, or a placeholder.
- Docker image build takes the same values as `ARG`s. CI and post-deploy crawls fail if any canonical or sitemap URL is not the configured origin.

## 2026-10-28 — Foundational philosophy and Cyrus Cylinder first release

**Directive:** [FOUNDATIONAL_PHILOSOPHY.md](./FOUNDATIONAL_PHILOSOPHY.md) committed verbatim as a permanent project principle.

**Done in this pass**

- Linked the directive from README, ROADMAP, AGENTS.md, and `.cursor/rules`.
- Mapped section 8 implementation priorities into ROADMAP.
- Opened a verified research log and bibliography (British Museum BM 90920, Encyclopaedia Iranica *Cyrus iv*, Finkel 2013 as catalogued edition, CAIS as one version among several, Persepolis archives). Recorded inaccessible items instead of filling gaps.
- Added a typed research content model (artifact, source text, fragment, edition, translation, passage, annotation, citation, claim with evidence layer, interpretation, media asset, review, revision) with SQL migrations, seed, repository access, and tests.
- Shipped the Cyrus Cylinder flagship in Persian (primary, RTL) and English, structured to section 4.5, with labeled evidence layers.
- Passage-level public-domain text only where the license is verified (Rogers 1912, fragment A). Other editions are summarized with links.
- Authentic Wikimedia Commons photography with recorded license and provenance. Procedural clay-cylinder 3D viewer labeled as an artistic reconstruction (no invented cuneiform); asset search documented in the research log.

See [RESEARCH_LOG.md](./RESEARCH_LOG.md) for source-by-source claims.

## 2026-10-29 — Persepolis archives (second research track) and ration explorer

**Directive:** continue [FOUNDATIONAL_PHILOSOPHY.md](./FOUNDATIONAL_PHILOSOPHY.md) §8 and open the Achaemenid economy track with sourced claims only.

**Done in this pass**

- Opened Hallock 1969 (OIP 92) introduction and table of contents from the ISAC PDF; Cameron 1948 at catalog level; Iranica Fortification / Treasury / Significance / Taxation / Economy articles. Conflicting counts (30,000 vs 20–25k; 458 vs 457; BAR/QA vs litres) are logged, not flattened. Unverified figures (16,000 kurtaš, 530 karša, 3,000 bar, *pašap*, Herodotus talents as a tablet sum) stayed out.
- Seeded two artifacts (`persepolis-fortification`, `persepolis-treasury`) into the existing research model with citation-backed claims on all three evidence layers. Philosophical claims are labelled interpretation and not attributed to the Achaemenids.
- Shipped `/archives` and `/en/archives` with an interactive ration explorer of Hallock’s A–W categories (published counts from PF ranges; only intro-verified ration facts). Each datum links to a citation; Chicago + Persian “cite this”; per-category and per-Cylinder-passage shareable hashes.
- Linked from the Cylinder page, Achaemenid dynasty page, about/sources, header/footer, home, search, sitemap, and OG/hreflang. Added a few Cylinder passage annotations from Iranica *Cyrus iv*.
- Ideas file opened at [IDEAS.md](./IDEAS.md). ROADMAP §8.9 marked in progress.

See [RESEARCH_LOG.md](./RESEARCH_LOG.md) §13 for the source table.

## 2026-10-30 — King-by-king program: Untash-Napirisha (first king in site order)

**Directive:** give every ruler, in site order, a featured dossier to the Darius standard: animated deeds map with certainty flags, three separate layers per section, licensed Commons photos, and verbatim quotes only from published translations.

**Done in this pass**

- Untash-Napirisha (Elam, Igihalkid dynasty) is the first ruler of the first dynasty. He is historical, not legendary.
- Moved his dates to c. 1340–1300 BCE (the Burnaburiash synchronism; Wiley *EAH* and Iranica *Ziggurat*). The lower chronology, c. 1275–1240 BCE (Carter 1992, UNESCO), is noted on the page. The ziggurat timeline event moved to c. 1320 BCE.
- `src/data/untash/`: 10 mapped events, 8 dossier sections and a synthesis, 15 sources, and 6 Commons photos with licences checked through the Commons API.
- `FeaturedKing.photos` and `DossierSection.photos` are generic now, so the next dossiers can carry galleries.
- The only verbatim quote is the Napir-Asu statue curse, in F. Tallon's translation (Harper, Aruz and Tallon 1992, cat. 83).
- Flagged as disputed: the Immeriya statue (a campaign, or homage to Burnaburiash; Vallat 1999, Durand 2000) and the highland-gods "policy" (Miroschedji). Abandonment of the site: Carter (c. 1000 BCE) versus UNESCO (Ashurbanipal, c. 640 BCE).
- No texts on markets, wages or ordinary people survive from the reign, and the page says so.

**Next king:** Shutruk-Nakhunte (Elam), covering the Babylonian campaign and the Hammurabi stele and Naram-Sin stele brought to Susa.

## 2026-10-30 — Darius III: Ariobarzanes and the Persian Gates; Shutruk-Nakhunte dossier

**Done in this pass**

- Darius III: new section on Ariobarzanes and the Persian Gates, a five-phase animated battle diagram (GIF/MP4/WebM, fa and en) and two map steps (repulse; the turning path). Disputes flagged: army size, the site (Stein 1940 vs Speck 2002), Ariobarzanes' end (Arrian vs Curtius), the guide.
- New «روایت مردمی» box type (`DossierSection.folk`), marked as not historical. Youtab, his "sister", appears in no ancient source; the earliest place we found her is Farrokh 2007 (no source given). A link to Iotapa of Atropatene (Cassius Dio 51.16) is offered only as a guess.
- `src/data/shutruk/`: Shutruk-Nakhunte featured page with 8 life events, a 6-step animated 1158 BCE raid map (fa/en clip), 7 dossier sections, 11 sources (Vallat/Iranica, Potts 1999, König 1965, Van De Mieroop 2015, Van Dijk 1986, Vallat 1985, Scheil 1902, Roth), 5 Commons photos with API-checked licences, and four official titles in the epithet index.
- Only verbatim quote: his Elamite inscription on the Naram-Sin stele, in Van De Mieroop's translation.
- Flagged: reign dates (1184–1155 vs Vallat's 1210–1100 dynasty), the Kassite marriage, the Berlin letter's author, the Code's erased columns (Scheil's guess), the Code's origin (Roth: Sippar), Manishtushu statues (Akkad vs Eshnunna), Hutelutush's mother (Vallat 1985), Kutir-Nakhunte II vs III.
- Left out as unverified: the Meli-Shipak kudurru as his booty, the Marduk statue, and any nickname.

**Next king:** Shilhak-Inshushinak.

## 2026-10-30 — Parthians, batch 1: Arsaces I to Mithridates II

**Done in this pass**

- `src/data/arsacid/`: shared Parthian coordinates, sources (Justin/Watson, Strabo/Hamilton & Falconer, Plutarch/Dryden-Clough, Shiji/Watson, Isidore/Schoff, Nisa ostraca, Babylonian diaries, Iranica "Arsacids ii", Assar 2006, Olbrycht, Dąbrowa, Sellwood, Curtis, Badian and others) and CNG coin photos with checked licences.
- Short pages: Arsaces I, Arsaces II, Phriapatius, Phraates I, Phraates II, Artabanus I.
- Featured: Mithridates I (map clip of Media and Mesopotamia, 148–138 BCE) and Mithridates II (clip covering Characene, the Han embassy, Armenia, Sulla and Gotarzes).
- Verbatim quotes only from Watson's Justin, Hamilton & Falconer's Strabo and Dryden/Clough's Plutarch. Shiji 123 is paraphrased.
- Flagged: Tiridates, Justin vs Strabo on Arsaces' origin, Assar's lower chronology, "Arsaces IV", Phraates II's dates and death site, Artabanus I/II numbering, Tocharii = Yuezhi, Mithridates II's parentage, the Sulla date (96 vs 92), 400 vs 4,000 free men, "feudalism".

**Next king:** Gotarzes I (`gotarzes-i`, c. 91–80 BCE).

## 2026-10-31 — Parthians, batch 2: Gotarzes I to Vonones I

**Done in this pass**

- Short pages (`dark.ts`): Gotarzes I, Orodes I, Sinatruces, Phraates III, Mithridates III, with every date flagged against the Babylonian tablets and the Sellwood/Assar/Olbrycht disagreements.
- Featured: Orodes II (reign map 57–37 BCE, animated Carrhae diagram in six phases, sections on Surena, Carrhae, Crassus' death after Plutarch, the prisoners in Merv, Pacorus I and Orodes' death) and Phraates IV (Antony's 36 BCE campaign map, the return of the standards in 20 BCE, Musa and the sons sent to Rome).
- Short pages (`late.ts`): Phraates V and Musa, Orodes III, Vonones I.
- Verbatim quotes only from Dryden/Clough's Plutarch, Watson's Justin, Whiston's Josephus and Bushnell's Res Gestae. Dio, Tacitus and Velleius are paraphrased or quoted through Iranica.
- `BattleDiagram` gained an optional `sides` legend (Parthians/Romans).
- Flagged: Mithridates III/IV numbering, the Carrhae army sizes, whether Crassus' death was a trap, the Shami statue as "Surena", the Liqian legend, the Gindarus anniversary, Orodes' death (parricide vs grief), the thirty brothers, Phraaspa's site, the 20 BCE date and treaty, who gave Musa, the incest story, Orodes III's death (feast vs hunt).
- Left out as unverified: Surena's personal name, any epithet for Phraates IV beyond the coins, Tacitus quoted verbatim.

**Next king:** Artabanus II (`artabanus-ii`, 12–38 CE).

## 2026-10-31 — Parthians, batch 3: Artabanus II to Vologases III

**Done in this pass**

- Carrhae perf: the pages never load the GIFs. They play MP4/WebM with a poster, and the GIFs (including the new 640px share copy) are download links only.
- `common.ts`: new coordinates (Nehardea, Nisibis, Cilicia, the Arsanias, Hatra, Spasinou Charax, Vologesocerta, the Alans), new sources (Tacitus *Annals*/Church & Brodribb, Josephus *Antiquities*/Whiston, Iranica "Artabanus iii", Boyce "Gōdarz", Kellens "Avesta", Kahrstedt 1950, Dąbrowa 1983, Hou Hanshu/Hill) and coin and relief photos (CNG CC BY-SA 3.0, Gdr public domain, Lendering CC0), with licences checked.
- Featured: Artabanus II (`artabanus2.ts`). Sections cover his origin, Rome and the "lands of Cyrus" letter, the king and the nobles, Asineus and Anileus, the two exiles and Izates, and Seleucia's senate.
- `brothers.ts`: Vardanes I, Gotarzes II (Meherdates, Mount Sambulos, the Bisotun "Gotarzes" relief) and Vonones II.
- Featured: Vologases I (`vologases1.ts`). Sections cover Armenia 52–63, Rhandeia, the crown at Nero's statue, Vardanes II inside, and the Avesta tradition.
- `second-century.ts`: Pacorus II (with Artabanus III and the Han envoy/gift inside), Osroes I (Trajan's war, Hatra, Hadrian) and Vologases III (with Le Rider's Vologases II inside, and the Alans).
- Verbatim quotes only from Church & Brodribb's Tacitus and Whiston's Josephus, each checked against the Wikisource or Gutenberg text. Dio and the Hou Hanshu are paraphrased or reached through Iranica.
- Flagged: who succeeded Artabanus II (Vardanes or Gotarzes), how Gotarzes was related to him, the date of the bridge meeting (Tiberius or Caligula), Tacitus vs Josephus on the exiles, the causes of the Seleucia revolt, the Bisotun relief as Gotarzes II (Herzfeld vs Chaumont), the Shahnameh Gōdarz link (legend), Vonones II as king of Media or Armenia and whether he reigned at all, the Charinda/Sindes and Sambulos sites, the "yoke" rumour, the "Valaxš" of the Avesta as Vologases I, the date of Vologases I's death, Le Rider's Vologases II/III numbering, Tiaozhi = Characene, "Manqu" = Pacorus, and the Parthians blocking Gan Ying.
- Left out as unverified: Dio's account of Tiridates in Rome, Vologesocerta's founding, Pacorus II and Decebalus, and any quote from Dio or the Hou Hanshu.

**Next king:** Vologases IV (`vologases-iv`, 147–191 CE).

## 2026-10-31 — Parthians, batch 4 (last): Vologases IV to Artabanus IV

**Done in this pass**

- `common.ts`: new coordinates (Hormozgan near Golpayegan, Edessa, Syria, Firuzabad), new sources (Herodian/Echols on Livius, Iranica "Ardašīr I") and coins for Vologases IV, Osroes II, Vologases V, Vologases VI and Artabanus IV (CNG CC BY-SA 3.0, Gdr public domain), with licences read from the Commons API.
- `vologases4.ts`: Vologases IV (the war of 161–166, Seleucia and Ctesiphon at the end of 165 or early 166, the epidemic) and Osroes II, a coin-only king newly added to `classical.ts`.
- `severan.ts`: Vologases V (Severus' war of 195–199, the sack of Ctesiphon on 28 January 198, Hatra, the new provinces, Pāpak's revolt) and Vologases VI (the split with Artabanus).
- Featured: Artabanus IV (`artabanus4.ts`), with a reign map from 213 to 224 and a clip, and an animated four-phase Nisibis diagram with fa and en clips. Sections cover Caracalla's proposal, Nisibis and Hormozgan.
- Verbatim quotes only from Echols' Herodian (3.9.11–12, 4.10.4, 4.11.5, 4.14.6, 4.15.4, 6.2.7). Cassius Dio (LacusCurtius) could not be fetched; nothing is quoted from him, and his version is reached only through Iranica.
- Flagged:
  - Herodian vs Iranica on the proposal: Herodian has Artabanus accept, followed by the massacre, while Iranica has him refuse.
  - The massacre's site.
  - Nisibis: Herodian calls it a draw, but Iranica reads it as a Roman defeat (50 million denarii).
  - The 28 April 224 date (Nöldeke, "probably").
  - Hormozgan's site.
  - The 226 coronation.
  - The order of Ctesiphon and Hatra in 198 (Herodian vs Iranica/Dio), and Herodian's "Artabanus" for Vologases V.
  - The Vologases numbering in Iranica's "Ardašīr I".
  - The end dates of Vologases IV, V and VI, and the 227/228 coin of Vologases VI.
  - The Antonine Plague link.
  - Osroes II's existence beyond coins.
- Left out as unverified: Dio's account of the Arbela tombs (given only via the Livius note), details of the destruction of Seleucia in 165, Artabanus' regional base, and any Tabari quote.

**Next king:** Ardashir I (Sasanian) (`ardashir-i`, 224–242 CE).

## 2026-10-31 — Sasanians, batch 1: Ardashir I to Narseh

**Done in this pass**

- Featured: Ardashir I (`ardashir-i`) and Shapur I (`shapur-i`), each with a reign map and clip; Shapur I also has an animated Edessa battle diagram (fa/en GIF). Quotes are verbatim from published ŠKZ translations, with citations.
- `CampaignMap.tsx` / `featured/types.ts`: optional `dy` place-label shift (the `left` flag mirrors in RTL); used to separate the Ctesiphon and Misiche labels on the Shapur I map.
- `common.ts`: Satala and Ahvaz coordinates.
- `short.ts`: Hormizd I, Bahram I, Bahram II and Bahram III. Flagged: the regnal chronology (Shahbazi vs Skjærvø/Weber) and Mani's death year (274 Henning vs 276 Weber). Bahram III's surrender comes from Paikuli; only his later fate is unknown.
- `narseh.ts`: Narseh, covering Paikuli (NPi §4 and §91, tr. Skjærvø), Galerius (Callinicum 297, Osxa 298) and the Peace of Nisibis. Flagged: the treaty year (298 per Iranica vs 299). The clauses are not listed, because the treaty text does not survive; only Petros Patrikios' summary is mentioned.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Hormizd II (`hormizd-ii`).

## 2026-10-31 — Sasanians, batch 2: Hormizd II to Bahram V Gur

**Done in this pass**

- `short2.ts`: Hormizd II (`hormizd-ii`) and Adur-Narseh (`adur-narseh`).
- Featured: Shapur II (`shapur-ii`), with a reign clip and an animated battle diagram of Julian's 363 campaign (fa/en GIF). The womb-crowning story is labelled as tradition.
- `short3.ts`: Ardashir II, Shapur III, Bahram IV and Yazdegerd I. Quotes are verbatim from Agathias (tr. Frendo), Procopius (tr. Dewing) and the Sasanika ŠTBn-II translation. Flagged: the Armenian partition date (Shahbazi vs Klíma) and Yazdegerd I's guardianship of Theodosius II (Agathias doubts it). Items found only on Wikipedia were left out, including Shapur III's tent story.
- Featured: Bahram V Gur (`bahram-v`), with a reign clip and an animated Kušmēhan battle diagram. Flagged: the lions-and-crown ordeal, the identity of the eastern enemy (Klíma vs Grenet) and the date of the Anatolius embassy (Dewing's margin gives 441, under Yazdegerd II). The Haft Peykar section is labelled as tradition, and tests check both labels.
- `common.ts`: Arbela, Caucasus and Constantinople coordinates.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Yazdegerd II (`yazdegerd-ii`).

## 2026-10-31 — Sasanians, batch 3: Yazdegerd II to Zamasp

**Done in this pass**

- Featured: Yazdegerd II (`yazdegerd-ii`), with a reign clip and an animated Avarayr (451) battle diagram (fa/en GIF), after Elishe (tr. Thomson) and Łazar Pʿarpecʿi. Flagged: the army sizes and Elishe's date and Maccabean framing.
- Fix: removed the unsupported claim that the treaty of Nvarsak (484) gave the Armenians religious freedom. The page now says only what Chaumont reports: Balash made peace with Vahan Mamikonian and made him marzban.
- `short4.ts`: Hormizd III, Balash and Zamasp (`jamasp`). Flagged: the Hephthalite help for Peroz (labelled as tradition), whether Balash was Peroz's brother or son, and Zamasp's fate (pardoned, blinded or executed).
- Featured: Peroz I (`peroz-i`), with a reign clip and an animated Hephthalite trench diagram. Every trench phase is marked disputed because it rests on Procopius alone. Procopius 1.3–1.4 is quoted verbatim, including his own doubt about the pearl. The famine's scale is also flagged.
- Featured: Kavad I (`kavad-i`), with a reign clip and animated Dara (530) and Callinicum (531) diagrams, after Procopius 1.13–1.18. The Mazdak section names every source as hostile or outside, sets out the scholars' dispute (Shahbazi, Kreyenbroek, Schindel, Gaube) and keeps the property-rights reading separate, as our own. Amida (503) is covered with Procopius 1.7 verbatim.
- `common.ts`: Avarayr, Damghan, Ray, Balkh, Dara, Martyropolis and Albania coordinates.
- Battle diagram unit ids are now unique per side on the Kavad page; shared ids had left ghost labels in the clip.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Khosrow I (`khosrow-i`).

## 2026-10-31 — Sasanians, batch 4: Khosrow I to Bahram VI Chobin

**Done in this pass**

- Checked the dark gap at the bottom of the Kavad I fa screenshot. It was not a page bug: the reveal-on-scroll sections had not fired before the full-page shot. The screenshot script now scrolls through the page first, and the shots were retaken.
- Featured: Khosrow I Anushirvan (`khosrow-i`), with a reign clip (including the schematic sea route to Yemen) and an animated diagram of the capture of Antioch (540) after Procopius 2.8. The tax reform and land survey section gives the scholars' dispute (Grignaschi vs Rubin) and keeps the property-rights reading separate, as our own. Other sections cover the Endless Peace (532), the Lazic War, the Hephthalites and Turks, and the Athenian philosophers (Agathias 2.28–2.31 verbatim). Flagged: the date of the Hephthalite defeat (Bivar vs Shahbazi) and the Gondēšāpur "academy", which Iranica calls unproven. The Borzuya herb tale and chess are labelled as tradition, and the chain of justice as legend (Siyasatnama); tests check all three labels.
- `classical.ts`: the Khosrow I summary no longer mentions a Gondēšāpur university. The Bahram Chobin summary now reads "a king from outside the Sasanian house" instead of "the only non-Sasanian king of this period".
- Hormizd IV (`hormizd-iv`): a short page with the Menander and Nöldeke judgments quoted from Shahbazi's Iranica article. Flagged: the Turkish-khagan mother (Shahbazi calls it chronologically impossible) and Khosrow II's part in his father's murder.
- Featured: Bahram VI Chobin (`bahram-chobin`), with a reign clip (the 588–589 eastern victory, the march on Ctesiphon and the flight east) and an animated diagram of the final battle of 591. Flagged: the chain-and-spindle story (Theophylact's Albania version), the date of the coronation (summer 590 vs Nowruz 591) and the place and length of the final battle (Urmia and three days vs Ganzak and one day, Shahbazi vs Howard-Johnston). The Bahrām Čōbīn-nāma section is labelled as a literary tradition.
- `common.ts`: coordinates for Petra, Phasis, Weh-Antioch, Bukhara, Baykand, Herat, Sanaa, Hadramaut, Ubulla, Ganzak (approximate), Nahrawan, Urmia, Darband and Qumes.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**Next king:** Khosrow II (`khosrow-ii`).

## 2026-10-31 — Sasanians, batch 5: Khosrow II to Yazdegerd III (Sasanian program complete)

**Done in this pass**

- Featured: Khosrow II Parviz (`khosrow-ii`), with a reign clip of the 602–628 war and an animated Nineveh (627) diagram (fa/en). Sections cover his flight to Byzantium and Maurice, the war, Nineveh, Hira and Dhi Qar, Taq-e Bostan, Shirin and Barbad (labelled as tradition), and his fall and death. Flagged: the war's start date, the date of Dhi Qar, and the dating of the Taq-e Bostan iwan.
- `short5.ts`: Kavad II Sheroe, Ardashir III and Shahrbaraz.
- Boran (`boran`): a featured-level page on her rise, justice measures and coins. Flagged: the vizier's name (Tabari vs Sebeos) and the True Cross return.
- Azarmidokht (`azarmidokht`): her page, with the 630–632 claimants grouped. Flagged: the two Tabari accounts of her death and the numbering of Hormizd V/VI.
- Featured: Yazdegerd III (`yazdegerd-iii`), with a reign clip (Ctesiphon to Marw, then Zaranj and Suyab) and animated Qadisiyyah and Nahavand diagrams (fa/en). Sections cover Qadisiyyah, the fall of Ctesiphon, Nahavand, the flight east and death near Marw, and Peroz and Narseh in China. Flagged: the dates of both battles (Morony, Pourshariati, Bosworth), Tabari's conflicting accounts of the death, his age at accession, and the two Tang histories on Peroz. Verbatim quotes come from Lewental (Iranica) and Tabari XV (tr. Humphreys).
- `scripts/render-campaign-clip.py`: the battle-phase counter is now read from "Phase N / M" only. A date like 636/637 had been read as 637 phases, which made the render hang.
- All new photos come from Commons with verified licences and are recorded in `public/media/ATTRIBUTION.txt`.

**The Sasanian program is complete, from Ardashir I to Yazdegerd III.**

## 2026-10-31 — Shilhak-Inshushinak, and a new rulers-at-a-glance page

**Done in this pass**

- Featured: Shilhak-Inshushinak (`shilhak-inshushinak`), the Middle Elamite king after Shutruk-Nakhunte and Kutir-Nakhunte. The page has a dossier, a timeline of ten events, an animated campaign clip (fa/en) of the raids towards the Diyala, Babylonia and Arrapha/Nuzi, and epithets from his own inscriptions (King of Anshan and Susa; beloved servant of Kiririsha and Inshushinak; enlarger of the kingdom; son of Shutruk-Nakhunte). Sections cover the sources, his life, titles, campaigns (no army account survives; the page says so), building (the rebuilt “grove” temples and the Liyan quote), religion (the Sit-shamshi bronze), law (the Kuk-kirmash quote, with our reading clearly marked as interpretation), economy and family.
- Sources: Vallat (Encyclopaedia Iranica, “Elam i” and “Susa ii”), Basello 2016, Potts 1999 (ch. 7), König 1965 (EKI 32–59), Vallat 1985, Harper et al. 1992 (no. 87), Gautier 1909, Louvre collection records (the Sit-shamshi Sb 2743, the stele Sb 147 = EKI 48, and the inscribed bricks Sb 1619 and Sb 20714) and British Museum records (the Bar-Uli chalcedony; Liyan).
- Quotes are the Louvre’s published French translations, marked `lang: 'fr'`. The Persian renderings are ours, and the page says so. The dossier model now supports French and German translations in quotes.
- Flagged on the page: the reign dates (c. 1150–1120 vs 1140–1120), the order and placing of the EKI 54 place list, Vallat’s brother–sister marriage reconstruction (disputed), the numbering of Kutir-Nakhunte II/III, the Bar-Uli object’s findspot, and the Susa campaign step (disputed). The Louvre brick Sb 11945 is captioned neutrally as an inscribed brick.
- New feature: `/kings` (“فرمانروایان ایران در یک نگاه”), a reign ribbon of all 216 rulers in 24 dynasty lanes. It has era presets, zoom and pan, and it packs overlapping reigns (rival claimants) into separate rows. Featured dossiers are marked ★. Tapping two bars (or picking from two lists) opens a comparison card with both reigns on one axis, each reign’s length, epithet chips, and the overlap or gap in years (counted with no year 0). The state lives in the URL (`?a=&b=&from=&to=`), so a comparison can be shared. A “longest reigns in our data” list marks early dates as traditional and approximate. Pure helpers live in `src/lib/reigns.ts` and are tested. The page is in the nav, the footer, the sitemap and the prerender list.
- Not verified: page numbers in Potts 1999 (only the chapter is cited).

**Next king:** Deioces (`deioces`), the first Median king. He is known only from Herodotus, so the page must be labelled as Herodotus’ tradition, with the Assyrian “Daiukku” evidence kept separate.

*Correction (2026-10-31): this “Next king” line is out of date. Deioces, Cyaxares and Astyages were done in later passes (see below), and the program then moved on through the post-Islamic dynasties.*

## 2026-10-31 — Catch-up: passes recorded only in commit messages

These passes were committed without a log entry. Each one is listed here with its commit, so the log matches the history again.

- Elam and the Medes: 11 sourced Elamite rulers from Awan to the last Neo-Elamite king, and sourced Median entries with Herodotus’ tradition labelled (`0dd193d`). Featured Cyaxares, with the Nineveh campaign from ABC 3 (`cb7ca99`). Featured Deioces and Astyages, with the Assyrian and Babylonian evidence kept apart (`cb872ab`).
- Seleucids: sourced descriptions; Antiochus V–VII and Alexander Balas added; the dynasty now ends at 129 BCE (`c7c929b`).
- Tahirids (`424fb91`), Saffarids with featured Yaʿqub b. Layth (`38d27da`), Samanids with featured Esmaʿil (`eacd5c9`), Ziyarids (`d212831`), Buyids with featured ʿAdud al-Dawla (`fcd799d`), Ghaznavids with featured Mahmud (`1cd66ff`), Seljuks with Alp Arslan, Manzikert and Malikshah (`4e31e7a`), Khwarazmshahs (`2719e36`), Ilkhanids with Hulagu and Ghazan (`26e38da`), Timurids with Timur, Shahrukh, Gowharshad and Ulugh Beg (`040f128`), Qara Qoyunlu and Aq Qoyunlu with featured Uzun Hasan (`bed6b0f`).
- Safavids with featured Ismail I and Abbas I (`0e84a8f`), Afsharids with featured Nader Shah (`853aef1`), Zands with featured Karim Khan (`48d9ca5`).
- Qajars I: first Agha Mohammad Khan and Fath-Ali Shah work, the Russo-Persian wars, and the Golestan and Turkmanchay texts from Hurewitz (`0bb5f05`).
- Map and media fixes along the way: `cf92b39`, `990fba1`, `466afc1`, `8daf192`, `d6ac4d9`, `32f1b98`, `0c0c61b`.

## 2026-10-31 — Qajars II: Agha Mohammad Khan featured

**Done in this pass**

- Featured: Agha Mohammad Khan Qajar (`agha-mohammad`). The page has 16 life events, a life map, a campaign map and clip (fa/en) running Tehran → Shiraz → Kerman → Bam → Ardabil → Shusha → Tiflis → Moghan → Mashhad → Shusha, and epithet chips (Āḡā; Pīrān-e Vēsa, marked “is said”). Sections cover his castration and years as a hostage in Shiraz, Tehran as the new capital, Shiraz and Kerman (the 1794 massacre and blindings, reported with Perry’s figures; the popular “counted eyes” story is not repeated because it is not in our sources), Lotf-Ali Khan’s end, the Caucasus and the sack of Tiflis, property and the treasury, the state (army, religion, law), and his murder at Shusha. Each section keeps the evidence, our reading and modern memory apart. The property section is clearly labelled as our reading.
- Images (all Wikimedia Commons, licences read from the Commons API): the V&A portrait (c. 1840), a portrait dated 1795 (via Sotheby’s; the date is the catalogue’s), three folios of Saba’s *Shahanshahnameh* (British Library, I.O. Islamic 3442) captioned as court art, and a Rasht gold coin (CC BY-SA 2.5).
- Fixes: the Iranica article “Āḡā Moḥammad Khan Qājār” is by J. R. Perry. It had been credited to Hambly, and this is now corrected everywhere. Hitchins’ “Georgia ii” (Iranica) was added as a source. On the Fath-Ali page, the date disputes are now flagged: Tehran accession 1786 (Amanat) vs 1788–89 (Perry); Tiflis September 1795 (Hitchins) vs spring 1796 (Perry); death 17 June 1797 (Perry) vs May 1797 (Amanat).
- Epithets: Agha Mohammad Khan (Āḡā; Pīrān-e Vēsa). Fath-Ali Shah: Bābā Khan, Jahānbānī, Šāhanšāh, Ḵāqān (all from Amanat, Iranica).
- The Qajar dynasty entry was rewritten: sourced summary and ruler descriptions, plus 1792 Shiraz, 1794 Kerman, 1796 coronation and Mashhad, and the 1797 murder.
- Tests: date-dispute flags, Kerman and Tiflis figures with their source, Perry (not Hambly) attribution, and the campaign order. The prerender crawler now includes `/king/agha-mohammad` and `/en/king/agha-mohammad`.
- Not verified: Hambly’s chapters in *CHI* VII were not consulted directly; the 1795 date on the Sotheby’s portrait; the name “Krtsanisi” (it is not in Perry or Hitchins and is used here as the conventional name of the battle).

**Next king:** Fath-Ali Shah (`fath-ali`) enrichment (court art, the princes’ system, the 1804–13 and 1826–28 wars as campaign clips), then Mohammad Shah (`mohammad-shah`).

## 28 Mordad page recheck (2026-12-12)

**Done in this pass** (branch `feature/mordad-recheck`)

- The opening of `/event/28-mordad` (imported "dossier": five chapters, a comparison table, a timeline, a ten-chapter essay and its conclusion) is replaced by a short nine-step guide, `src/data/mordad28/guide.ts`, rendered by `MordadGuide`. Each step has a certainty label (secure / probable / disputed) and sources from the page's own bibliography.
- Why: the imported text carried working notes addressed to the author, a line saying a chapter was held back, claims with no source (a "social security law", aircraft in the Iran–Iraq war), a Tudeh "immediate danger" line that contradicted the analysis section citing the 1953 intelligence estimate, and strong causal claims about later decades with no evidence.
- Bibliography: the claims-repository entry and the note that named it are removed (every card already cites scholarly sources); two polemical Telegram posts are dropped together with the analysis passages that cited them; one Tadayyoni post on the referendum (10535) is added, attributed by name as his reading.
- Wording: the Afshartus line now says "according to Gasiorowski"; the trial entry separates the 1953 verdict from Fatemi's execution in November 1954.
- Tests: the old dossier test is replaced by one for the guide (sources resolve, both languages, no working notes or excluded names).
- Not verified: Mahdi Tadayyoni's Telegram posts were read as page text only (not his audio talks); the Kashani 41–31 vote and the figure of 548 Tudeh officers are carried over from the earlier sources and were not re-checked.

## 2026-12-12 — «انجمن»: an X-style space for readers

**Done in this pass**

- New `/anjoman`: short posts (500 characters), answers that nest, likes, bookmarks, #tags, @names, a «دربارهٔ» card for a page of the site, notices (answers and likes), a hot tab and a following tab. Details and rules: `docs/agora.md`.
- Deep threads: one table with `root_id`, `depth` and `path`; the page shows the post in focus with the chain above it (folded when long) and the best answers with their best two beneath; three levels open in place, then «ادامهٔ گفت‌وگو». No page ever renders a whole thread.
- Abuse: rate limits per reader and per address, duplicate and flood checks, no links for accounts under a day, reports that hide a post at 3 distinct reporters (2 for new authors), admin queue at `/anjoman/mod`. `/admin` untouched.
- Storage: migration `c0013_agora` (additive), sqlite and memory adapters, 12 service tests per adapter, 5 e2e flows on both viewports. Menu: «انجمن» in the «من» group (marked new) and in the explore catalog; profiles link to a reader's posts.
- Not verified: behaviour under real traffic; moderation load.

**Open for the owner:** a paragraph in the privacy policy about public posts; whether search engines may index `/anjoman`; whether the home page should point to it.


## 2026-12-14 — فال حافظ: دعا، چرخش و تفسیر

**Done in this pass**

- The fal button now opens a full-screen ritual: the traditional invocation appears line by line («ای حافظ شیرازی، تو محرم هر رازی…»), the reader says «نیت کردم؛ فال بگیر», a lapis-and-gold wheel turns while ghazal numbers and opening lines flicker and slow, then one ghazal is drawn (crypto random) and opened with `?fal=1`. Esc closes it; reduced motion skips the spin; without JavaScript the link still opens the ghazal index. Pure SVG and CSS, no images (`Fal.tsx`, `fal.css`).
- New data `src/data/library/hafez/fal/N.json` for all 495 ghazals: a short title, an overview, one interpretation per bayt and a «پیام فال». It is the site's own reading, labelled as such, with no named sources or scholars. Loaded lazily per ghazal like the ghazal text itself.
- Ghazal page: after a fal draw, a «فال تو» card with the message sits on top; every ghazal page gets a «تفسیر بیت‌به‌بیت» section. Meta description mentions it.
- Tests: `fal.test.ts` (495 readings, one entry per bayt), e2e `hafez-fal.spec.ts`; the Persian style check passes (nine «می» = wine entries allowlisted).
- Not verified: the interpretations were written in batches and spot-checked, not reviewed line by line by a Persian-literature expert; disputed bayts carry both readings.


## 2026-12-15 — Nard SEO and deploy image cleanup merged to main

**Done in this pass**

- Merged `feature/nard-seo`: SEO title, heading and share card for the Nard landing page (unit tests: 1502 pass, 0 fail; e2e not run locally).
- Deploy scripts (`deploy/deploy.sh`, `deploy/deploy-zero-downtime.sh`): old images are now removed keeping the newest 3 (current plus two for rollback). `docker image prune` alone never removed the old sha-tagged images. Not run against the server yet; it takes effect on the next deploy.
- Left out: the kings and dynasties texts (`feature/dynasty-texts`) live only in a cloud thread and were not available in this checkout.

## 2026-12-14 — Achaemenid kings: a plain story and a labelled reading on seven pages

**Done in this pass**

- Seven king pages (Darius I, Xerxes I, Artaxerxes I, Darius II, Artaxerxes II, Artaxerxes III, Darius III) now open with the same short sourced story and the site's own reading in a separate frame, the pattern first built for Cyrus II. Five to seven short chapters each, simple Persian and English; every chapter names its sources and adds no fact beyond what the dossier already cites.
- Where the account is only Greek (the war with Greece, the last years of Darius III, the Sidon and Egypt campaigns) the text says so. Disputed dates and numbers are called disputed; legend is called legend.
- Tests: the generic featured-king test checks every chapter's sources and both languages; `e2e/king-story.spec.ts` checks the chapter counts and the label «برداشت ما» on all seven pages, and that a king without a story (Xerxes II) is unchanged.
- Not verified against sources outside the repository (the cloud container cannot reach Iranica or Livius); every sentence was checked only against the dossiers and bibliographies already in the repo.

- New short dossiers for Cambyses II and Bardiya (before: one paragraph each), with story and reading. Facts checked on 2026-12-14 against Iranica (Dandamayev, «Cambyses ii»), Livius (Cambyses II, two parts), the Behistun inscription and, for the scholars' debate on Bardiya and for Udjahorresnet, Wikipedia as a second-hand source. Photos reuse the two Behistun files already checked for /place/bisotun.
- Not verified: Herodotus and Ctesias were not read at first hand; the two Wikipedia pages are second-hand; Iranica «Bardiya» and Livius «Bardiya» were not reachable.

**Open for the owner:** read the stories; Teispes, Cyrus I and Cambyses I still have one paragraph each.

## Seleucids, Parthians and Sasanians: plain stories (branch feature/dynasty-texts)
- Seleucus I–IV and Antiochus III: fuller texts in `src/data/ancient.ts`, checked against Iranica (Strootman).
- Plain sourced story and a labelled reading for Arsaces I, Mithridates I and II, Orodes II, Phraates IV, Vologases I (`src/data/arsacid/stories.ts`) and Ardashir I, Shapur I, Khosrow I (`src/data/sasanian/stories.ts`).
- Not verified first-hand: the Parthian and Sasanian stories rest only on the dossiers already in the repo; classical authors (Tacitus, Justin, Procopius, Zosimus and others) were not read directly.
- Still plain paragraphs: other Parthian and Sasanian kings.


## 2026-12-17 — The reader's journey log, points and ranks, a fuller social layer, a new admin panel

**Done in this pass**

- CI: `e2e/menu.spec.ts` («desktop keyboard: arrows walk a panel…») failed on main because `/explore#dynasties` scrolled to the heading before cards above it finished filling in, which pushed it out of view. `/explore` now keeps a hash target in view until the page settles or the reader touches it (`src/lib/hashAnchor.ts`). The failure was a timing flake, not caused by the commit it ran on.
- First-party journey log (`docs/journey.md`): table `page_views` (migration `c0017_journey_social`, additive), one small POST per page view. No IP, user agent or cookie; path only; attentive time and scroll depth. Not logged: Do Not Track, Global Privacy Control, visitors who declined analytics, readers who switched it off, and `/admin`, `/account`, `/me`. Rows are pruned after 400 days.
- Points and ranks, computed from existing data and never stored (`src/lib/standing.ts`): eight ranks. A page returned to on five different days earns the badge «دلداده».
- `/me`: rank card on the overview, new tabs «سفر من» and «شبکهٔ من», and «حریم نمایه» switches that save at once.
- `/u/<username>`: tabs for posts, answers, likes, comments, followers and following, all paged by cursor. Private profiles now take follow requests; the owner accepts or declines. Likes are hidden unless the owner shows them; favourites have their own switch.
- Admin: `/admin` is now an overview (numbers with change from the period before, daily chart, top pages, exit pages, entry pages, paths, hours, devices, sources, latest visits, moderation queue); new `/admin/pages`, `/admin/visits`, `/admin/reader` (one reader's file with seen and not-seen pages). Names in `/admin/users` link to the file.
- Tests: unit and service tests on both storage adapters; `e2e/journey-log.spec.ts` on phone and desktop. Screens were looked at in a headless browser at 1280 and 390 px.

**Decided without the owner (he asked for this); easy to change**

- Likes are private by default; favourites public by default.
- A reader's «انجمن» posts stay public even when the profile is private.
- Visitors who declined the analytics banner are not logged either, so admin numbers are lower than real traffic.
- `/admin` now opens the overview instead of redirecting to the users list.

**Not verified**

- Not tried against the production database; the migration only adds tables, indexes and three columns with defaults.
- With real traffic the overview queries are untested for speed (they use the new indexes; the log is pruned at 400 days).
- Lint could not run with the repo's plain `npm run lint` on this machine (other checkouts under the folder confuse the parser); it was run with an explicit project root and is clean.

**Open for the owner:** the privacy paragraph in `/about` does not mention this log. It was not edited; decide whether it should.


## 2026-12-17 — Audience report: address, city, device, VPN guess, and steps inside features (branch, not merged)

**Done in this pass**

- `visit_facts` and `feature_events` (migration `c0018_audience`, additive). Each visit keeps its IP address, the country and city Cloudflare gives for it, system and browser, the device's clock zone, language, screen, campaign tags, and a labelled guess whether it is Iran, Iran behind a VPN, another VPN, or abroad.
- New admin pages `/admin/audience` (press any row to filter; filters live in the address) and `/admin/features` (a funnel per feature and the latest steps). Visit lists and one visit's page show place, machine and address; a reader's file shows their steps.
- `logStep(feature, step, props?)` in `src/lib/featureSteps.ts` for the new shareable features.
- Tests: `src/server/journey/audience.test.ts` on both adapters; `e2e/journey-log.spec.ts` opens the two pages.

**Not verified**

- The Cloudflare headers were simulated in tests and screenshots; they were not observed on the live site. Whether `CF-IPCountry` already arrives at the origin, and the exact spelling of city names, will only be seen in production.
- No feature calls `logStep` yet, so the features page was only seen empty and through service tests.

**Open for the owner:** the `/about` privacy text must change before this is merged (the site now stores IP addresses); cities need «Add visitor location headers» switched on in Cloudflare.

## 2026-12-27 — «نقشه‌بازی»: cities on the map, zoom, city questions (branch `feature/mapgame-cities`, not merged)

- The map of `/mapgame` is larger (beside the question on wide screens), with zoom by buttons, pinch, drag and ctrl+wheel.
- 90 cities (every provincial capital, then the most populous, at least 25 km apart), from the site's Wikidata index: `scripts/mapgame-cities.ts` writes `src/data/mapgame/cities.ts`, a chunk of about 2 KB gzip loaded on the page only. A test keeps every city inside its own province's outline. گلستان (a city of Tehran province) is left out because a province has the same name.
- Rounds: «آمیخته» (5 provinces, 5 cities; the default), «استان‌ها», «شهرها». Still ten questions and one point each, so the public table and its daily cap are unchanged. «گشت روی نقشه» names more cities with zoom and links to each city's page.
- City dots are not drawn during a province question (a capital would give its province away). A tap between two dots zooms in instead of counting.
- A second quick tap on a right answer can no longer score twice.
- The game left `PlayPages.tsx` for `src/components/play/mapgame/`, so the other play pages no longer load the province outlines through it.
- Steps for the admin: `mapgame` open, start, finish, explore, city-open.
- Not tried on a real phone (pinch and drag were not exercised by the tests).

## 2026-12-27 — «نقشه‌بازی»: every county and the smaller towns

- Two new rounds: «شهرستان‌ها» (478 counties, each shown at its centre town; the question names the centre and the province) and «شهرهای کوچک» (751 towns under 100,000 that are neither on the big list nor a county centre, at least 4 km apart). The map opens on the province of the question and draws only its dots; a province with fewer than four is not asked. All dots are now one size.
- On the free map county centres appear from zoom ×3 and towns from ×5.5.
- Data: `scripts/mapgame-places.ts` (Wikidata CC0 and the site's city index), two chunks fetched only when needed (about 10 and 14 KB gzip).
- Left out, no coordinates that could be checked: ابوموسی (its island is not on the outline), بشاگرد، درگزین، خانمیرزا، فلارد، ابوالعباس. «برخوار و میمه» is dropped as outdated. Against the county counts in `src/data/provinces`: East Azerbaijan 22/23, Chaharmahal 10/12, Kerman 24/25, Hormozgan 11/13, Hamadan 9/10, Isfahan 29/28.
- مروست is its own county in Wikidata (not part of خاتم). Villages are not included.

## 2026-12-27 — «نقشه‌بازی»: villages, behind their own button

- «روستاها (چالش بیشتر)»: off until pressed. 833 villages (Wikidata CC0, population 1500 or more; the figures may be old, so this is a selection of better-known villages). The question names the دهستان and the province, and the map opens on the province. Villages that are now cities in the site's index, or within 2 km of one, are left out (36), as are 42 that could not be told apart from a neighbour.
- The list is its own chunk (about 14 KB gzip), fetched only when the button is pressed. Villages are not on the free map.
- Scoring is the same as the other rounds: ten questions, one point each, same daily cap. Admin steps carry `kind=village`.
- Built by `scripts/mapgame-places.ts` with the county and town lists.

## 2026-12-27 — «نقشه‌بازی»: county borders (branch `feature/mapgame-borders`, not merged)

- A county round now draws every county of the province, and tapping a county's area answers it; the dot of its centre stays. Right and wrong counties are filled green and red.
- Town and village rounds, and the free map from zoom ×3, show the county borders as a background. There are no open village borders, so villages (and towns) stay dots; nothing is invented. After an answer the county that holds it is lit.
- Borders: OpenStreetMap admin_level 5 (ODbL), `scripts/mapgame-borders.ts`, one JSON per province (about 59 KB gzip in all, under 5 KB fetched for a question). geoBoundaries ADM2 was not used: it is from 2017 with 432 units against 478.
- 473 of 478 counties have a border. Dot only: فرخشهر، ترکمانچای، میمه و وزوان، پلدختر، مانه و سملقان (their centres lie in another county's polygon).

## 2026-12-30 — «چهار گوشهٔ من» (branch `feature/four-corners`, not merged)

- New share feature `/corners`: the home towns of four grandparents on the province map, four threads into one knot, a card per town, and a picture in four sizes. Modelled on `/seen`; see `docs/corners.md`.
- Facts only from data: population, oldest recorded layer and first timeline event of each town (the `/city` dig), provinces covered, great-circle distance of the farthest pair, and the town with the oldest layer when one alone holds it. A thin town shows less. The page and the card say it is a picture of places, not proof of ancestry.
- The code is the towns' Wikidata numbers (`a_<4 slots>`), strictly validated; nothing is stored on the server.
- Shared instead of duplicated: card sizes (`lib/share/cardSizes.ts`, now used by `/seen` too) and the city-index fetch (`lib/city/indexClient.ts`, now used by `CitySearch` too).
- Wiring: explore door, site pages and search, `llms.txt`, «تازه‌ها», `corners` funnel for the admin steps page, no comments thread, out of prerender.
- Tests: unit for code, facts, summary and geometry; Playwright `e2e/corners.spec.ts`.
- Not tried on a real phone; screenshots come from the built site with an emulated Pixel 7.

## 2026-12-30 — «نامه می‌رسد» (branch `feature/replay`)

- New feature `/replay`: a dated source served in instalments at the gaps between its own dates. First series: 17 dated sections of Nasir Khusraw's Safarnameh from Ganjoor, scale 7 (a week of the journey per reader day). See `docs/replay.md`.
- Engine is pure (`src/lib/replay/engine.ts`, `journeys.ts`); data per series (`src/data/replay`). A start day lives in the browser and joins the account for a member (`syncReplay`, table `replay_journeys`, migration `c0051_replay`).
- Wiring: explore door, site pages and search, sitemap (one path per series), `llms.txt`, «تازه‌ها», `replay` funnel, no comments thread, shared-instalment pages noindex and out of prerender.
- Tests: unit for engine, journeys and data (dating words are in each text); storage contract; service; Playwright `e2e/replay.spec.ts`.
- Known limit: unopened texts are in the page's JavaScript, so the gating is a reading rule, not a lock. Reminders not built.

## 2026-12-30 — «از خودش بپرس» (branch `feature/ask-elders`)

- New `/ask-elders`: an interview sheet for an elder of the family (fixed bank in six themes plus questions from the site's own entries for the years of their life, each with a «چرا می‌پرسیم» line and its source) and a printable book. See `docs/elders.md`.
- Everything stays in the browser (localStorage, one saved file, wipe button); only anonymous steps are logged. No server code, no new dependencies.
- Wiring: explore door, site pages and search, `llms.txt`, «تازه‌ها», `ask-elders` funnel, no comments thread.
- Tests: unit for the bank, ranking, cleaning, file round-trip and the book; Playwright `e2e/ask-elders.spec.ts`.
- Known limit: events have no coordinates, so place ranking is a name match in the title only.

## 2026-12-31 — «خط‌خوان» (branch `feature/khat-khan`)

- New `/khat-khan`: a real manuscript line a day from one public-domain Hafez leaf (Columbia, MS Or 404), 15 lines, each checked word by word; the answer is read from the site's own Divan. See `docs/khat-khan.md` for what was left out and why.
- Tolerant check (letters, marks, ZWNJ), word-by-word reveal, modern text toggle, archive of earlier days.
- Wiring: explore door, site pages and search, `llms.txt`, «تازه‌ها», `khat-khan` funnel, no comments thread.
- Tests: unit for the check, the day and the archive; data test that every line has a verse in the corpus and an image under 40 KB; Playwright `e2e/khat-khan.spec.ts`.


## 2026-12-31 — «راستش را بگو» (branch `feature/rasti`)

- New `/rasti` and `/rasti/<id>`: twelve famous sentences with one of four verdicts, the earliest source located, the evidence, the sources and what was searched; a pasted sentence is matched to the nearest entry, and with no near one the page says it has not checked it and gives no verdict.
- Checked against the site's library by a unit test and against the full Ganjoor Shahnameh by a one-off scan; Arrian (Chinnock) and Kent's Old Persian were read for the ancient entries. See `docs/rasti.md` for what was left out and the entries for a second look.
- Correction card in four sizes, drawn on request for curated ids only.
- Wiring: explore door, site pages and search, `llms.txt`, «تازه‌ها», `rasti` funnel, sitemap paths, no comments thread.
- Tests: unit for matching, entries and the card; Playwright `e2e/rasti.spec.ts`.

## 2026-12-31 — «دفتر حق» (branch `feature/rights-ledger`)

- New `/rights-ledger`: 32 rows read from the liberty, law, ownership, taxes and concessions doors (date, sentence, citations, link are the entry's own), the site's reading (direction, themes, one-line reason) kept in a separate box, filters by theme and direction, century jumps and a running balance per century in SVG.
- No new historical claim; what was left out and the tags for a second look are in `docs/rights-ledger.md`.
- Wiring: explore door, site pages and search, `llms.txt`, «تازه‌ها», `rights-ledger` funnel, no comments thread.
- Tests: unit for rows, century grouping, filters and balance; Playwright `e2e/rights-ledger.spec.ts`.

## 2026-12-31 — «قباله‌خانه» (branch `feature/qabaleh`)

- New `/qabaleh` and `/qabaleh/<slug>`: seven case files from Cowley's 1923 edition of the Elephantine papyri (a building right, a land dispute closed by oath, a gift of a house, a loan, a house for goods, a settlement, a marriage contract). Each item of the document layer names its lines; the editor's notes and our reading are separate boxes.
- Says plainly that the papyri are from Egypt under the Achaemenids, and what could not be shipped (sale proper, lease, will, later eras); see `docs/qabaleh.md`.
- Wiring: explore door, site pages and search, `llms.txt`, «تازه‌ها», `qabaleh` funnel, sitemap paths, no comments thread.
- Tests: data test for structure, layers, citations and kinds covered; Playwright `e2e/qabaleh.spec.ts`.
