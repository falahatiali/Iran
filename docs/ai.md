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
