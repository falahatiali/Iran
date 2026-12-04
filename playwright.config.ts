import { defineConfig, devices } from '@playwright/test'
import { E2E } from './e2e/env.mjs'

/* End-to-end tests against the production build (`npm run build` first). Locally, set PW_CHROME to a
 * Chrome binary to skip `npx playwright install`. */
const executablePath = process.env.PW_CHROME || undefined

export default defineConfig({
  testDir: 'e2e',
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]] : 'list',
  use: {
    baseURL: E2E.origin,
    locale: 'fa-IR',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } } },
    { name: 'mobile', use: { ...devices['Pixel 7'] }, testMatch: /journey\.spec\.ts/ },
  ],
  webServer: {
    command: 'node e2e/serve.mjs',
    url: `${E2E.origin}/account/login`,
    reuseExistingServer: false,
    timeout: 60_000,
  },
})
