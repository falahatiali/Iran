import { test, expect, hydrated } from './fixtures'

/* «برگ امروز». The day is fixed: 12 December 2026 is Saturday 21 Azar 1405 in Tehran, the day the Mashruteh dossier
 * dates the bastinado of the sugar merchants (21 Azar 1284). */
const NOW = Date.UTC(2026, 11, 12, 9, 0)
const BOOK = 'iiraan-leaves'

test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(NOW) })

test('/today: the reader’s own day as one leaf, with its date, sources and our reading kept apart', async ({ page }) => {
  await page.goto('/today')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('برگ امروز')
  const leaf = page.getByTestId('leaf')
  await expect(leaf).toHaveAttribute('data-key', '09-21')
  await expect(leaf.locator('.lf-num')).toHaveText('۲۱')
  await expect(leaf.locator('.lf-weekday')).toHaveText('شنبه')
  await expect(leaf.locator('.lf-month')).toContainText('آذر ۱۴۰۵')
  await expect(leaf.locator('.lf-greg')).toHaveText('۱۲ دسامبر')
  await expect(leaf.locator('.lf-date')).toHaveText('۲۱ آذر ۱۲۸۴ · ۱۲۱ سال پیش')
  await expect(leaf.locator('.lf-title')).toContainText('بازار تهران بسته شد')
  await expect(leaf.getByLabel('نگاه ما')).toBeVisible()
  await expect(leaf.locator('.lf-src li').first()).toBeAttached()
  await expect(leaf.locator('.lf-go')).toHaveAttribute('href', '/event/mashruteh')
  // the rest of the day, each with its year, and the way to the whole list
  await expect(leaf.locator('.lf-also li').first()).toBeVisible()
  await expect(leaf.locator('.lf-also li', { hasText: 'نبرد نینوا' })).toContainText('۶۲۷ م')
  await expect(leaf.locator('.lf-all')).toHaveAttribute('href', '/birthday/09-21')
  // yesterday is open, tomorrow is sealed
  await expect(page.getByRole('link', { name: /برگ دیروز/ })).toHaveAttribute('href', '/today/09-20')
  await expect(page.getByTestId('leaf-sealed')).toContainText('فردا باز می‌شود')
  await expect(page.getByRole('link', { name: /برگ فردا/ })).toHaveCount(0)
  // the back of the leaf: the bayt of the day and the day's games
  await expect(page.locator('.daily-verse.is-bayt .daily-mesras')).toBeVisible()
  await expect(page.locator('.lf-doors').getByRole('link', { name: /چیستان امروز/ })).toHaveAttribute('href', '/chistan')
  await expect(page.locator('.lf-doors').getByRole('link', { name: /آزمونک روز/ })).toHaveAttribute('href', '/quiz')
})

test('a leaf of another day is a page of its own, in the prerendered HTML, and leads to both neighbours', async ({ page, request }) => {
  const html = await (await request.get('/today/10-08')).text()
  expect(html).toContain('مظفرالدین‌شاه قانون اساسی را امضا کرد')
  expect(html).toMatch(/<title>برگ ۸ دی: /)
  expect(html).toContain('rel="canonical" href="https://iiraan.com/today/10-08"')
  await page.goto('/today/10-08')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('مظفرالدین‌شاه قانون اساسی را امضا کرد')
  await expect(page.locator('.lf-weekday')).toHaveCount(0)
  await expect(page.locator('.lf-top-line').getByRole('link', { name: 'برگ امروز' })).toHaveAttribute('href', '/today')
  await expect(page.getByRole('link', { name: /برگ دیروز/ })).toHaveAttribute('href', '/today/10-07')
  await expect(page.getByRole('link', { name: /برگ فردا/ })).toHaveAttribute('href', '/today/10-09')
  // a day whose lead is a Wikidata item says so with its sources, and links out
  await page.goto('/today/09-22')
  await hydrated(page)
  const leaf = page.getByTestId('leaf')
  await expect(leaf).toHaveAttribute('data-own', 'false')
  await expect(leaf.locator('.lf-src li a').first()).toHaveAttribute('href', /wikipedia\.org/)
  await expect(leaf.locator('.lf-go')).toHaveAttribute('target', '_blank')
  expect((await request.get('/today/13-01')).status()).toBe(404)
  expect((await request.get('/today/07-31')).status()).toBe(404)
})

test('a leaf that was read stays in the reader’s book, in this browser', async ({ page }) => {
  await page.goto('/today')
  await hydrated(page)
  await expect(page.getByTestId('leaf-book-line')).toContainText('هر برگی که بخوانی در دفترت می‌ماند')
  await expect.poll(() => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null')?.read?.['09-21'], BOOK), { timeout: 10_000 }).toBe('2026-12-12')
  await expect(page.getByTestId('leaf-book-line')).toContainText('۱ برگ خوانده‌ای')
  // two more days, read on the two days before: a run of three
  await page.evaluate((k) => localStorage.setItem(k, JSON.stringify({ v: 1, read: { '09-21': '2026-12-12', '09-20': '2026-12-11', '03-05': '2026-12-10' } })), BOOK)
  await page.getByTestId('leaf-book-line').getByRole('link', { name: 'دفتر برگ‌های من' }).click()
  await expect(page).toHaveURL(/\/today\/daftar$/)
  const book = page.getByTestId('leaf-book')
  await expect(book).toHaveAttribute('data-ready', 'true')
  await expect(book.locator('.lf-book-sum')).toContainText('۳ برگ از ۳۶۶ برگ را خوانده‌ای، ۳ روز پیاپی')
  await expect(book.locator('.lf-day[data-state="today"]')).toHaveAttribute('href', '/today')
  await expect(book.locator('a.lf-day[href="/today/09-20"]')).toHaveAttribute('data-read', 'true')
  await expect(book.locator('a.lf-day[href="/today/03-05"]')).toHaveAttribute('data-read', 'true')
  await expect(book.locator('a.lf-day[href="/today/03-06"]')).toHaveAttribute('data-read', 'false')
  // the days still ahead this year are shown, not offered
  await expect(book.locator('a.lf-day[href="/today/09-22"]')).toHaveCount(0)
  await expect(book.locator('.lf-day[data-state="ahead"]').first()).toHaveText('۲۲')
  await expect(book.locator('.lf-month-row').nth(8).locator('.lf-month-name')).toContainText('۲ از ۳۰')
  expect(await page.locator('meta[name="robots"]').getAttribute('content')).toContain('noindex')
})
