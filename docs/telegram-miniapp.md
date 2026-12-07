# Telegram Mini App (`/tg`)

The site inside Telegram: a home screen made for a phone held in one hand (today's «چیستان تاریخ», «امروز در تاریخ», the next festival with a live countdown, doors to the kings, dynasties, festivals, the Dey 1404 memorial and the timeline), and the real site pages behind it, opened inside the same Telegram window.

There is no bot logic in this repository. The bot and the Mini App are created in @BotFather; this app is only the web page Telegram opens.

Official sources, read for this implementation (December 2026, Bot API 9.x):

- Mini Apps: <https://core.telegram.org/bots/webapps> (initialising, theme and viewport, buttons, haptics, CloudStorage, validating data, direct links)
- Deep links: <https://core.telegram.org/api/links#mini-app-links> and <https://core.telegram.org/bots/features#deep-linking>
- Share links: <https://core.telegram.org/api/links#share-links> (`https://t.me/share/url?url=…&text=…`)
- BotFather: <https://core.telegram.org/bots/features#botfather>

## How it fits together

| Piece | File |
| --- | --- |
| Routes: `/tg` (home), `/tg/chistan` (the game) | `src/routes/tg/` |
| Telegram's script, once per page load, first in `<head>`, only when the page was opened on `/tg…` | `src/routes/__root.tsx`, `TELEGRAM_SCRIPT` in `src/lib/telegram/webapp.ts` |
| Typed access to `window.Telegram.WebApp`, `null` outside Telegram (empty `initData`), version checks | `src/lib/telegram/webapp.ts` |
| Launch: `ready()`, `expand()`, theme, deep link, server check of the launch data, CloudStorage sync, the MainButton | `src/components/tg/MiniApp.tsx` |
| BackButton, header/background colours, links (inside the app → router, `t.me` → `openTelegramLink`, other sites → `openLink`) on every page opened inside Telegram | `src/components/tg/TelegramBridge.tsx` |
| The game is the site's own `ChistanPage`; the Mini App only plugs in a host (haptics, share to a chat, its own archive route) | `src/components/chistan/host.ts`, `src/components/tg/TgChistan.tsx` |
| Deep links (`startapp`) | `src/lib/telegram/startParam.ts` |
| Launch-data verification (server only) | `src/server/telegram/initData.ts`, `src/server/telegramApi.ts` |
| Look: Telegram's theme variables first, the site's night palette as fallback, safe areas, reduced motion | `src/components/tg/tg.css` |

No data is copied: festivals, rulers, dynasties, «امروز در تاریخ» and the game come from the same modules and database as the site.

## Telegram-native behaviour

- **MainButton**: on the home screen «چیستان امروز · شمارهٔ N»; after a finished game «هم‌رسانی نتیجه در تلگرام». Outside Telegram the same action is a normal button at the bottom of the page.
- **BackButton**: hidden on `/tg`, shown everywhere else; goes back in history, or to `/tg` when there is no history (a deep link).
- **Haptics** (Bot API 6.1+): a wrong guess → `warning`, a win → `success`, a loss → `error` and a heavy impact; door and chip taps → `selection`.
- **Share to a chat**: `openTelegramLink("https://t.me/share/url?…")` with the result grid and no answer in it (the same lines as the site's share, `shareLines()` in `src/components/chistan/game.ts`), linking back into the Mini App.
- **CloudStorage** (6.9+): finished days are kept in the user's Telegram cloud (`chistan_YYYYMMDD`), so a streak follows the user between phone and desktop; merged with the browser's own progress, never overwriting a local day.
- **Theme**: `--tg-theme-*` variables and `colorScheme`; follows `themeChanged`. Header and bottom bar are coloured with `setHeaderColor` / `setBackgroundColor` / `setBottomBarColor` only where the client's version supports them.

## Deep links

`https://t.me/<bot>/<short_name>?startapp=<param>`, `<param>` up to 64 characters of `A–Z a–z 0–9 _ -` (Telegram's rule). Telegram passes it as `start_param` and as the URL parameter `tgWebAppStartParam`; the app reads either.

| `startapp` | Opens |
| --- | --- |
| *(none)*, `home` | `/tg` |
| `chistan`, `chistan-20261207` | `/tg/chistan` (today, or that day) |
| `festival-sadeh` (any festival slug) | `/festivals/sadeh` |
| `festivals` | `/festivals` |
| `king-<slug>`, `dynasty-<slug>`, `kings` | `/king/<slug>`, `/dynasty/<slug>`, `/kings` |
| `javidnaman` | `/event/dey-1404` |

An unknown or malformed parameter, or a festival slug that does not exist, opens the home screen (a king or dynasty slug that does not exist reaches the site's own «not found» page). A deep link is followed once per session, so reloading does not jump away again.

## Security

- **Launch data is checked on the server**, as the docs prescribe: `secret_key = HMAC_SHA256(<bot token>, "WebAppData")`, `hash = hex(HMAC_SHA256(data_check_string, secret_key))`, `data_check_string` = every field except `hash`, sorted, `key=value` joined by `\n`. Comparison is constant-time. Data older than 24 hours (`auth_date`), from the future, longer than 8 KB or malformed is refused.
- `initDataUnsafe` is never sent to or trusted by the server. The only thing the server returns is the verified first name and username, used to greet the user. Nothing is stored and no account is created.
- `TELEGRAM_BOT_TOKEN` exists only in the server's environment. It is never in a `VITE_` variable, never in the client bundle, and the `.env.example` files hold only an empty placeholder. The e2e tests use a made-up token.
- `verifyTelegramLaunch` is a POST server function (no shared cache stores it) that refuses requests whose `Sec-Fetch-Site` says they come from another site.

## Framing and caching

Telegram on phones and desktop opens the page in a WebView; Telegram Web (`web.telegram.org`) opens it in an iframe. So, for `/tg` and `/tg/**` only (`nitro.config.ts`, pinned by `src/server/cacheHeaders.test.ts` and `e2e/tg-frame.spec.ts`):

- `Content-Security-Policy: frame-ancestors 'self' https://web.telegram.org` and `https://telegram.org` in `script-src`. Every other page keeps `frame-ancestors 'self'` and `X-Frame-Options: SAMEORIGIN`.
- `X-Frame-Options` is sent empty on `/tg`. Nitro route rules can override a header but not remove it, and browsers ignore `X-Frame-Options` when a CSP `frame-ancestors` is present.
- `Cache-Control: private, no-store`, and `/tg` is not prerendered: the page carries per-launch state.
- In the Telegram Web iframe the browser blocks third-party cookies, so the site's sign-in does not work there (it does in the phone and desktop apps). A future account link should use the verified launch data rather than cookies.

## Analytics

Hits from the Mini App carry the GA4 content group `telegram_miniapp`, and `miniapp_open` is sent once per launch (see `docs/analytics.md`). The GA property is unchanged.

## Setup (done by hand, once)

1. In @BotFather: `/newbot` → a name and a username ending in `bot`. Keep the token private.
2. `/newapp` → choose the bot → title «تاریخ ایران», a short description, a 640×360 photo (optional GIF) → **Web App URL** `https://iiraan.com/tg` → **short name** e.g. `app`. The direct link is now `https://t.me/<bot>/app`.
3. Optional, recommended: `/mybots` → the bot → *Bot Settings* → *Configure Mini App* → *Enable Mini App* with `https://iiraan.com/tg` (the bot's **Main Mini App**: an «Open» button on its profile, and `https://t.me/<bot>?startapp`).
4. Optional: `/setmenubutton` (or *Bot Settings → Menu Button*) → `https://iiraan.com/tg`, text «تاریخ ایران».
5. On the server, in the app's environment (never in the repository), then restart the app:
   - `TELEGRAM_BOT_TOKEN=<token from step 1>` (secret)
   - `TELEGRAM_MINIAPP_URL=https://t.me/<bot>/<short name>` (public; makes shares open in the Mini App and shows «باز کردن در تلگرام» outside Telegram)
6. Cloudflare: add `/tg` to the paths the public-pages cache rule skips (`docs/accounts.md`), then purge once.

Without `TELEGRAM_BOT_TOKEN` the Mini App still works; it only greets no one by name. Without `TELEGRAM_MINIAPP_URL` shares link to the site.

## Testing

- Unit: `src/server/telegram/initData.test.ts` (known HMAC vectors, stale/future/forged data), `src/lib/telegram/*.test.ts` (deep links, links, CloudStorage merge).
- e2e: `e2e/tg.spec.ts` replaces `telegram-web-app.js` with a recording mock (`e2e/telegramMock.ts`) and signs launch data with the test token; `e2e/tg-frame.spec.ts` frames `/tg` from a stand-in `web.telegram.org`.
- Screenshots: `npx tsx scripts/tg-shots.ts <out-dir> [base-url]` against a running production build started with the test token.
