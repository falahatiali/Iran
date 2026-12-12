/* «نشان‌های دودمانی» for a reader without an account: the hall shows every medal dark, the pages are there, and the
 * reader's own reading shows only as «ready for you» (medals are for readers who sign up). */
import { expect, hydrated, progress, test } from './fixtures'

test.beforeEach(async ({ page }) => { await page.goto('/') })

test('the hall lists forty-nine medals in time order, all closed for a guest, and asks them to sign up', async ({ page }) => {
  await page.goto('/medals')
  await hydrated(page)
  const cards = page.locator('.mh-card')
  await expect(cards).toHaveCount(49)
  expect(await cards.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.grade))).toEqual(Array(49).fill('0'))
  const ids = await cards.evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset.medal))
  expect(ids.slice(0, 2)).toEqual(['grand-ferdowsi', 'grand-cyrus'])
  expect(ids.indexOf('elam')).toBeLessThan(ids.indexOf('achaemenids'))
  expect(ids.indexOf('achaemenids')).toBeLessThan(ids.indexOf('sasanians'))
  expect(ids.indexOf('sasanians')).toBeLessThan(ids.indexOf('safavids'))
  await expect(page.getByTestId('medals-panel')).toContainText('نشان فقط به خوانندگان ثبت‌نام‌کرده می‌رسد')
  await expect(page.getByRole('link', { name: 'ثبت‌نام کن' })).toHaveAttribute('href', '/account/register')
})

test('reading shows as «ready for you» to a guest, and nothing is awarded', async ({ page }) => {
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:elam': Date.now(), 'dynasty:medes': Date.now() } })
  await page.goto('/medals')
  await hydrated(page)
  await expect(page.getByTestId('medals-panel')).toContainText('۲نشان آمادهٔ توست')
  await expect(page.locator('.mh-card[data-medal="elam"]')).toContainText('آمادهٔ توست')
  await expect(page.locator('.mh-card[data-medal="elam"]')).toHaveAttribute('data-grade', '0')
  await expect(page.getByTestId('medal-ceremony')).toHaveCount(0)
})

test('a medal page names the real thing, the three grades and the rulers to read; neighbours chain on', async ({ page }) => {
  await page.goto('/medals')
  await page.locator('.mh-card[data-medal="achaemenids"]').click()
  await expect(page).toHaveURL(/\/medals\/achaemenids$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('نشان پارسه')
  await expect(page.getByText('گل دوازده‌پر')).toBeVisible()
  await expect(page.locator('.mp-grade')).toHaveCount(3)
  await expect(page.locator('.mp-grade').nth(1)).toContainText('پروندهٔ ۶ فرمانروای آن')
  await expect(page.locator('.mp-grade').nth(2)).toContainText('پروندهٔ ۱۲ فرمانروای آن')
  await expect(page.locator('.mp-ruler').first().locator('a')).toHaveAttribute('href', /^\/king\//)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await page.getByRole('link', { name: /نشان سلوکی|نشان لنگر/ }).click()
  await expect(page).toHaveURL(/\/medals\/seleucids$/)
})

test('an unknown medal is a 404', async ({ page }) => {
  const r = await page.goto('/medals/nobody')
  expect(r?.status()).toBe(404)
})

test('the hall is in the sitemap, the single medal pages are not', async ({ request }) => {
  const pages = await (await request.get('/sitemap-pages.xml')).text()
  expect(pages).toContain('/medals<')
  expect(pages).not.toContain('/medals/')
})

test('a medal page opened directly hydrates cleanly, with its neighbours in time', async ({ page, errors }) => {
  await page.goto('/medals/medes')
  await hydrated(page)
  await expect(page.locator('.mp-chain a')).toHaveText(['› نشان چغازنبیل', 'نشان پارسه ‹'])
  await page.goto('/medals/grand-cyrus')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('نشان کوروش')
  await expect(page.locator('.mp-chain a')).toHaveText(['› نشان فردوسی'])
  expect(errors).toEqual([])
})
