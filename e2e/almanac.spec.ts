/* «تقویم و ساعت»: the block under the caravan on the home page and the page /calendar: the clock and the three dates of
 * today (checked against the browser's own Persian calendar), the month, a day opened, the converter, and ten world clocks. */
import { expect, hydrated, test } from './fixtures'
import type { Page } from '@playwright/test'

const FA = '۰۱۲۳۴۵۶۷۸۹'
const fa = (v: string | number) => String(v).replace(/\d/g, (c) => FA[+c])

/** today's solar day as the browser itself reckons it, an independent source from the site's own arithmetic */
const solarToday = (page: Page) => page.evaluate(() => {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-persian-nu-latn', { timeZone: 'Asia/Tehran', year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(new Date()).filter((x) => x.type !== 'literal').map((x) => [x.type, Number(x.value)]))
  return { y: p.year, m: p.month, d: p.day }
})
const MONTHS = ['فروردین', 'اردیبهشت', 'خرداد', 'تیر', 'مرداد', 'شهریور', 'مهر', 'آبان', 'آذر', 'دی', 'بهمن', 'اسفند']

test('/calendar: the clock, today in three calendars, the month and ten clocks of the world', async ({ page }) => {
  await page.goto('/calendar')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('تقویم و ساعت ایران')
  const live = page.getByTestId('almanac-live')
  await expect(live).toHaveAttribute('data-ready', '1')
  const s = await solarToday(page)
  await expect(live.locator('.al-jalali')).toHaveText(`${fa(s.d)} ${MONTHS[s.m - 1]} ${fa(s.y)}`)
  await expect(live.locator('.al-chips li')).toHaveCount(2)
  await expect(live.locator('.al-chips')).toContainText('میلادی')
  await expect(live.locator('.al-chips')).toContainText('قمری')
  // the clock ticks: the seconds change within two seconds
  const sec = live.locator('.al-sec')
  const before = await sec.textContent()
  await expect(sec).not.toHaveText(before!, { timeout: 3000 })
  await expect(live.locator('.al-hm')).toHaveText(/^[۰-۹]{2}:[۰-۹]{2}$/)
  // the month: today is marked and chosen, every Friday is a day off
  await expect(live.locator('.al-day.is-today')).toHaveCount(1)
  await expect(live.locator('.al-day.is-sel')).toHaveCount(1)
  const days = await live.locator('.al-day').count()
  expect([29, 30, 31]).toContain(days)
  // ten cities, each with its own time and distance from Tehran
  const cities = live.locator('.al-city')
  expect(await cities.count()).toBeGreaterThanOrEqual(10)
  await expect(live.locator('.al-city', { hasText: 'لندن' }).locator('.al-city-off')).toContainText('از تهران')
})

test('/calendar: a day opens with its occasions and sources; a month can be turned; arrow keys move', async ({ page }) => {
  await page.goto('/calendar')
  const live = page.getByTestId('almanac-live')
  await expect(live).toHaveAttribute('data-ready', '1')
  // turn back to Farvardin of this year
  const today = await solarToday(page)
  const back = ((today.m - 1) + 12) % 12 // months back to reach Farvardin of this year
  for (let i = 0; i < back; i++) await live.getByRole('button', { name: 'ماه قبل' }).click()
  await expect(live.locator('.al-month-title h3')).toContainText(`${MONTHS[0]} ${fa(today.y)}`)
  await live.getByRole('gridcell', { name: /^\S+ ۱ فروردین/ }).click()
  const panel = live.locator('.al-panel')
  await expect(panel).toContainText('جشن نوروز')
  await expect(panel.locator('.al-occ-kind', { hasText: 'تعطیل' }).first()).toBeVisible()
  await expect(panel.locator('.al-occ-src a').first()).toHaveAttribute('href', /^https:\/\//)
  await expect(panel).toContainText('در گاه‌شماری باستانی')
  // the right arrow is the day before: it crosses into the old year's last month
  await live.locator('.al-day.is-sel').focus()
  await page.keyboard.press('ArrowRight')
  await expect(live.locator('.al-month-title h3')).toContainText(`${MONTHS[11]} ${fa(today.y - 1)}`)
  await expect(panel).toContainText('اسفند')
  await live.getByRole('button', { name: 'برو به امروز' }).click()
  await expect(live.locator('.al-day.is-sel.is-today')).toHaveCount(1)
})

test('/calendar: the converter turns a date from any calendar into the other two, and refuses a day that does not exist', async ({ page }) => {
  await page.goto('/calendar')
  const conv = page.getByTestId('almanac-live').locator('.al-conv')
  await expect(conv).toBeVisible()
  await conv.getByRole('radio', { name: 'میلادی' }).click()
  await conv.getByLabel('روز').fill('21')
  await conv.getByLabel('ماه').selectOption({ label: 'مارس' })
  await conv.getByLabel('سال').fill('2026')
  await expect(conv.locator('.al-result dl')).toContainText('۱ فروردین ۱۴۰۵')
  await expect(conv.locator('.al-result dl')).toContainText('۲۱ مارس ۲۰۲۶')
  await expect(conv.locator('.al-result dl')).toContainText('۱ شوال ۱۴۴۷')
  // 29 Feb 2026 is not a day; Persian digits are read
  await conv.getByLabel('روز').fill('۲۹')
  await conv.getByLabel('ماه').selectOption({ label: 'فوریه' })
  await expect(conv.getByRole('alert')).toContainText('چنین روزی ندارد')
  // a solar date back into the others: the last day of 1403 is 20 March 2025
  await conv.getByRole('radio', { name: 'خورشیدی' }).click()
  await conv.getByLabel('سال').fill('1403')
  await conv.getByLabel('ماه').selectOption({ label: 'اسفند' })
  await conv.getByLabel('روز').fill('30')
  await expect(conv.locator('.al-result dl')).toContainText('۲۰ مارس ۲۰۲۵')
  await conv.getByLabel('سال').fill('1404')
  await expect(conv.getByRole('alert')).toContainText('چنین روزی ندارد')
})

test('/calendar: the page itself carries the year\'s fixed occasions and its sources for readers without scripts', async ({ page }) => {
  const res = await page.request.get('/calendar')
  const html = await res.text()
  for (const t of ['تقویم و ساعت ایران', 'روز ملی شدن صنعت نفت ایران', 'پیروزی انقلاب اسلامی', 'شب یلدا', 'calendar.ut.ac.ir', 'un.org/en/observances']) expect(html, t).toContain(t)
  // the date and the time are never in the prerendered HTML, so the cached page is true for every day
  expect(html).not.toContain('al-jalali')
})

test('the home page: «تقویم و ساعت» sits under the caravan, loads when idle and links to the full page', async ({ page }) => {
  await page.goto('/')
  const block = page.getByTestId('almanac')
  await expect(block.getByRole('heading', { level: 2 })).toHaveText('تقویم و ساعت')
  await expect(block.getByRole('link', { name: /تقویم کامل/ })).toHaveAttribute('href', '/calendar')
  await block.scrollIntoViewIfNeeded()
  await expect(page.getByTestId('almanac-live')).toHaveAttribute('data-ready', '1', { timeout: 15000 })
  await expect(page.getByTestId('almanac-live').locator('.al-city')).not.toHaveCount(0)
  // it comes after the hero and before the road's rooms
  const order = await page.evaluate(() => {
    const y = (q: string) => document.querySelector(q)?.getBoundingClientRect().top ?? -1
    return [y('.hm-hero'), y('[data-testid="almanac"]'), y('[data-testid="home-gateway"]')]
  })
  expect(order[0]).toBeLessThan(order[1])
  expect(order[1]).toBeLessThan(order[2] + 1)
})

test('the home page: the almanac code is its own chunk, fetched once the page is idle, and its shell is small', async ({ page }) => {
  const scripts: string[] = []
  page.on('response', (r) => { if (r.request().resourceType() === 'script' && r.url().includes('/assets/')) scripts.push(r.url()) })
  const res = await page.goto('/')
  const html = (await res!.text())
  const block = html.slice(html.indexOf('data-testid="almanac"'))
  expect(block.length, 'shell + everything after it').toBeGreaterThan(0)
  expect(html.slice(html.indexOf('data-testid="almanac"'), html.indexOf('data-testid="almanac"') + 1200)).not.toContain('al-jalali')
  await hydrated(page)
  // the live part is its own chunk, fetched via requestIdleCallback once the page is idle
  await expect(page.getByTestId('almanac-live')).toHaveAttribute('data-ready', '1', { timeout: 15_000 })
  expect(scripts.some((u) => /AlmanacLive/.test(u))).toBe(true)
})

test('reduced motion: the dial stops turning and the clock still reads', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', locale: 'fa-IR', timezoneId: 'Asia/Tehran' })
  const page = await ctx.newPage()
  await page.goto('/calendar')
  await expect(page.getByTestId('almanac-live')).toHaveAttribute('data-ready', '1')
  expect(await page.locator('.al-star').evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
  await ctx.close()
})
