import { defineConfig, devices } from '@playwright/test'

/* End-to-end tests for the return-visit features. They run against the production build (`npm run build` first):
 * `npm run e2e`. The server gets its own throwaway engage db, so a run never touches real candles or suggestions. */
const PORT = Number(process.env.E2E_PORT ?? 3412)
const AI_PORT = Number(process.env.E2E_AI_PORT ?? 3413)
const chrome = process.env.E2E_CHROME_PATH ? { launchOptions: { executablePath: process.env.E2E_CHROME_PATH } } : {}

/** Specs whose assertions do not depend on viewport size or responsive CSS run once (on desktop).
 * New specs default to running on both mobile and desktop unless added here. */
const DESKTOP_ONLY_SPECS = [
  'admin-users.spec.ts',
  'agora.spec.ts',
  'atlas.spec.ts',
  'birthday.spec.ts',
  'caravan-account.spec.ts',
  'chistan.spec.ts',
  'city-search.spec.ts',
  'coins.spec.ts',
  'compass.spec.ts',
  'contemporaries.spec.ts',
  'contribute.spec.ts',
  'cup.spec.ts',
  'daily.spec.ts',
  'dilemma.spec.ts',
  'doors.spec.ts',
  'duel.spec.ts',
  'everyday.spec.ts',
  'following-account.spec.ts',
  'following.spec.ts',
  'game-stats.spec.ts',
  'games-account.spec.ts',
  'google-signin.spec.ts',
  'greeting.spec.ts',
  'hafez-fal.spec.ts',
  'heritage.spec.ts',
  'inscriptions.spec.ts',
  'leaderboards.spec.ts',
  'life.spec.ts',
  'medals-account.spec.ts',
  'medals.spec.ts',
  'member-card.spec.ts',
  'member-gates.spec.ts',
  'morris.spec.ts',
  'moshaereh.spec.ts',
  'nard.spec.ts',
  'notebook-account.spec.ts',
  'weekly.spec.ts',
  'narrator.spec.ts',
  'notebook.spec.ts',
  'nuqal.spec.ts',
  'og.spec.ts',
  'ops.spec.ts',
  'passport-account.spec.ts',
  'passport.spec.ts',
  'pocket.spec.ts',
  'progress.spec.ts',
  'provinces.spec.ts',
  'retention-email.spec.ts',
  'retention.spec.ts',
  'roads.spec.ts',
  'season.spec.ts',
  'security.spec.ts',
  'seen.spec.ts',
  'sessions.spec.ts',
  'shahnameh-dossier.spec.ts',
  'shahnameh-reader.spec.ts',
  'shahnameh-secrets.spec.ts',
  'start.spec.ts',
  'today.spec.ts',
  'versus.spec.ts',
  'where.spec.ts',
  'whoami.spec.ts',
  'women.spec.ts',
  'words.spec.ts',
  'year.spec.ts',
]

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    locale: 'fa-IR',
    timezoneId: 'Asia/Tehran',
    trace: 'retain-on-failure',
    ...chrome,
  },
  projects: [
    { name: 'mobile', testIgnore: DESKTOP_ONLY_SPECS, use: { ...devices['Pixel 7'], ...chrome } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 }, ...chrome } },
  ],
  webServer: [{
    // a stand-in for an OpenAI-compatible provider (no network, no key): the AI layer is exercised for real
    command: 'node e2e/aiMock.mjs',
    url: `http://127.0.0.1:${AI_PORT}/health`,
    reuseExistingServer: false,
    timeout: 20_000,
    env: { AI_MOCK_PORT: String(AI_PORT) },
  }, {
    // a fresh folder for the throwaway comments and engage dbs on every run
    command: 'rm -rf .e2e && mkdir -p .e2e && node .output/server/index.mjs',
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      PORT: String(PORT),
      HOST: '127.0.0.1',
      NODE_ENV: 'production',
      DATABASE_URL: 'file:data/iran.db',
      COMMENTS_DATABASE_URL: 'file:.e2e/comments.db',
      ENGAGE_DATABASE_URL: 'file:.e2e/engage.db',
      // the Friday cup's clock, moved by e2e/cup.spec.ts (the file does not exist until that spec writes it)
      CUP_CLOCK_FILE: '.e2e/cup-clock',
      // a placeholder channel, so the follow CTA's Telegram button can be checked
      TELEGRAM_CHANNEL_URL: 'https://t.me/iiraan_e2e',
      // a throwaway token (no real bot; also in e2e/telegramMock.ts) so the Mini App's launch check can be exercised
      TELEGRAM_BOT_TOKEN: '123456789:AAE2eTokenThatIsNotARealBot_xyz00',
      TELEGRAM_MINIAPP_URL: 'https://t.me/iiraan_e2e_bot/app',
      // reminders on (Telegram only here: no mail transport); the sender stays off, so nothing leaves the machine
      RETENTION_NOTIFICATIONS: 'on',
      RETENTION_SCHEDULER: 'off',
      // the AI layer against e2e/aiMock.mjs; the "key" is a placeholder, not a secret
      AI_ENABLED: 'true',
      AI_PROVIDER: 'openai-compatible',
      AI_BASE_URL: `http://127.0.0.1:${AI_PORT}/v1`,
      AI_API_KEY: 'e2e-placeholder',
      AI_MODEL: 'e2e-mock',
      AI_TIMEOUT_MS: '4000',
      AI_RETRIES: '0',
    },
  }],
})
