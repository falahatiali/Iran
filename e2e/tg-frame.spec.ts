/* Who may frame the Telegram Mini App: Telegram Web (web.telegram.org) shows Mini Apps in an iframe, so /tg must
 * load there, and every other page must still refuse. The test serves a stand-in web.telegram.org page that
 * frames the local server. Chromium's local-network checks (a public origin framing 127.0.0.1) are turned off for
 * this file only; they guard the loopback address, not the headers under test. */
import { test, expect } from './fixtures'
import { mockTelegram } from './telegramMock'

test.use({
  launchOptions: {
    ...(process.env.E2E_CHROME_PATH ? { executablePath: process.env.E2E_CHROME_PATH } : {}),
    args: ['--disable-features=LocalNetworkAccessChecks,LocalNetworkAccessChecksForNavigations,PrivateNetworkAccessSendPreflights,PrivateNetworkAccessForNavigations,BlockInsecurePrivateNetworkRequests'],
  },
})

test('Telegram Web may frame /tg, and no other page', async ({ page, baseURL }) => {
  await page.route('https://web.telegram.org/**', (route) => route.fulfill({
    contentType: 'text/html',
    body: `<!doctype html><iframe id="app" src="${baseURL}/tg" width="400" height="700"></iframe><iframe id="site" src="${baseURL}/kings" width="400" height="300"></iframe>`,
  }))
  await mockTelegram(page, {})
  await page.goto('https://web.telegram.org/k/')
  await expect(page.frameLocator('#app').locator('.tg-brand')).toHaveText('تاریخ ایران')
  await expect.poll(() => page.frames().some((f) => f.url().startsWith('chrome-error://')), { message: '/kings must refuse to be framed by another site' }).toBe(true)
  expect(page.frames().some((f) => f.url().endsWith('/kings'))).toBe(false)
})
