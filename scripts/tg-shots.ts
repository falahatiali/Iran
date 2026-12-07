/* Screenshots of the Telegram Mini App in a phone viewport, light and dark Telegram themes, with the e2e mock of
 * telegram-web-app.js. Not part of CI. Needs a running production server that verifies with the e2e token:
 *   TELEGRAM_BOT_TOKEN=<E2E_BOT_TOKEN from e2e/telegramMock.ts> node .output/server/index.mjs
 *   npx tsx scripts/tg-shots.ts <output-dir> [base-url]        (base-url defaults to http://127.0.0.1:3000) */
import fs from 'node:fs'
import path from 'node:path'
import { chromium, devices } from '@playwright/test'
import { mockTelegram, signedInitData } from '../e2e/telegramMock'

const [outArg, base = 'http://127.0.0.1:3000'] = process.argv.slice(2)
if (!outArg) { console.error('usage: tsx scripts/tg-shots.ts <output-dir> [base-url]'); process.exit(1) }
const out = path.resolve(outArg)
fs.mkdirSync(out, { recursive: true })

const browser = await chromium.launch(process.env.E2E_CHROME_PATH ? { executablePath: process.env.E2E_CHROME_PATH } : {})
for (const scheme of ['light', 'dark'] as const) {
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'fa-IR', timezoneId: 'Asia/Tehran', colorScheme: scheme })
  await ctx.addInitScript(() => localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'denied', date: new Date().toISOString() })))
  const page = await ctx.newPage()
  await mockTelegram(page, { scheme, initData: signedInitData() })
  const shot = async (name: string, full = false) => { await page.waitForTimeout(900); await page.screenshot({ path: path.join(out, `${name}-${scheme}.png`), fullPage: full }); console.log('saved', `${name}-${scheme}.png`) }
  await page.goto(`${base}/tg`)
  await page.waitForLoadState('networkidle')
  await shot('home')
  await shot('home-full', true)
  await page.goto(`${base}/tg/chistan`)
  await page.waitForLoadState('networkidle')
  await shot('chistan')
  await ctx.close()
}
// outside Telegram: the hint, and the page still working
{
  const ctx = await browser.newContext({ ...devices['Pixel 7'], locale: 'fa-IR', timezoneId: 'Asia/Tehran' })
  await ctx.addInitScript(() => localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'denied', date: new Date().toISOString() })))
  const page = await ctx.newPage()
  await mockTelegram(page, {})
  await page.goto(`${base}/tg`)
  await page.waitForLoadState('networkidle')
  await page.waitForTimeout(900)
  await page.screenshot({ path: path.join(out, 'outside-telegram.png') })
  console.log('saved outside-telegram.png')
  await ctx.close()
}
await browser.close()
