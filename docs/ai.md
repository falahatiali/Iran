# The AI layer

`src/server/ai/` is the one door for every AI feature on the site. It is provider-agnostic and server-only.

```
use case (what to ask, what a valid answer is)      e.g. src/server/birthday/story.ts
        │
  gateway.ts   on/off · cache · per-IP and site-wide limits · structured output · one log line per call
        │
  resilience   circuit breaker → retry with backoff (timeout, network, 429, 5xx only) → timeout per attempt
        │
  AiClient (types.ts, the port)  ←  providers/openaiCompatible.ts (adapter), chosen by registry.ts from AI_PROVIDER
```

- **Port**: `AiClient.complete({ messages, format: 'json' | 'text', maxTokens })`. Adapters throw `AiError` with a kind
  (`timeout`, `network`, `http`, `invalid_output`, …) and say whether it is worth retrying.
- **Adding a provider**: one adapter in `providers/`, one line in `registry.ts`. No feature changes.
- **Adding a feature**: write an `AiUseCase` (name, version, `cacheKey`, `messages`, a zod `schema`, optional `check`)
  and call `gateway.run(useCase, input, { ipHash })`. It returns `{ ok: true, value, cached }` or `{ ok: false, reason }`
  and never throws, so a page can always fall back.
- **Structured output**: the reply's JSON (fences tolerated) must pass the schema and the use case's `check`; if not,
  the model sees the problems once and answers again; still invalid → `invalid_output`, nothing cached.
- **Cache**: SQLite `ai_cache` (migration `c0004`), key = use case, version, model and the use case's key; TTL
  `AI_CACHE_TTL_HOURS`. Bump a use case's `version` to drop its cached answers.
- **Observability**: one JSON line per call on stdout: `{"evt":"ai","useCase","provider","model","ok","cached","ms","error"}`.
  No prompt, no answer, no key.
- **Tests**: `gateway.test.ts` (disabled, misconfigured, success + cache, invalid JSON + repair, 5xx + retry, timeout,
  rate limits, circuit breaker, the adapter's wire format) with scripted providers; e2e runs the real HTTP path against
  `e2e/aiMock.mjs`. CI needs no AI secret.

## Settings (server environment only)

| variable | default | meaning |
|---|---|---|
| `AI_ENABLED` | off | `true` turns the layer on |
| `AI_PROVIDER` | `openai-compatible` | adapter name (`openai`, `omniroute` are aliases) |
| `AI_BASE_URL` | — | base URL up to `/v1` |
| `AI_API_KEY` | — | **secret**: the provider key |
| `AI_MODEL` | — | model name the provider expects |
| `AI_TIMEOUT_MS` | 20000 | per attempt |
| `AI_MAX_TOKENS` | 1400 | per answer |
| `AI_RETRIES` | 1 | extra attempts on retriable failures |
| `AI_CACHE_TTL_HOURS` | 720 | 0 = no cache |
| `AI_RATE_PER_IP_HOUR` | 20 | new generations per IP per hour, per use case (cached answers are free) |
| `AI_RATE_GLOBAL_HOUR` | 600 | new generations for the whole site per hour, per use case |

Production reads them from the server's env file (`APP_ENV_FILE`, by default
`/home/deploy/envFiles/.env.iran-history`), which `docker-compose.prod.yml` passes to the container with `env_file`. So
they are set on the server, not as GitHub secrets, and the deploy workflow needs no change.

## «روایت هوش مصنوعی» on the birthday page

`BirthdayStoryUseCase` gives the model only the facts the page already shows (events of the day or the nearest days,
festivals, the month's meaning, the rulers and events of the birth year), each with an id, and forbids anything else.
Every paragraph must cite ids from that list (`checkStoryRefs`); the page links each cited id to its sourced page. The
story is cached per Solar Hijri day, and per birth year when one is given. It loads after the page; when AI is off the
section is not shown, and when it fails the reader sees one calm line while everything sourced stays.

## «بیشتر از این روز» on the birthday page

A second, separate use case, `BirthdayDayEventsUseCase` (`src/server/birthday/aiEvents.ts`). Ali asked for more events
for each birthday and chose that the AI may write them from its own knowledge, on the condition that they are clearly
labelled as unverified. So, unlike the story, this use case does **not** ground the model on the site's facts; instead:

- **Prompt**: only events the model is sure happened on that day of the year; Iran-related first; 10–15 items (`maxTokens` 4200); neutral,
  no political attacks; respectful of the Pahlavis, «شاهزاده رضا پهلوی» if named; no links or markup.
- **Cleaning** (`src/server/birthday/aiEventsParse.ts`), before the strict zod schema: tolerant of form (an object or a
  bare list, English or Persian keys, years as numbers or words such as «۵۵۰ پیش از میلاد» or «حدود ۱۶۴۳»), strict on
  content: HTML, links and control characters are stripped; titles and descriptions are capped (110 / 420 characters);
  items without a title, a description or a year are dropped, as are duplicates and items the model marks
  low-confidence; items naming the person the site never mentions are dropped; Iran-related items are moved first; at
  most 15 remain. If nothing valid remains, the gateway asks once more (repair) and then answers `invalid_output`.
- **Cache**: `ai_cache`, key `birthday-day-events:v2:<model>:jMM-DD:gMM-DD` (the day in both calendars, not the year).
- **Limits**: the existing per-use-case limits (`AI_RATE_PER_IP_HOUR`, `AI_RATE_GLOBAL_HOUR`) apply to it as to the
  story, each with its own budget, so adding it does not change how often the story may be generated. Both use the one
  gateway, so they share its circuit breaker. Cached answers are free.
- **Page**: `BirthdayAiEvents.tsx`, its own dashed amber frame under the story and before the share bar, with the badge
  «تولید هوش مصنوعی — تأییدنشده» and the note «این رویدادها را هوش مصنوعی از دانسته‌های خودش نوشته است. ممکن است خطا
  داشته باشند و بخشی از داده‌های منبع‌دار سایت نیستند.» It has no links or sources on purpose. It appears **only** when the AI
  returned valid events: while loading and on any failure (AI off, error, 503, timeout, garbage or invalid answer, zero
  valid items, rate limited) it renders nothing at all, with no placeholder, message or empty space. Nothing is rendered
  on the server either (so not in what crawlers read, and never in share cards or JSON-LD). Same component inside the Telegram Mini App.
- **Never stored as site data**: only the `ai_cache` entry, which expires with `AI_CACHE_TTL_HOURS`.
- **Tests**: `src/server/birthday/aiEvents.test.ts` (cleaning, fallbacks with a scripted provider, shared budget);
  e2e in `e2e/birthday.spec.ts` against `e2e/aiMock.mjs`, which answers the new prompt with a deliberately messy list.
