# Readers' data, the logs and the reports: audit and architecture

Written 2026-12-25 from a line-by-line read of the code on `main` (`23bd4c3d`). It answers four questions: what the
site keeps about a reader today, what is wrong or thin in it, how large it can grow, and what the storage should look
like before and after the move to PostgreSQL. Production data was not read for this; every number about size is a
calculation from the schema and is marked as one.

Related: [journey.md](journey.md) (the page log and the reports), [analytics.md](analytics.md) (GA4 and Clarity),
[accounts.md](accounts.md), [OPERATIONS.md](OPERATIONS.md), [database.md](database.md) (the driver switch and the move to PostgreSQL).

## 1. What is kept today

### Three databases

| File | What | Lifetime |
| --- | --- | --- |
| `iran.db` | The historical content (dynasties, rulers, events, sources). Rebuilt from the repository on every build and boot. | Disposable. Holds nothing of a reader. |
| `comments.db` | Everything of readers: 51 tables (accounts, sessions, comments, forum, games, the page log, the audience facts, campaigns). 24 migrations, `c0001` to `c0035`, kept in code. | The data that must never be lost. Backed up daily, 14 copies. |
| `engage.db` | The Dey 1404 memorial: candles and suggestions. | Kept; backed up with `comments.db`. |

### A signed-in reader (member)

| Data | Table | Kept for |
| --- | --- | --- |
| Email, name, username, bio, avatar, password as `scrypt$N$r$p$salt$hash`, five privacy switches | `users` | Until the account is deleted |
| Sign-in sessions: a SHA-256 of the cookie (never the cookie), device id, user agent, keyed hash of the address | `sessions` | 400 days, sliding |
| Linked Telegram, Google and GitHub identities | `social_accounts` | With the account |
| Reading progress, favourites, follows, likes, stamps, medals, game days, caravan, forum posts, comments, corrections | about 25 tables keyed by `user_id` | With the account (cascade) |
| Every page opened: path, the page before and after, attentive time, furthest scroll | `page_views` | 400 days, or until «پاک کردن مسیر من» |
| Each visit's address (whole), country, city, system, browser, clock zone, language, screen, campaign | `visit_facts` | 400 days |
| Steps inside a feature | `feature_events` | 400 days |

A member's page rows carry the account, so the reader sees their own road, earns points from it, and gets «قدم بعدی»
from where other readers went next. Turning «ثبت مسیر من» off stops all three logs for that account.

### A guest

| Data | Where | Kept for |
| --- | --- | --- |
| Reading position per book, the reading list, notebook, pocket, caravan, quiz, city, consent choice (about 20 keys) | The browser's `localStorage` only | Until the browser clears it |
| The current visit's id | `sessionStorage` (`ih.visit`) | Until the tab closes or 30 quiet minutes |
| The same page, facts and step rows as a member, with `user_id` empty | `page_views`, `visit_facts`, `feature_events` | 400 days |
| A device cookie (`ih_dev`, httpOnly, random) | The browser; the server keeps it only beside a session | 400 days |
| A random player key for games, duels and the Friday cup | `localStorage`; a keyed hash on the server | With the play |

A guest is shown as «مهمان» in the panel. Because the visit id lives in `sessionStorage`, a guest who returns
tomorrow is a new visit and cannot be told apart from a new person: «بازدید» is exact for guests, «نفر» is not.
Pages opened in a visit before signing in join the account at sign-in.

### Who is never logged

A browser that sends Do Not Track or Global Privacy Control (checked in the browser and again on the server), a
visitor who answered «نه» on the banner, a member who turned the log off, crawlers (no facts row), and the paths
`/admin/**`, `/account/**`, `/me`. Query strings and hashes are never kept.

## 2. Findings

| # | Finding | Weight | State |
| --- | --- | --- | --- |
| 1 | «قدم‌ها» had no defined road. Steps were ordered by the first time each was seen inside the chosen period, so the order changed with the period, and every share was measured against whichever step came first. A step could show more than 100%. | High (the report could mislead) | **Fixed here**: `src/lib/funnels.ts` |
| 2 | Only the shareable features and two games reported steps. Signing in and writing a comment, the two actions that turn a visitor into a member, reported nothing. | High | **Fixed here**: features `account` and `comment` |
| 3 | The game play log ignored the opt-outs the page log honours: it kept city, device and account for a browser sending Do Not Track, and for a member who had turned the log off. | Medium (privacy) | **Fixed here**: `playPrivacy` in `src/server/games/runtime.ts` |
| 4 | Feature names for the panel lived in the admin page; two features (`moshaereh`, `morris`) had none. | Low | **Fixed here**: one catalog |
| 5 | Six log-like tables are never pruned: `birthday_lookups` (39 columns per lookup, including the full user-agent line), `city_requests`, `game_plays`, `ganj_attempts`, `campaign_deliveries`, `admin_audit`. Only the last one is a record that should live forever. | Medium (size) | Planned: section 4 |
| 6 | `page_views` writes each path three times as text (`path`, `prev_path`, `next_path`) and the same paths again in three indexes. Paths are about half of the row. | Medium (size) | Planned: page dimension, section 4 |
| 7 | Every report is computed from raw rows when the page opens. `/admin` runs 19 queries, several with `COUNT(DISTINCT …)` over the whole period. Correct, and fast at today's size; at a hundred times the traffic the 365-day view will take seconds. | Medium (speed, later) | Planned: daily rollups, section 4 |
| 8 | Guests cannot be recognised across visits, so there is no «returning visitor» number and no reading path to suggest from. | Product gap | Design in section 5; needs the owner's decision |
| 9 | Three database wrappers do the same job: `SqlDriver` (content), `Store` (readers), and the memorial's own client. Five modules open the readers' file themselves instead of taking it from one place. | Medium (blocks the move) | The PostgreSQL branch: one port, section 6 |
| 10 | The flood guard and the game rate limit count in the process's memory, so during a blue/green switch each container counts on its own. | Low | Accepted; noted |
| 11 | `sessions.user_agent` and `birthday_lookups.user_agent` keep the raw line, while `visit_facts` deliberately keeps only the parsed family and version. | Low | `birthday_lookups` no longer writes it (nothing read it); the session's line stays, since the account's list of sessions reads it back |

Nothing in this list loses or corrupts data. Findings 1 to 4 are closed by this branch; the rest are scheduled below.

## 3. How large can it grow

Calculated from the schema (SQLite stores text as UTF-8 and small integers in 1 to 6 bytes; each index repeats its
columns):

| Row | Data | Indexes | Total |
| --- | --- | --- | --- |
| `page_views` (three paths of about 30 bytes) | about 150 B | about 110 B | about 260 B |
| `visit_facts` | about 230 B | about 110 B | about 340 B |
| `feature_events` | about 90 B | about 70 B | about 160 B |

A visit of four pages and two steps costs about 1.7 KB. With the present 400-day window:

| Visits a day | Added a day | Ceiling at 400 days |
| --- | --- | --- |
| 1,000 | 1.7 MB | 0.7 GB |
| 10,000 | 17 MB | 7 GB |
| 100,000 | 170 MB | 68 GB |

So the log cannot reach hundreds of gigabytes without about half a million visits a day, but it does grow in a
straight line with traffic, and the unpruned tables of finding 5 grow without any ceiling. The plan below cuts the
raw log to about a quarter and puts a ceiling on every log table. The panel already shows the real weight
(`/admin`, «وزن لاگ»): that number, not this table, is the one to watch.

## 4. Target architecture for the logs

### Three tiers

1. **Raw events** (`page_views`, `visit_facts`, `feature_events`, `game_plays`): every row, for a short window. Used
   for the visit-by-visit screens, one reader's road and debugging.
   - guests: **90 days**;
   - members: **400 days**, because their road, their calendar and the points for «روز با بازدید» are read from it.
2. **Daily rollups**: one small row per day and key, written by housekeeping for each finished Tehran day and kept
   for good. Every chart and table of `/admin`, `/admin/pages`, `/admin/audience` and `/admin/features` older than the
   raw window reads these.
   - `page_daily (day, page_id, views, visits, members, ms, scroll_sum, entries, exits)`
   - `page_flow_daily (day, from_page_id, to_page_id, n)`: also the input of «قدم بعدی»
   - `audience_daily (day, dimension, value, visits, members)`: one dimension per row (`country`, `city`, `device`, …)
   - `feature_daily (day, feature, step, events, visits, members)`
   A year of rollups for 2,000 pages is about 40 MB whatever the traffic.
3. **Records**: accounts, comments, posts, results, `admin_audit`. Never pruned by time.

Each table states which tier it is in; housekeeping prunes by that, with the windows read from the environment
(`LOG_KEEP_GUEST_DAYS`, `LOG_KEEP_MEMBER_DAYS`) so the owner can tighten them without a release.

### What is built (2026-12-25)

- **Two windows.** `housekeeping` forgets a guest's raw rows after 90 days and a signed-in reader's after 400
  (`LOG_KEEP_GUEST_DAYS`, `LOG_KEEP_MEMBER_DAYS`; 7 to 3650, a guest never longer than a member). It covers
  `page_views`, `visit_facts` and `feature_events`. Each cut falls on the start of a Tehran day, so a day leaves whole.
- **Summed before forgotten, in one transaction.** The rows that go are first added to `page_daily (day, path, member,
  views, visits, ms, timed, scroll, entries, exits, bounces)` and `feature_daily (day, feature, step, member, events,
  visits, first_at, last_at)`. These two tables hold only rows that are no longer raw, so a report adds «raw rows of the
  range» and «daily sums of the range» and never counts a row twice. Nothing is written to them until a row is 90 days
  old; nothing needs a backfill.
- **Reports that read both:** the totals and the day chart of `/admin`, the page list, a page's own numbers and day
  chart, the count of pages, and the steps of `/admin/features`. A test on all three engines reads every one of them
  before and after pruning and expects the same answer.
- **What the sums cannot give back** for guests older than 90 days: the visit-by-visit screens, the flows between
  pages, the hour, device and referrer charts, and all of `/admin/audience` (country, city, device, source). A distinct
  count of readers is also not summable, so it stays right only while members' raw rows are kept (400 days, longer than
  the longest report). The admin page says so.

Not built, and why:

- **Monthly partitions and batched writes.** They pay off above roughly a hundred thousand visits a day. The whole log
  was 3,500 page rows at the move; turning a live table into a partitioned one is a migration of its own and is better
  done on measured load than on a guess.
- **The page dimension** (below): the same reason.
- **Windows for `birthday_lookups`, `city_requests`, `game_plays`, `ganj_attempts`, `campaign_deliveries`:** their
  public numbers are all-time counts read from the raw rows, so each needs its own sum first. They grow with readers'
  actions, not with page views, and held tens of rows each at the move.

### A page dimension

`pages (id, path UNIQUE, title, first_seen_at, updated_at)` replaces `page_titles`; `page_views` keeps `page_id`,
`prev_page_id`, `next_page_id` as integers. The site has a few thousand paths, so this roughly halves the row and
shrinks the path index to a pair of integers. The same is done for `ref_host` and the audience's repeated strings
only if the measured weight asks for it (they are short).

### The unpruned tables

| Table | Decision |
| --- | --- |
| `birthday_lookups` | Keep 400 days raw; drop `user_agent`; a `birthday_daily (day, jalali_month, jalali_day, lookups)` rollup keeps the public «چند نفر» numbers |
| `city_requests` | 400 days raw; `city_daily (day, city_slug, views)` |
| `game_plays` | 400 days raw for guests; members' plays stay (their history); public counts from a rollup |
| `ganj_attempts` | 180 days (fair-play review only) |
| `campaign_deliveries` | 400 days (the cooldown reads at most the last 90) |
| `admin_audit` | A record: kept |

### «قدم‌ها»

Done in this branch:

- every feature has a **road** in `src/lib/funnels.ts`: the ordered steps from the first to the goal, with Persian
  names. The report lays the raw counts on it, shows every step of the road (also one nobody reached), the share
  that came through **from the step before**, the share **from the first step**, the drop, and one conversion number
  for the feature. Side steps (errors, side doors) are listed under the road without a share;
- a feature without a road still shows its steps, in the order first seen;
- two core funnels: `account` (`open`, `submit`, `signed-in`, and `verify-sent` beside it) and `comment` (`submit`,
  `posted`, and `need-sign-in`, `failed` beside it).

Still open, in order of value:

1. **Strict funnels.** Shares are today «visits that reached step B» over «visits that reached step A». A visit that
   reached B without A (a deep link) is counted. A strict funnel counts only visits that took the steps in order;
   it is one grouped query per feature over `feature_events (visit_id, at)` and belongs with the rollup.
2. **Time between steps** (median seconds from one step of the road to the next), from the same pass.
3. **Members' funnels across visits** (registered today, verified tomorrow): group by `user_id` where there is one.
4. A typed `step()` for the core features, as the shareable ones already have, so a misspelled step fails the build.

## 5. The reading path and «what to read next»

What exists: `/me` shows up to four next steps, taken from where readers who stood on the member's last three pages
went next (`neighbors` over 90 days of `page_views`), minus the pages the member has seen.

The professional version has three sources, mixed by a score, and never needs more than the tables above:

| Source | What it says | Where it comes from |
| --- | --- | --- |
| Co-reading | «readers of this page went on to that one» | `page_flow_daily`, summed over 90 days |
| The content's own order | the next ruler of the dynasty, the dynasty after, the sources of the page | Already in `src/data` (no table) |
| The reader's own shape | which eras and kinds they finish, which they leave early | `reading_progress` and the member's `page_views` (ms, scroll) |

`score = co-reading share × 0.5 + content adjacency × 0.3 + matches the reader's finished kinds × 0.2`, minus pages
seen, with at most two suggestions from one source so the list is not all one dynasty.

**Guests**: the path stays in the browser, as the owner asked. The reader's last pages are already in
`localStorage` (`iiraan.reading.v1`); the browser sends only the last three paths to a cached endpoint that answers
from `page_flow_daily` and the content order. Nothing about the guest is stored on the server for this.

**Tailored suggestions (age and the like)**: they need facts the reader chooses to give. A member may add a birth
year and interests in `/me`; these go in a `user_traits (user_id, trait, value, updated_at)` table, one row per
trait, deleted with the account. Nothing is inferred from the address or the device.

**Returning guests** (finding 8): the device cookie already exists. Keeping a keyed hash of it in `visit_facts`
(`visitor_key`) would give «returning visitors» and a guest's path across visits. It is a real change in what the
site knows about a guest, so it is left as a decision for the owner and is not built.

## 6. Storage rules for the new schema

These hold for every table of the PostgreSQL schema and for every later migration, on any engine.

- **Common columns.** A record has `id` (64-bit identity, the primary key, used for joins), `uuid` (unique, the
  same in any database the row is moved to), `created_at`, and `updated_at` kept by the database itself. Built in
  migration `c0037_common_columns` for the eight record tables; the list is in `docs/database.md`. Logs and link
  tables stay narrow: no `uuid` (36 bytes a line that nothing reads) and no `deleted_at`; they are pruned or removed
  outright. `deleted_at` exists where deleting is soft (comments). Soft deletion of accounts, with a purge after 30
  days so a deletion is still a deletion, is a design choice left to the owner.
- **Link tables** (`follows`, `favorites`, likes, stamps) keep their natural pair as a `UNIQUE` constraint beside the
  surrogate `id`, so the rule «once per pair» is still the database's.
- **Types that exist everywhere.** Time is epoch milliseconds in a 64-bit integer (no engine-specific timestamp
  arithmetic); a Tehran day is `CHAR(10)`; a flag is a small integer 0/1; a document is text holding JSON, parsed
  in code. No arrays, no enum types, no engine-only functions in a query.
- **Normal form.** Third normal form for records. The deliberate exceptions are named in the schema: counters that
  are kept beside their rows for speed (`posts.like_count`), and the rollups, which are derived data.
- **One port.** Code talks to `Store` (`all`, `get`, `run`, `tx`); the dialect differences (upsert, `GREATEST`,
  day arithmetic) live in one small module. Which engine runs is one line of the environment: see
  `docs/database.md`.
- **Every foreign key is indexed**, every query of a report has an index that starts with its filter, and partial
  indexes are used only where both engines support them.

## 7. Order of work

1. This branch: the audit, the roads of «قدم‌ها», the two core funnels, the game log's opt-outs.
2. The PostgreSQL branch: one port, the driver switch, the container, the copy tool with its checks.
3. The move itself, on the server, when the owner says so.
4. On the new schema: the page dimension, the rollups and the tiered windows (section 4).
5. «قدم بعدی» from the three sources (section 5), then strict funnels and time between steps.
