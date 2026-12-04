# Accounts • حساب کاربری

Readers can make an account, keep what they read and the figures they love, manage their own comments, and have a public profile. Everything here is additive to the comments system ([COMMENTS.md](COMMENTS.md)): same database file, same sessions, same security rules.

## Pages

| Path | What it is |
| --- | --- |
| `/account/register` | Display name, email, password. One verification link is emailed; the account is active once it is opened. |
| `/account/login` | Password (with "remember me"), or an emailed 6-digit code (no password needed). |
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

## Security

| Concern | Measure |
| --- | --- |
| Passwords | scrypt (N=2^15, r=8, p=1). 8–200 characters; refused when common, all one character, or equal to the email. A strength meter guides, the server decides. |
| Account enumeration | Register, resend, forgot and change-email answer the same for every address. A taken address gets a "someone tried to register with your email" mail instead; an unknown address gets nothing. |
| Pre-registration (squatting) | The password chosen at sign-up is kept only inside the verification token's payload, not on the account. Until the owner opens the link, nobody can sign in with it, and the owner can always take the address by a code or a reset. |
| Tokens | 32 random bytes, stored only as SHA-256. One live token per purpose, single use (atomic), expiry 48 h / 30 min / 24 h. A token stops working if the account's email changed. |
| Lockout and rate limits (in the DB) | password: 5 fails per email per 15 min, 20 per IP per hour; codes as before; registrations 10/IP/h; link emails 3/email/h and 12/IP/h; edits 30/h; likes 300/h; follows 200/day. |
| Sessions | `__Host-ih_sid`, HttpOnly, Secure, SameSite=Lax, only its SHA-256 stored. "Remember me": 180 days sliding; otherwise a browser-session cookie that the server forgets after a day idle. Sessions list with device and last use; revoke one or all others. |
| Re-authentication | Changing the email needs the current password or a sign-in in the last 15 minutes. Changing the password needs the current one. Deleting the account needs the word «حذف». |
| After a reset or password change | A reset ends every session, clears the failed-password counter and mails a notice. A password change ends the other sessions and mails a notice. Changing the email notifies the old address. |
| CSRF | Every mutation checks the double-submit token, Fetch-Metadata and Origin. |
| Privacy | The email is never shown on a profile. A profile can be private; "show my reading" is a separate switch. Usernames are never derived from the email. Deleting an account removes the reader's data (comments — and the replies under them — reading, favorites, follows, likes, sessions, tokens) by cascade, and mails a confirmation. |
| Avatars | No uploads: the initial on one of eight palettes. Nothing to sanitize, nothing to host. |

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

Optional: `ADMIN_EMAILS` (moderators), `AUTH_SECRET` (32+ characters; otherwise one is generated and kept in `comments.db`), `TRUST_PROXY_HOPS` (Traefik = 1). For good delivery, publish SPF and DKIM (and ideally DMARC) for the sending domain, as the provider describes.

For local development, `MAIL_TRANSPORT=console` (the default outside production) prints each email, links included, to the server log.

## Tests

| What | Where | Runs |
| --- | --- | --- |
| Storage contract (both adapters), c0002 upgrade of an old database | `src/server/comments/storage/*.test.ts` | `npm test` |
| Service, per feature, on sqlite and memory | `src/server/accounts/{registration,recovery,settings,library,social}.test.ts`, `src/server/comments/ownComments.test.ts` (fixtures in `testkit.ts`) | `npm test` |
| Security: enumeration, CSRF, rate limits and lockout, token expiry and reuse, comment edit/delete authorization | `src/server/accounts/security.test.ts`, `e2e/security.spec.ts` | `npm test`, `npm run e2e` |
| End to end (Playwright, Pixel 7 and desktop, the shared `playwright.config.ts` and `e2e/fixtures.ts`; `e2e/accounts.ts` starts one extra server per worker with the console mail transport): register → verify (mail read from the console transport) → login → forgot/reset → change password → panel → favorites → comment create/edit/delete → profile | `e2e/journey.spec.ts` | `npm run e2e` (after `npm run build`) |

There is no PostgreSQL adapter for comments and accounts (the store is SQLite/libSQL), so the API tests run on SQLite and the in-memory adapter.
