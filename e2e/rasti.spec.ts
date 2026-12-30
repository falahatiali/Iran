/* «راستش را بگو» against the production build: a pasted known sentence finds its entry, an unknown one is
 * answered with «not checked yet» and no verdict, an entry page shows its sources and its card, and the card is an image. */
import { test, expect, hydrated } from './fixtures'

test.describe('rasti', () => {
  test('a known sentence finds its verdict; an unknown one gets no verdict at all', async ({ page }) => {
    await page.goto('/rasti'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('از کیست')
    const box = page.getByLabel('جمله را اینجا بچسبان')
    await box.fill('بنی آدم اعضای یکدیگرند که در آفرینش ز یک گوهرند')
    await page.getByRole('button', { name: 'وارسی کن' }).click()
    const res = page.locator('.rs-result')
    await expect(res.locator('.rs-badge')).toHaveText('مستند')
    await expect(res).toContainText('سعدی')

    await box.fill('این جمله را هیچ‌کس هرگز در هیچ کتابی ننوشته است و ساختگی است')
    await page.getByRole('button', { name: 'وارسی کن' }).click()
    await expect(res).toContainText('این جمله را هنوز بررسی نکرده‌ایم')
    await expect(res.locator('.rs-badge')).toHaveCount(0)
  })

  test('an entry page: verdict, what was searched, sources, and a card that is an image', async ({ page, request }) => {
    await page.goto('/rasti/ferdowsi-iran-nabashad'); await hydrated(page)
    await expect(page.locator('.rs-badge')).toHaveText('سند کافی پیدا نشد')
    await expect(page.getByRole('heading', { name: 'آنچه گشته‌ایم' })).toBeVisible()
    await expect(page.getByText('در همین مجموعهٔ آثار یافت نشد.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'منبع‌ها' })).toBeVisible()
    const res = await request.get('/card/rasti/ferdowsi-iran-nabashad/wide')
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toContain('image/png')
    expect((await request.get('/card/rasti/no-such-entry/wide')).status()).toBe(404)
  })

  test('an entry page opens straight from a search-engine link and an unknown id is a 404', async ({ page }) => {
    const r = await page.goto('/rasti/cyrus-tomb')
    expect(r?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('ای مرد')
    const bad = await page.goto('/rasti/nope')
    expect(bad?.status()).toBe(404)
  })
})
