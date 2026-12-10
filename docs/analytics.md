# Analytics (GA4 and Microsoft Clarity)

GA4 is on in production builds. The measurement ID comes from `VITE_GA_ID` (default `G-8VDDV8ZLFD` in `src/lib/analytics.ts`; a measurement ID is public by nature, it ships in every page). An empty `VITE_GA_ID` turns analytics off.

- `public/ga-init.js` loads gtag.js only after the page is idle, with Consent Mode v2: everything is denied until the reader accepts the banner. Ad signals are never granted.
- Browsers that send **Do Not Track** or **Global Privacy Control** get no analytics at all.
- Microsoft Clarity is on in production builds, with the same consent banner. The project ID comes from `VITE_CLARITY_ID` (default `zn09shucfm` in `src/lib/clarity.ts`; it is public by nature). An empty `VITE_CLARITY_ID` turns Clarity off. `public/clarity-init.js` installs a queue stub and fetches `https://www.clarity.ms/tag/<id>` only after the reader accepts, and only once the page is idle (or immediately if they accept later). It talks to Clarity through consentv2: `analytics_Storage` follows the banner, `ad_Storage` is never granted. Withdrawing consent also calls `clarity('consent', false)` to erase Clarity cookies. For EEA/UK/CH visitors, enable Consent Mode in the Clarity project settings as well.

- Engagement events go through `src/lib/engagement.ts` (`track()`, `trackSearch()`, `installEngagement()`). It does nothing when gtag is absent (dev, tests, SSR), under DNT/GPC, or when the reader declined the banner. Pages never call gtag directly.

## Events

| Event | When | Parameters |
| --- | --- | --- |
| `meaning_open` / `meaning_hide` | the reader turns the bayt meanings on or off on a ghazal, Bustan/Golestan story, Nowruznameh section or Mantiq section | `book`, `section`, `bayt` (`all`: the toggle covers every bayt) |
| `commentary_open` | «شرح این سایت» comes into view on a Hafez ghazal, its badge is clicked (`via=badge`), or a per-bayt commentary (`<details data-ev>`, Mantiq and Shahnameh) is opened | `book`, `section`, `bayt`, `page`, `via` |
| `story_complete` | the end marker after the last bayt of a ghazal, story or section scrolls into view; on `/civilizations` the end of the landing page (`section=landing`) or of a civilization page (`section=<slug>`), with `book=civilizations` | `book`, `section`, `page` |
| `scroll_depth` | 25 / 50 / 75 / 100 % of a page (once each per page) | `percent`, `page` |
| `internal_nav` | a click on a link to another page of the site | `from`, `to` |
| `outbound_click` | a click on a link to another site (Ganjoor, Wikipedia, Iranica, YouTube videos and photo credits on `/civilizations`…) | `link_domain`, `link_url`, `from` |
| `copy_text` | the reader copies text (e.g. a bayt) | `chars`, `book`, `section`, `bayt`, `page` |
| `share` | a copy-link / copy-citation / copy-text / image-card button | `method` (`copy_link`, `copy_citation`, `copy_text`, `image_card`), `content_type` (`page`, `bayt`, `line`, `bayt_of_day`, `fal_of_day`, `game_result`, `quote_card`); for `quote_card`, `item_id` is the king's slug |
| `search` | a search box, after the reader pauses typing (1.2 s, 2+ characters) | `search_term` (first 100 characters), `where` (`site`, `hafez-ghazals`, `timeline`, `shahnameh`) |
| `daily_view` | the daily corner («امروز با تاریخ ایران», now on `/explore`) scrolls into view, once per page | `feature` (`home`) |
| `daily_click` | a click inside the daily features: an on-this-day entry, opening a bayt's meaning, reading the bayt or fal of the day | `feature` (`today`, `bayt`, `fal`, `game`, `continue` (a «ادامه بده» card), `journey`, `start`), `to` (the link, or `meaning`) |
| `game_start` | the first guess of a «چیستان تاریخ» puzzle | `game` (`chistan`), `puzzle` (number) |
| `game_finish` | a «چیستان تاریخ» puzzle ends (won or out of guesses) | `game`, `puzzle`, `won` (1/0), `guesses` |
| `follow_click` | a button in «با ما بمانید» (homepage, /start) | `channel` (`telegram`, `chistan`, `journeys`), `where` (`home`, `start`) |
| `memorial_candle` | «شمعی روشن کن» in a name's dialog on the Dey 1404 memorial (no name or id is sent) | `added` (1 if this lit a new candle, 0 if this browser already lit one today) |
| `miniapp_open` | the Telegram Mini App (`/tg`) opens, once per launch | `in_telegram` (true/false), `tg_platform` (Telegram's `platform`, or `web` outside Telegram), `entry` (the deep-link target: `home`, `chistan`, `festival`, `kings`…) |
| `memorial_suggest` | a narrative or source suggestion is saved for review on the Dey 1404 memorial | `kind` (`narrative`, `source`) |

### The caravan and retention events (typed)

These go through `trackEvent()` in `src/lib/metrics.ts`: the names and parameters are a TypeScript type, so a call site cannot misspell one, and `src/lib/metrics.test.ts` fails if an event is missing here or never sent. They use the same `track()` (same consent, DNT and GPC rules; nothing without gtag); in development each is also printed to the console. No parameter holds a name, an email or anything the reader typed. Together they answer: how many start a path, finish the first stop, come back the next day (D1), after a week (D7) or a month (D30), and keep a fire going.

| Event | When | Parameters |
| --- | --- | --- |
| `journey_start` | a path is chosen on the home page («سفرت را از کجا آغاز کنیم؟») | `path` (`kings`, `shahnameh`, `roots`) |
| `first_stop_answer` | the first stop's question is answered (this also finishes the first stop and lights the fire) | `path`, `correct` (true/false) |
| `stamp_earned` | any new passport stamp, wherever it was earned (page reads, the quiz, the first stop) | `stamp` (the stamp id, e.g. `dynasty:sasanian`, `caravan`), `where` (the page path) |
| `badge_earned` | a passport badge completed by a new stamp | `badge` (the badge id) |
| `visit_return` | a returning traveller opens the home page on a new local day | `days_since` (1 = came yesterday; 7 and 30 give D7 and D30), `streak` (days in a row, the fire) |
| `continue_click` | «از همان‌جا ادامه بده» on the returning home page | `to` (the page path), `path` (the caravan path, when there is one) |
| `chistan_answer` | the home page's three-choice riddle is answered | `correct`, `where` (`home`) |
| `chistan_solved` | the full riddle game is won | `guesses`, `where` (`game`) |
| `home_section_click` | a link in a home card is followed | `section` (`first-stop`, `chistan`, `fresh`, `leaf`), `to` |
| `follow_add` | «دنبال کردن» turned on for a ruler, dynasty, event, place or province | `kind` (`king`, `dynasty`, `event`, `place`, `province`) |
| `reminder_subscribe` | a reminder is requested: by email (after the form is accepted; it still needs the confirmation link) or turned on in Telegram | `channel` (`email`, `telegram`), `kind` (`daily`, `birthday`) |

Sharing is the existing `share` event above (it is the `share_click` of the plan). For D1/D7/D30 in GA4: Explore → Free form, event `visit_return`, breakdown by `days_since`; or a cohort exploration on `journey_start`.

Register for these, as above (scope: Event): `path` (Caravan path), `correct` (Correct), `stamp` (Stamp), `badge` (Badge), `section` (already listed), `kind` (already listed), `channel` (already listed); and custom metrics `days_since` and `streak`.

Every hit from the Mini App carries the content group **`telegram_miniapp`** (`public/ga-init.js` sets it before the first `page_view` on `/tg…`; `setContentGroup()` keeps it for the rest of the session, including site pages opened inside Telegram). In GA4: Reports → Engagement → Pages and screens → dimension *Content group*. No property setting changes. See `docs/telegram-miniapp.md`.

`page_view` is sent by gtag itself on the first load and by `trackPageView()` on client-side navigation, only when the path or the query changes (a move to `#section` on the same page is not a new page; `isPageChange()` in `src/lib/analytics.ts`).

## Register in GA4 (Admin → Custom definitions → Create custom dimension, scope: Event)

| Dimension name | Event parameter |
| --- | --- |
| Book | `book` |
| Section | `section` |
| Bayt | `bayt` |
| Page path (event) | `page` |
| Nav from | `from` |
| Nav to | `to` |
| Link domain | `link_domain` |
| Search where | `where` |
| Share method | `method` |
| Content type | `content_type` |
| Via | `via` |
| Daily feature | `feature` |
| Game | `game` |
| Puzzle | `puzzle` |
| Follow channel | `channel` |
| Candle added | `added` |
| Suggestion kind | `kind` |
| Where | `where` |

And one custom metric (scope: Event, unit: Standard): `percent` (Scroll percent), and optionally `chars`.

`search_term` and `link_url` are already standard GA4 parameters; no need to register them.

Then, in Admin → Events, mark `story_complete` and `commentary_open` as **key events** to see which pages lead readers to the end of a poem.
