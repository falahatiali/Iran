import { defineConfig, devices } from '@playwright/test'

/* End-to-end tests for the return-visit features. They run against the production build (`npm run build` first):
 * `npm run e2e`. The server gets its own throwaway engage db, so a run never touches real candles or suggestions. */
const PORT = Number(process.env.E2E_PORT ?? 3412)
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
  webServer: {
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
      // a placeholder channel, so the follow CTA's Telegram button can be checked
      TELEGRAM_CHANNEL_URL: 'https://t.me/iiraan_e2e',
      // a throwaway token (no real bot; also in e2e/telegramMock.ts) so the Mini App's launch check can be exercised
      TELEGRAM_BOT_TOKEN: '123456789:AAE2eTokenThatIsNotARealBot_xyz00',
      TELEGRAM_MINIAPP_URL: 'https://t.me/iiraan_e2e_bot/app',
    },
  },
})
