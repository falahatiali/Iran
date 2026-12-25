# «مسیر خواننده», the rank, and the social layer

Three things built together, on top of accounts ([accounts.md](accounts.md)) and «انجمن» ([agora.md](agora.md)):

1. **The journey log**: the site's own, first-party record of which page was opened, for how long, where a visit began, where it went next and where it ended.
2. **«امتیاز و پایه»**: one number for everything a reader did, and the rank it gives.
3. **A fuller social layer**: private profiles with follow requests, lists of followers, finding readers, likes and favourites that can be shown or hidden.

## What a reader sees

| Where | What |
| --- | --- |
| `/me` (نمای کلی) | The rank ring, points, what is left to the next rank, days in a row, a next step drawn from other readers' roads. |
| `/me?tab=journey` («سفر من») | Where each point came from, a 17-week calendar of days, «دلبستگی‌ها» (pages returned to on different days), most-seen pages, the road step by step (40 per page, loads on scroll), «پاک کردن مسیر من». |
| `/me?tab=social` («شبکهٔ من») | Feed, following, followers (with «برداشتن»), follow requests (accept or decline), finding readers by name. |
| `/me?tab=settings` («حریم نمایه») | Five switches, saved at once: private profile, show reading, show favourites, show likes, keep my path. |
| `/u/<username>` | Tabs: overview (rank, badges, devotions, favourites, reading), posts, answers, likes, comments, followers, following. Lists page by cursor. |

### Does reading one page many times lead anywhere?

Yes. A page opened on **3 different days** appears under «دلبستگی‌ها» with a bar; on **5 different days** the reader earns the badge «دلداده» and the page is shown on the profile (if «نمایش خوانده‌ها» is on). Days are counted, not page loads, so refreshing ten times in one sitting earns nothing.

### Points (`src/lib/standing.ts`)

Points are **computed, never stored**: the server counts the deeds from what the account already holds, so the number can always be traced back and never drifts.

| Deed | Points |
| --- | --- |
| page read to the end | 10 |
| page begun, not finished | 2 |
| passport stamp | 15 |
| dynasty medal: bronze / silver / gold | 20 / 40 / 80 |
| published comment | 5 |
| post or answer in «انجمن» | 3 |
| like received on a post | 1 |
| accepted correction | 50 |
| day with a visit | 2 |

Ranks: رهگذر 0, مسافر 50, کاروانی 150, راه‌بلد 400, راوی 900, دبیر 1800, مورخ 3500, فرزانه 7000.

## The log: what is kept and what is not

Table `page_views`, one row per page opened in one visit: `visit_id`, `seq`, `user_id` (only when signed in), `path`, `prev_path`, `next_path`, `ref_host` (first page only), `device` (`mobile`/`tablet`/`desktop`), `started_at`, `day` (Tehran), `ms`, `scroll`. Page names shown by the browser are kept in `page_titles`.

- The page rows carry no address and no cookie; the address and machine of the visit as a whole are kept once, in `visit_facts` (see «مخاطبان» below). A visit is a random id the browser makes and keeps in `sessionStorage`; it ends after 30 minutes of quiet or when the tab closes, and is dropped on sign-out.
- **The path only**: never the query string or the hash. `/admin/**`, `/account/**` and `/me` are never logged.
- **Time is attentive time**: counted only while the tab is visible and the reader moved, scrolled or typed in the last 60 seconds; at most 30 minutes per page.
- **Who is not logged at all**: a browser sending Do Not Track or Global Privacy Control (checked in the browser and again from the request headers), a visitor who answered «نه» on the analytics banner, and a signed-in reader who turned «ثبت مسیر من» off.
- A signed-in reader can wipe their path; it also goes with the account (cascade). Pages opened in the same visit before signing in join the account.
- Rows older than 400 days are deleted by housekeeping. A per-address flood guard (1200 page opens an hour) lives in memory only.
- One small POST per page view (`logView`, which also closes the page before it), and one `keepalive` POST when the tab is hidden or closed (`logLeave`).

Who can read it: the reader (their own path) and the admin. Nobody else, and nothing from it is shown on a public profile except «دلبستگی‌ها», which follows the «نمایش خوانده‌ها» switch.

## «مخاطبان»: the facts of each visit (added 2026-12-17, at the owner's request)

Table `visit_facts` (migration `c0018_audience`, additive), one row per visit, written with its first page and never rewritten:

- `ip`: the visitor's address, **kept whole** (the owner asked to see it). Behind Cloudflare it is `CF-Connecting-IP`.
- `country`, `region`, `city`, `ip_zone`: what Cloudflare says about that address (`CF-IPCountry`, and `CF-IPCity`, `CF-Region`, `CF-Timezone` once the Managed Transform «Add visitor location headers» is switched on in the Cloudflare dashboard). No GeoIP database is shipped with the site. For a visitor behind a VPN this is the VPN server's place.
- `os`, `os_version`, `browser`, `browser_version`: read from the User-Agent with `src/lib/userAgent.ts`; the line itself is not kept. Crawlers leave no facts.
- `zone`, `lang`, `screen`: the device's own clock zone, language and screen size, as the browser says them.
- `net`: a **guess**, labelled as one on every screen (`guessNet` in `src/lib/audience.ts`): `iran` (address in Iran), `iran_vpn` (address abroad, device clock on Tehran time), `vpn` (the clock disagrees with the address's zone, or Tor), `abroad`, `unknown` (no country header). It cannot see a VPN whose user also changed the device clock, and a traveller looks like a VPN.
- `source`, `medium`, `campaign`: `utm_source`, `utm_medium`, `utm_campaign` of the first address, or the referring host.

The same opt-outs as the page log apply; «پاک کردن مسیر من» and deleting the account remove these rows too; they are pruned after 400 days.

### Steps inside a feature

Table `feature_events`. A feature calls `logStep(feature, step, props?)` from `src/lib/featureSteps.ts` (fire and forget). Each feature's road (its steps in order, first to goal, with Persian names) is in `src/lib/funnels.ts`; the report lays the counts on that road and shows, per step, the share that came through from the step before, the share from the first step, and the drop. Steps off the road are listed under it. The core funnels are `account` (`open`, `submit`, `signed-in`) and `comment` (`submit`, `posted`). The step joins the tab's visit, so the admin sees it beside that visit's pages, place and machine. Feature ids are lower-case with dashes; props are ids, counts and scores only (at most 160 characters), never typed text.

## What the admin sees

| Route | What |
| --- | --- |
| `/admin` | Period switch (1, 7, 30, 90, 365 days). Six numbers with the change from the period before; a day-by-day chart with a table view; most-viewed pages; busiest paths between pages; pages that lose readers (highest exit rate); entry pages; busy hours (Tehran); devices and referring sites; new accounts; most active readers; latest visits; the moderation queue. |
| `/admin/pages` | Every page: views, visits, signed-in readers, average stay, how far down readers get, entries, exits, exit rate. Search by address, five sort orders, 30 per page. |
| `/admin/pages?path=…` | One page: its numbers, day by day, where readers came from and where they went next. |
| `/admin/visits` | Visits, newest first (all, members, guests), loading on scroll. `?id=` shows one visit step by step. |
| `/admin/audience` | Where visitors are and on what machines: connection (Iran, likely Iran behind a VPN, likely VPN, abroad), cities, countries, device, system, browser, source, campaign, language. Pressing any row narrows the whole page to it (filters live in the address, so a view can be bookmarked); the matching visits are listed below with address, place and machine. |
| `/admin/features` | Each feature's road as a funnel (visits per step, share of the step before and of the first step, drop, one conversion number) and the latest steps with who, where, machine and address. |
| `/admin/reader?id=…` | One reader's file: rank and where the points came from, totals, calendar, **seen and not seen** (dynasties, rulers with a full dossier, landmark pages), most-seen pages, reading progress, visits, the whole road step by step. Reached from a name in `/admin/users`. |

A page counts as the **end of a visit** only once the visit has been quiet for 30 minutes, so a reader still on the site is not counted as having left.

These numbers will be lower than Google Analytics: the log leaves out everyone who opted out.

## Social rules

- **Private profile** (`profile_public = 0`): visitors see the name, the counts of followers and following, and a «درخواست دنبال کردن» button. The request waits in `follow_requests` until the owner accepts or declines; the asker can take it back. Followers the owner accepted see inside. Making the profile public again lets in everyone who was waiting.
- A reader's posts in «انجمن» are public whatever the profile says (the forum is a public place); the profile's own shelves are what the switch closes.
- `show_favorites` (default on) and `show_likes` (default **off**) are separate switches. Likes are shown only when the owner turned them on and the viewer may see the profile.
- Followers and following lists page by cursor (`created_at`, id), 24 per page; posts page by id, 20 per page; liked posts by offset. No list loads everything.
- «یافتن خوانندگان» lists public profiles only, most followed first, and never the viewer.

## Code

| Piece | Where |
| --- | --- |
| Log rules, the reader's summary, admin reports | `src/server/journey/service.ts` |
| HTTP edge (all POST; DNT/GPC check) | `src/server/journeyApi.ts` |
| Browser tracker and its rules | `src/components/journey/JourneyTracker.tsx`, `src/lib/journeyClient.ts` |
| Storage (both adapters) | `src/server/comments/storage/{sqlite,memory}/journey.ts`, migration `c0017_journey_social` |
| Points and ranks | `src/lib/standing.ts`, `src/server/accounts/standing.ts` |
| Follow requests, lists, discover | `src/server/accounts/social.ts`, `src/server/socialApi.ts` |
| Panel, profile | `src/components/account/{PanelJourney,PanelNetwork,People,Profile,bits}.tsx`, `journey.css` |
| Admin | `src/components/admin/AdminJourney.tsx`, `adminJourney.css`, `src/routes/admin/{index,pages,visits,reader}.tsx` |

## Tests

| Layer | File |
| --- | --- |
| Log, opt-outs, reports, the reader's road (both adapters) | `src/server/journey/service.test.ts` |
| Points | `src/lib/standing.test.ts` |
| Private profiles, requests, lists, discover, likes | `src/server/accounts/social.test.ts`, `security.test.ts` |
| Through the UI (phone and desktop) | `e2e/journey-log.spec.ts` |

## Open for the owner

- The privacy paragraph in `/about` does not mention this first-party log, and since `c0018` the log keeps the visitor's IP address, approximate city and device. The text was left untouched on purpose and must be updated before this reaches production.
- Cities need the Cloudflare switch named above; until then only the country is recorded.
- Chart colours are darker steps of the site's gold and turquoise (`#b88f3c`, `#1fa095`), chosen so the two lines stay apart for colour-blind readers.
