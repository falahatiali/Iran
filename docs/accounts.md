# Accounts • حساب کاربری

Readers can make an account, keep what they read and the figures they love, manage their own comments, and have a public profile. Everything here is additive to the comments system ([COMMENTS.md](COMMENTS.md)): same database file, same sessions, same security rules.

The journey log, points and ranks, follow requests and the profile's tabs are described in [journey.md](journey.md).

## Pages

| Path | What it is |
| --- | --- |
| `/account/register` | Display name, email, password. One verification link is emailed; the account is active once it is opened. |
| `/account/login` | Password, or an emailed 6-digit code (no password needed). Every sign-in is remembered until the reader signs out. |
| `/account/forgot`, `/account/reset?token=…` | Reset link, valid 30 minutes, single use. |
| `/account/verify?token=…` | Opens the account (link valid 48 hours, single use) and signs the reader in. |
| `/account/confirm-email?token=…` | Confirms a new email address (24 hours). |
| `/me` | «پنل من»: overview, reading history with %, suggestions, favorite figures, my comments (edit/delete), people I follow and their activity, settings (profile, password, email, sessions, delete account). |
| `/u/<username>` | Public profile: initial on a chosen palette, bio, stats, badges, favorite figures, recent reading (if allowed), approved comments, follow button. A private profile shows only the name. |

All of these are `noindex` and carry `<meta name="referrer" content="no-referrer">`, so a token in the URL never leaks to another site. `/account/` and `/me` are disallowed in robots.txt. The token is removed from the address bar as soon as the page reads it.

The header has «ورود» for guests and the reader's avatar with a menu once signed in. Every figure page has a heart («افزودن به محبوب‌ها»). Every page ends with the discussion box.

## Code

| Layer | Where |
| --- | --- |
| Domain types and repository interfaces | `src/server/comments/storage/types.ts` |
| SQL (the only place) | `src/server/comments/storage/sqlite/` — schema migration `c0002_accounts` |
| In-memory adapter for tests | `src/server/comments/storage/memory/` |
| Emailed links (issue, redeem, budget), password rules, identity check | `src/server/accounts/links.ts` |
| Register, verify link, resend | `src/server/accounts/registration.ts` |
| Forgot / reset password | `src/server/accounts/recovery.ts` |
| Settings: email change, sessions, delete account | `src/server/accounts/settings.ts` |
| Reading, favorites, suggestions | `src/server/accounts/library.ts`, `catalog.ts` |
| Profiles, follows, feed, badges | `src/server/accounts/social.ts` |
| A reader's own comments: edit, delete, likes | `src/server/comments/ownComments.ts` |
| Usernames | `src/server/accounts/usernames.ts` |
| Composition (one service, each feature adds its methods) | `src/server/comments/service.ts` |
| Server functions (HTTP edge), one file per feature | `accountsApi.ts` (sign-up), `passwordApi.ts`, `settingsApi.ts`, `libraryApi.ts`, `socialApi.ts`, `commentsApi.ts` (sign-in, comments) in `src/server/`; shared cookies/CSRF in `src/server/http.ts` |
| Emails (Persian, RTL) | `src/server/comments/emailTemplate.ts` |
| UI | `src/components/account/`, `src/routes/account/`, `src/routes/me.tsx`, `src/routes/u/$username.tsx` |

## Reading progress and favorites: the browser API

Progress and hearts work without an account, in `localStorage`, and join the account when the reader signs in. The browser copy lives in the shared progress store (`src/lib/progress/store.ts`, keys `iiraan-progress:*`): reading in its `reading` namespace (written by `ReadingTracker`), favorite figures in its `favorites` namespace. The account reads both through one adapter, `src/lib/progress/shelf.ts`:

```ts
import { readingShelf, favoriteShelf, readingKey } from 'src/lib/progress/shelf'

readingKey('/king/cyrus-ii')                   // { key: 'king/cyrus-ii', kind: 'king' }, or null for non-reading pages
readingShelf.all()                             // [{ key, kind, path, title, percent 0..100, updatedAt, completedAt }]
readingShelf.merge(items)                      // the furthest point wins; «ادامه بده» gains pages read elsewhere
favoriteShelf.has('cyrus-ii'); favoriteShelf.set('cyrus-ii', true)
```

`ReadingTracker` (mounted in the root) records scroll depth for every content page after the reader has stayed 5 seconds. `installAccountSync` (`src/components/account/sync.ts`):

- **on sign-in**: sends everything local (`syncReading`, `syncFavorites`), and takes back the merged list. The server keeps the higher percent per page, and the newest title.
- **while signed in**: changed entries are pushed in one batch 4 seconds later, and on `pagehide`.
- **on sign-out**: the local copies are cleared, so a shared computer does not show the last reader's shelf.

Server side: at most 100 entries per call, 1000 kept per reader; keys must match `^[a-z0-9][a-z0-9/_-]{0,159}$`; a page at 90% or more counts as read. Favorites must be real figures from `src/data/dynasties`.

## Asking a guest to join («مُهرت را نگه دار»)

Reading never needs an account. What a guest collects (stamps, progress, hearts, game days) lives in the browser and joins the account on sign-in, so the site asks at the moment something was earned, and only then:

| Moment | Where it is raised |
| --- | --- |
| a new passport stamp | `src/components/passport/announce.ts` |
| the day's riddle solved | `src/components/chistan/ChistanPage.tsx` |
| three quiz days in a row | `src/components/retention/DailyQuiz.tsx` |

Any feature can raise it with `offerJoin(reason, title?)` from `src/components/join/offer.ts`. `JoinPrompt` (drawn beside the passport's notices) shows the card a few seconds later, under the rules in `src/lib/join.ts`: guests only; never on `/account`, `/me`, `/admin`, `/tg`; once per page; not again for a day, and not for a week once closed (`localStorage` key `ih.join.v1`). «ادامه با گوگل» goes to `/account/google?next=<this page>` and is drawn only when Google sign-in is configured; the other button goes to `/account/register?next=<this page>`.

The admin sees it in «قدم‌ها» as the feature `join`: `shown`, `click`, `signed-in` (a sign-in within an hour of the click), with `close` beside the road. Props: `why` (`stamp`, `riddle`, `streak`) and `how` (`google`, `email`).

### Member number and founders

Every account has a member number: its own id, in the order of joining, so it never changes (a deleted account leaves its number unused). `Me.memberNo` and `PublicProfile.memberNo` carry it; a private profile does not show it to someone outside. «کارت عضویت» (`src/components/account/MemberCard.tsx`) is on `/me` and on `/u/<username>`. The first thousand (`FOUNDERS` in `src/lib/join.ts`) carry the seal and the badge «بنیان‌گذار».

## Members-only parts («ویژهٔ اعضا»)

The doors are listed in `src/lib/gates.ts`. A door that is switched on stops a guest with the wall; off, the part is open to everyone. A reading page (ruler, dynasty, event, city, the library's texts) is never a door.

| Door | Where | Default |
| --- | --- | --- |
| `fal-diary` | `/library/hafez`: «دفتر فال» and a guest's second fal of the day | on |
| `notebook` | `/notebook`: the review and the list | off |
| `year-report` | `/year` | off |

- **Wall**: `<MemberGate id="…">children</MemberGate>` or, inside a dialog, `<MemberWall id="…" />` (`src/components/join/MemberGate.tsx`). `useWalled(id)` is true only for a guest whose session is known, so a member never sees the wall flash. The wall is drawn in the browser: the public HTML stays the same for everyone (see Caching below).
- **Switches**: `/admin/gates`, right `content.manage` (`adminGates`, `adminSetGate` in `src/server/membershipApi.ts`; rules in `src/server/membership/service.ts`). Table `member_gates` (`c0041_member_gates`); a door without a row follows its default. The state is cached 15 seconds per process and travels with `getMe`.
- **Adding a door**: one entry in `GATES`, then wrap the part. Nothing else.
- **«دفتر فال»**: `logFal` after a member's draw, `getFalDiary` for the list (table `fal_draws`, removed with the account). A guest's one-a-day count is in `localStorage['ih.fal.guest']` only.

## Security

| Concern | Measure |
| --- | --- |
| Passwords | scrypt (N=2^15, r=8, p=1). 8–200 characters; refused when common, all one character, or equal to the email. A strength meter guides, the server decides. |
| Account enumeration | Register, resend, forgot and change-email answer the same for every address. A taken address gets a "someone tried to register with your email" mail instead; an unknown address gets nothing. |
| Pre-registration (squatting) | The password chosen at sign-up is kept only inside the verification token's payload, not on the account. Until the owner opens the link, nobody can sign in with it, and the owner can always take the address by a code or a reset. |
| Tokens | 32 random bytes, stored only as SHA-256. One live token per purpose, single use (atomic), expiry 48 h / 30 min / 24 h. A token stops working if the account's email changed. |
| Lockout and rate limits (in the DB) | password: 5 fails per email per 15 min, 20 per IP per hour; codes as before; registrations 10/IP/h; link emails 3/email/h and 12/IP/h; edits 30/h; likes 300/h; follows 200/day. |
| Sessions | `__Host-ih_session`, HttpOnly, Secure, SameSite=Lax, Max-Age 400 days, only its SHA-256 stored. Sliding: see "Staying signed in" below. Sessions list with device and last use; revoke one or all others. |
| Re-authentication | Changing the email needs the current password or a sign-in in the last 15 minutes. Changing the password needs the current one. Deleting the account needs the word «حذف». |
| After a reset or password change | A reset ends every session, clears the failed-password counter and mails a notice. A password change ends the other sessions and mails a notice. Changing the email notifies the old address. |
| CSRF | Every mutation checks the double-submit token, Fetch-Metadata and Origin. |
| Privacy | The email is never shown on a profile. A profile can be private; "show my reading" is a separate switch. Usernames are never derived from the email. Deleting an account removes the reader's data (comments — and the replies under them — reading, favorites, follows, likes, sessions, tokens) by cascade, and mails a confirmation. |
| Avatars | No uploads: the initial on one of eight palettes. Nothing to sanitize, nothing to host. |

## Staying signed in

A reader who has signed in is **never** signed out by the site, only by their own action:

| What ends a session | Why |
| --- | --- |
| The reader signs out («خروج») | their choice; only that session ends |
| A password **reset** | every session ends (the reset may be a response to a stolen one), and the browser that finished the reset is signed in anew |
| A password **change** | the *other* sessions end; the one that changed it stays |
| «خروج از بقیه» / revoking one session in the panel, deleting the account, a moderator blocking the account | explicit actions |
| 400 days without a single visit | the most a browser keeps a cookie (Chrome's cap) |

Everything else (closing the browser, a deploy, a restart, weeks away, a different Cloudflare edge) keeps the reader signed in:

- **Cookie**: `__Host-ih_session` (`ih_session` in development), `Max-Age=34560000` (400 days), HttpOnly, Secure, SameSite=Lax, Path=/, no Domain (so it is host-only: use the apex `iiraan.com`; `www` redirects to it). There is no «مرا به خاطر بسپار» choice any more: a cookie without an expiry is dropped by the browser when it closes, which signed out anyone who had unticked it.
- **Server**: `sessions.expires_at` is 400 days after the last use. A used session writes its new expiry at most once an hour and the next answer to our own script (`POST /_serverFn/…`, never page HTML) carries a fresh `Set-Cookie`, so both sides slide together. A session made before this change with "remember me" off is upgraded on its next use.
- **Old cookie name**: `__Host-ih_sid` is still read once and replaced by `__Host-ih_session`, so nobody is signed out by the rename.
- **Restarts and deploys**: only the SHA-256 of the session token lives in `comments.db`, on the `/data` volume (`DATABASE_URL=file:/data/iran.db` puts `comments.db` beside it). Nothing about a session depends on the process: the secret that signs codes and IP hashes is `AUTH_SECRET` or, when that is unset, a random one **stored in `comments.db`** (table `app_secrets`), never a per-process random. Sessions do not use it at all.

What Ali must keep true on the server: the `/data` volume (`iran-history-data`) stays mounted and is never recreated, and `COMMENTS_DATABASE_URL`, if set, points inside it. Setting `AUTH_SECRET` (32+ characters) is optional; if it is set it must not change between deploys (changing it only invalidates emailed codes in flight and the IP buckets, not sessions).

## Caching: nothing about a reader may be shared

Cloudflare sits in front of the site. A Cache Rule that **ignores origin `Cache-Control`** and sets its own Edge TTL stores whatever matches it, whatever the headers say. So the app protects itself in three ways, and the rule must be fixed too.

In the app:

1. **A request that depends on the reader is never a GET.** Every server function that reads or sets the session, the CSRF token or the client's identity (`getMe`, `listPageComments`, `getSettings`, `listSessions`, `getProfile`, `getFeed`, `getSuggestions`, `getFavorites`, `getMyComments`, `adminListComments`, …) is a POST, which no shared cache stores. A test (`src/server/cacheSafety.test.ts`) fails the build if a GET server function uses the session. *Before this, `GET /_serverFn/<id>` for `getMe` was a Cloudflare `HIT`: the same `me` and CSRF token for everyone, for the whole Edge TTL.*
2. **The session cookie's name contains "session"**, so a rule that skips cookies containing `session` (the existing `public-pages` rule) now skips signed-in requests.
3. **Headers** (`nitro.config.ts`, pinned by `src/server/cacheHeaders.test.ts` and `e2e/sessions.spec.ts`):

| Path | `Cache-Control` |
| --- | --- |
| `/assets/**` (hashed) | `public, max-age=31536000, immutable` |
| `/fonts/**`, `/media/**` | `public, max-age=2592000, stale-while-revalidate=2592000` |
| `/_serverFn/**`, `/admin/**`, `/account/**`, `/me`, `/u/**`, `/tg`, `/tg/**` (Telegram Mini App) | `private, no-store` |
| `/calendar/**` (anniversary feeds) | `public, max-age=3600, s-maxage=21600` |
| everything else (public HTML) | `public, max-age=0, s-maxage=300, stale-while-revalidate=300` |

Public HTML is the same for everyone: the header's account button is drawn by the browser after `getMe` answers, the HTML holds no name, email or CSRF token, and no HTML response sets a cookie. (`/u/<name>` is rendered on the server with the viewer's own rights, which is why it is private.)

In Cloudflare (Rules → Cache Rules; the dashboard is the only place this can be changed). Recommended rule **public-pages**, *Cache eligibility: eligible* when all of:

- Hostname equals `iiraan.com`, and Method equals `GET`
- URI Path does **not** start with `/api`, `/admin`, `/login`, `/account`, `/u/`, `/_serverFn`, `/tg`, and is **not equal to** `/me` (do not use "starts with `/me`": it would also exclude `/media/…`, the images)
- Cookie does **not** contain `session`, `ih_sid` or `ih_csrf`

with **Edge TTL: use cache-control header if present** (the origin decides, as the table above says; a fallback of a few minutes is fine). Never "ignore origin" for HTML: that turns a mistake in the app into a leak. Browser TTL: respect origin. A second rule for `/assets/`, `/fonts/` and `/media/` may keep a longer Edge TTL. The real server-function prefix is `/_serverFn/<hash>` (GET and POST); it is excluded above and the app marks it `private, no-store` anyway.

Public HTML uses `s-maxage=300, stale-while-revalidate=300` (all values live in `src/server/cachePolicy.ts`) and not an hour on purpose: after a deploy, cached HTML names the previous build's hashed files, which the new container no longer serves, so a long edge TTL would break pages until it expires. If you raise it, purge the cache on every deploy.

After changing a rule, run Caching → Configuration → *Purge Everything* once.

Exact cookie names: session `__Host-ih_session` (old `__Host-ih_sid`), CSRF `ih_csrf` (not secret; set for anyone), device `__Host-ih_dev`.

## Data

New in `comments.db` (migration `c0002_accounts`, applied automatically on first use, additive only, safe with blue/green):

- `users`: `username` (unique), `email_verified_at`, `bio`, `avatar`, `profile_public`, `show_reading`. Existing users are marked verified (they proved their email with a code).
- `sessions.persistent`; `comments.edited_at`, `comments.deleted_at`.
- `email_tokens`, `comment_likes`, `reading_progress`, `favorites`, `follows`.

No manual step is needed in production.

## Email

Account emails use the existing `MAIL_TRANSPORT` abstraction (`console`, `smtp`, `resend`, `disabled`). In production, without a transport, sign-in and sign-up are disabled and the form says so. To send real mail, set in the server env:

```env
VITE_SITE_URL=https://iiraan.com            # links in emails are built from this
MAIL_FROM="تاریخ ایران <no-reply@iiraan.com>"   # a sender your provider has verified
# either SMTP:
MAIL_TRANSPORT=smtp
SMTP_HOST=smtp.your-provider.com
SMTP_PORT=587
SMTP_SECURE=false        # true for port 465
SMTP_USER=…
SMTP_PASS=…
# or Resend:
MAIL_TRANSPORT=resend
RESEND_API_KEY=…
```

Optional: `ADMIN_EMAILS` (admins from the environment; comma-separated, see [Roles and permissions](#roles-and-permissions)), `SUPER_ADMIN_EMAIL` (the one super admin; defaults to the first address of `ADMIN_EMAILS`), `AUTH_SECRET` (32+ characters; optional, otherwise one is generated once and kept in `comments.db` on the volume, not per process), `TRUST_PROXY_HOPS` (Traefik = 1). For good delivery, publish SPF and DKIM (and ideally DMARC) for the sending domain, as the provider describes.

For local development, `MAIL_TRANSPORT=console` (the default outside production) prints each email, links included, to the server log.

## Roles and permissions

The panel has four roles (`src/lib/staff.ts`):

| Role | Persian | What it may do |
|---|---|---|
| `super_admin` | مدیر ارشد | everything; exactly one, protected |
| `admin` | مدیر | every permission by default; cannot grant or revoke the admin role |
| `moderator` | ناظر | `users.view`, `moderation.manage` by default |
| `editor` | ویراستار | `analytics.view`, `content.manage` by default |

Permissions: `analytics.view`, `users.view`, `users.manage`, `moderation.manage`, `content.manage`, `system.view`. Each can be switched on or off per member in the panel.

**Where a role comes from.** The super admin is the bootstrap email: `SUPER_ADMIN_EMAIL`, or else the first address in `ADMIN_EMAILS`. It is resolved from the configuration on every request, so the owner can never be locked out. The other addresses in `ADMIN_EMAILS` are admins, unless the panel gave them another role or revoked them (a stored role of `user`). Every other member's role is stored by the panel.

**Exactly one super admin.**

- Nobody can demote, block, delete or strip the super admin, and nobody can make a second one. The panel never offers `super_admin` as a choice, and the service refuses it.
- The database enforces it too (migration `c0032_admin_roles`): a unique partial index `admin_roles_one_super` allows one `super_admin` row, and the triggers `admin_roles_keep_super` and `admin_roles_no_demote` abort a delete or a role change of that row, which also stops a cascade delete of the super admin's account.
- Only the super admin grants or revokes the admin role and edits an admin's permissions. An admin with `users.manage` can manage moderators, editors and readers, never another admin.

**Pages.** `/admin/users`: search and status filter, and a file for each reader (`?id=`) with their record, sessions, edit form (display name, username, bio, email, blocked) and, for the super admin, role and permissions. `/admin/roles`: the roles, the team matrix, adding a member by email, and the audit log. The overview `/admin` shows «مردم، تیم و سامانه»: members, team by role, account status, the comment queue, table sizes and recent changes.

**Safety of edits.** Every write is a POST with the CSRF check. Username and email collisions are refused with a message. Changing an email is for the super admin only and ends that reader's sessions. Nobody can block their own account. Every change of a profile or a role is written to `admin_audit` (who, whom, what, when); the audit never stores the email address itself.

The tables `admin_roles` and `admin_audit` are created by `c0032_admin_roles` in `comments.db`, automatically and idempotently (every statement uses `IF NOT EXISTS`).

## Tests

| What | Where | Runs |
| --- | --- | --- |
| Storage contract (both adapters), c0002 upgrade of an old database | `src/server/comments/storage/*.test.ts` | `npm test` |
| Service, per feature, on sqlite and memory | `src/server/accounts/{registration,recovery,settings,library,social}.test.ts`, `src/server/comments/ownComments.test.ts` (fixtures in `testkit.ts`) | `npm test` |
| Sessions: long and sliding, survives a restart (no `AUTH_SECRET`), logout, reset, change | `src/server/accounts/sessions.test.ts`, `e2e/sessions.spec.ts` | `npm test`, `npm run e2e` |
| Cache safety: no GET server function uses the session; every cache header | `src/server/cacheSafety.test.ts`, `src/server/cacheHeaders.test.ts`, `e2e/sessions.spec.ts` | `npm test`, `npm run e2e` |
| Security: enumeration, CSRF, rate limits and lockout, token expiry and reuse, comment edit/delete authorization | `src/server/accounts/security.test.ts`, `e2e/security.spec.ts` | `npm test`, `npm run e2e` |
| End to end (Playwright, Pixel 7 and desktop, the shared `playwright.config.ts` and `e2e/fixtures.ts`; `e2e/accounts.ts` starts one extra server per worker with the console mail transport): register → verify (mail read from the console transport) → login → forgot/reset → change password → panel → favorites → comment create/edit/delete → profile | `e2e/journey.spec.ts` | `npm run e2e` (after `npm run build`) |

There is no PostgreSQL adapter for comments and accounts (the store is SQLite/libSQL), so the API tests run on SQLite and the in-memory adapter.

## «دفتر من» on the account

A guest's notebook lives in the browser (`iiraan-notebook`). For a member it is joined with the account on sign-in and after each change (`src/components/notebook/sync.ts` → `syncNotebook`), and cleared from the browser on sign-out. The joining rules are in `src/lib/notebook/sync.ts`; the rows are in `notebook_notes` and go with the account when it is deleted.

## «پروندهٔ هفته»

`/weekly`: a piece is members-only for its first seven days (door `weekly-early`), then public. To add one, put it at the top of `WEEKLY_PIECES` in `src/server/weekly/pieces.ts` with its `release` day (Tehran). A piece dated in the future does not exist for anyone until that day. Never import that file from a component.

## «از راوی بپرس»

`/ask` (door `narrator`): answers are passages of the site's own pages, never composed text (`src/lib/narrator.ts`, corpus in `src/server/narrator/corpus.ts`). Members' questions are kept in `narrator_questions` for the day's cap and the admin's list on `/admin/gates`; they go with the account when it is deleted.

## «دعوت دوستان»

`/invite/<member number>` (rules in `src/lib/invite.ts`): the page stores the invitation in the browser, `InviteClaim` (mounted beside the join prompt) reports it once after sign-in, and `invites` keeps one host per guest. The member's card is in the panel's overview; the badge «میزبان» comes at three counted friends.
