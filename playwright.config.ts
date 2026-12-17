import { defineConfig, devices } from '@playwright/test'

/* End-to-end tests for the return-visit features. They run against the production build (`npm run build` first):
 * `npm run e2e`. The server gets its own throwaway engage db, so a run never touches real candles or suggestions. */
const PORT = Number(process.env.E2E_PORT ?? 3412)
const AI_PORT = Number(process.env.E2E_AI_PORT ?? 3413)
const chrome = process.env.E2E_CHROME_PATH ? { launchOptions: { executablePath: process.env.E2E_CHROME_PATH } } : {}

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
    { name: 'mobile', use: { ...devices['Pixel 7'], ...chrome } },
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
