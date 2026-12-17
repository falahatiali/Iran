/* «کارنامهٔ سال» against the production build: an empty year, a year counted from what the browser keeps, the
 * card, a report someone sent, and what is refused. */
import { test, expect, hydrated } from './fixtures'

// 1405 runs from 21 March 2026; these are all inside it and before the day the tests run on
const seed = () => {
  const at = (iso: string) => Date.parse(iso)
  localStorage.setItem('iiraan-progress:passport', JSON.stringify({ v: 1, stamps: {
    'dynasty:safavids': at('2026-04-02T10:00:00Z'), 'dynasty:achaemenids': at('2026-05-02T10:00:00Z'),
    'figure:nader': at('2026-05-03T10:00:00Z'), quiz: at('2026-05-04T10:00:00Z'),
    'dynasty:sasanians': at('2025-11-02T10:00:00Z'),
    // not a dynasty of the site: never counted
    'dynasty:atlantis': at('2026-04-02T10:00:00Z'),
  } }))
  localStorage.setItem('iiraan-progress:reading', JSON.stringify({ v: 1, recent: [], seen: {
    '/dynasty/safavids': { at: at('2026-04-02T10:00:00Z'), pct: 0.9, title: 'صفویان' },
    '/cylinder': { at: at('2026-05-05T10:00:00Z'), pct: 0.1, title: 'استوانهٔ کوروش' },
  } }))
  localStorage.setItem('ih_quiz_v1', JSON.stringify({ days: { '2026-05-04': { choice: 1, correct: true }, '2026-05-05': { choice: 0, correct: false } } }))
}

test('a reader with nothing yet sees an honest empty report and where to start', async ({ page }) => {
  await page.goto('/year')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/^کارنامهٔ ۱۴۰[۵-۹] تو$/)
  await expect(page.locator('.yr-title')).toHaveText('«تازه‌رسیده»')
  await expect(page.locator('.yr-tiles')).toHaveCount(0)
  await expect(page.locator('.yr-root')).toContainText('هنوز چیزی برای این سال ثبت نشده')
  await expect(page.getByRole('heading', { name: 'از کجا شروع کنم؟' })).toBeVisible()
  await expect(page.locator('.yr-next a').first()).toHaveAttribute('href', '/passport')
})

test('a year is counted from what the browser keeps, and goes out as a card with numbers only', async ({ page, request }) => {
  await page.addInitScript(seed)
  await page.goto('/year')
  await hydrated(page)
  // two years have something; the report opens on this one
  await expect(page.getByRole('tab')).toHaveText(['۱۴۰۵', '۱۴۰۴'])
  const tiles = page.locator('.yr-tiles div')
  await expect(tiles).toHaveText(['۲دودمان', '۱فرمانروا', '۱صفحهٔ خوانده', '۱آزمونک درست', '۵روز با تاریخ ایران'])
  await expect(page.locator('.yr-title')).toHaveText('«رهگذر»')
  await expect(page.locator('.yr-month')).toHaveText('پرکارترین ماه تو: اردیبهشت')
  await expect(page.locator('.yr-root')).toContainText('نخستین مُهر امسال: صفویان، ۱۳ فروردین.')
  await expect(page.locator('.yr-chips a', { hasText: 'هخامنشیان' })).toHaveAttribute('href', '/dynasty/achaemenids')
  await expect(page.locator('.yr-pages a')).toHaveText(['صفویان'])

  // the card and the link carry the numbers and the typed name, nothing else
  await page.getByLabel('نام روی کارت').fill('سارا')
  const card = page.locator('img.sc-card')
  await expect(card).toBeVisible()
  const png = await request.get(`/card/year/1405.2.1.1.1.0.5.2/story?n=${encodeURIComponent('سارا')}`)
  expect(png.status()).toBe(200)
  expect(png.headers()['content-type']).toBe('image/png')

  // the year before
  await page.getByRole('tab', { name: '۱۴۰۴' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('کارنامهٔ ۱۴۰۴ تو')
  await expect(tiles).toHaveText(['۱دودمان', '۱روز با تاریخ ایران'])
})

test('a report someone sent shows their numbers and the way to one\'s own; a bad code is not a page', async ({ page, request }) => {
  await page.goto(`/year/r/1405.12.34.86.45.20.80.7?n=${encodeURIComponent('سارا')}`)
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('کارنامهٔ ۱۴۰۵ سارا')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/card\/year\/1405\.12\.34\.86\.45\.20\.80\.7\/wide\?n=/)
  await expect(page.locator('.yr-title')).toHaveText('«کاروانی»')
  await expect(page.locator('.yr-tiles div')).toHaveCount(6)
  await expect(page.locator('.yr-month')).toHaveText('پرکارترین ماه: مهر')
  await expect(page.getByRole('link', { name: 'کارنامهٔ خودم را ببینم' })).toHaveAttribute('href', '/year')

  expect((await request.get('/year/r/1405.12.34')).status()).toBe(404)
  expect((await request.get('/year/r/1405.12.34.86.45.20.80.13')).status()).toBe(404)
  expect((await request.get('/card/year/1405.12.34.86.45.20.80.7/huge')).status()).toBe(404)
  expect((await request.get('/card/year/1405.999.34.86.45.20.80.7/post')).status()).toBe(404)
})
