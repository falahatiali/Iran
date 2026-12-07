/* Screenshots of «تولد تو در تاریخ ایران»: the form and a rich day on a phone and a desktop, the Mini App screen, and
 * the admin report after a few lookups from different devices. Not part of CI. Needs a running production server
 * with a throwaway comments db, console mail (its output in a file), the e2e bot token and, for the AI section, the
 * stand-in provider (node e2e/aiMock.mjs; AI_ENABLED=true AI_BASE_URL=http://127.0.0.1:3413/v1 AI_MODEL=e2e-mock), e.g.:
 *   MAIL_TRANSPORT=console ADMIN_EMAILS=admin@shots.test TELEGRAM_BOT_TOKEN=<E2E_BOT_TOKEN> \
 *     COMMENTS_DATABASE_URL=file:/tmp/shots/comments.db node .output/server/index.mjs > /tmp/shots/server.log
 *   npx tsx scripts/birthday-shots.ts <output-dir> <server-log> [base-url]   (base-url defaults to http://127.0.0.1:3000) */
import fs from 'node:fs'
import path from 'node:path'
import { chromium, devices, type BrowserContextOptions, type Page } from '@playwright/test'
import { mockTelegram, signedInitData } from '../e2e/telegramMock'

const [outArg, serverLog, base = 'http://127.0.0.1:3000'] = process.argv.slice(2)
if (!outArg || !serverLog) { console.error('usage: tsx scripts/birthday-shots.ts <output-dir> <server-log> [base-url]'); process.exit(1) }
const out = path.resolve(outArg)
fs.mkdirSync(out, { recursive: true })
const ADMIN = process.env.SHOTS_ADMIN ?? 'admin@shots.test'

const browser = await chromium.launch(process.env.E2E_CHROME_PATH ? { executablePath: process.env.E2E_CHROME_PATH } : {})
async function context(o: BrowserContextOptions) {
  const ctx = await browser.newContext({ locale: 'fa-IR', timezoneId: 'Asia/Tehran', ...o })
  await ctx.addInitScript(() => localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'denied', date: new Date().toISOString() })))
  return ctx
}
const save = async (page: Page, name: string, full = false) => { await page.waitForTimeout(1400); await page.screenshot({ path: path.join(out, `${name}.png`), fullPage: full }); console.log('saved', `${name}.png`) }

async function lookup(page: Page, month: string, day: string, year?: string, time?: string) {
  await page.goto(`${base}/birthday`)
  await page.waitForLoadState('networkidle')
  await page.locator('.bd-month', { hasText: month }).first().click()
  await page.getByRole('button', { name: `${day} ${month}`, exact: true }).click()
  if (year) await page.locator('.bd-year').fill(year)
  if (time) await page.locator('.bd-time').fill(time)
}

const PHONE = devices['Pixel 7']
const DESK = { ...devices['Desktop Chrome'], viewport: { width: 1366, height: 900 } }
for (const [tag, dev] of [['mobile', PHONE], ['desktop', DESK]] as const) {
  const ctx = await context(dev)
  const page = await ctx.newPage()
  await lookup(page, 'بهمن', '۱۰', '۱۳۴۰', '08:15')
  await page.evaluate(() => window.scrollTo(0, 0))
  await save(page, `${tag}-form`)
  await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
  await page.locator('.bd-title').waitFor()
  await save(page, `${tag}-reveal`)
  // «روایت هوش مصنوعی» arrives (or says it cannot) after the sourced page
  await page.locator('.bd-ai-body, .bd-ai-calm').first().waitFor({ timeout: 30_000 }).catch(() => undefined)
  await page.locator('.bd-moment').first().scrollIntoViewIfNeeded().catch(() => undefined)
  await save(page, `${tag}-moment`)
  await page.locator('.bd-ai').first().scrollIntoViewIfNeeded().catch(() => undefined)
  await save(page, `${tag}-ai-story`)
  await save(page, `${tag}-rich-day-full`, true)
  await page.goto(`${base}/birthday/05-28`)
  await page.waitForLoadState('networkidle')
  await save(page, `${tag}-shared-day-full`, true)
  await page.goto(`${base}/`)
  await page.waitForLoadState('networkidle')
  const door = page.locator('.bd-door').first()
  if (await door.count()) { await door.scrollIntoViewIfNeeded(); await save(page, `${tag}-home-door`) }
  await ctx.close()
}

// the Mini App screen, opened by a deep link to one day
{
  const ctx = await context(PHONE)
  const page = await ctx.newPage()
  await mockTelegram(page, { scheme: 'dark', initData: signedInitData({ startParam: 'birthday-0101' }), startParam: 'birthday-0101' })
  await page.goto(`${base}/tg`)
  await page.locator('.bd-title').waitFor()
  await save(page, 'telegram-deep-link')
  await save(page, 'telegram-deep-link-full', true)
  await ctx.close()
}

// a few more lookups from other devices, so the report has something to show
for (const [ua, m, d, y] of [
  ['Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1', 'مهر', '۱۴', '۱۳۶۵'],
  ['Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'فروردین', '۱', undefined],
  ['Mozilla/5.0 (X11; Linux x86_64; rv:133.0) Gecko/20100101 Firefox/133.0', 'بهمن', '۱۰', undefined],
] as const) {
  const ctx = await context({ userAgent: ua, viewport: { width: 1200, height: 800 } })
  const page = await ctx.newPage()
  await lookup(page, m, d, y)
  await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
  await page.locator('.bd-title').waitFor()
  await page.waitForTimeout(500)
  await ctx.close()
}

// the admin: register, open the emailed link (console transport), read the report
{
  const ctx = await context(DESK)
  const page = await ctx.newPage()
  await page.goto(`${base}/account/register`)
  await page.waitForLoadState('networkidle')
  await page.getByLabel('نام نمایشی').fill('مدیر')
  await page.locator('input[type=email]').fill(ADMIN)
  await page.locator('input[autocomplete=new-password]').fill('cypress-of-kashmar-shots')
  await page.locator('button.ih-a-submit').click()
  await page.getByText('ایمیلتان را ببینید').waitFor()
  let link: string | undefined
  for (let i = 0; i < 40 && !link; i++) {
    link = fs.readFileSync(serverLog, 'utf8').match(/https?:\/\/\S+\/account\/verify\?token=[A-Za-z0-9_%-]+/g)?.at(-1)
    if (!link) await page.waitForTimeout(250)
  }
  if (!link) throw new Error('no verification mail in the server log')
  await page.goto(link.replace(/^https?:\/\/[^/]+/, base))
  await page.getByText('ایمیل شما تأیید شد').waitFor()
  await page.goto(`${base}/admin/birthdays`)
  await page.getByRole('heading', { name: 'آمار تولدها' }).waitFor()
  await save(page, 'admin-report')
  await save(page, 'admin-report-full', true)
  await ctx.close()
}
await browser.close()
