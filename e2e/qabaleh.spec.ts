/* «قباله‌خانه» against the production build: the list with its honest note on where the papyri come from, a case
 * file whose three layers are apart, and its citation with the open scan. */
import { test, expect, hydrated } from './fixtures'

test.describe('qabaleh', () => {
  test('the list: seven files, and the note that they come from Egypt', async ({ page }) => {
    await page.goto('/qabaleh'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('قباله')
    await expect(page.locator('.qb-card')).toHaveCount(7)
    await expect(page.locator('.qb-note')).toContainText('مصرِ هخامنشی')
    await page.getByRole('link', { name: 'قرارداد ازدواج' }).click()
    await expect(page).toHaveURL(/\/qabaleh\/marriage-441$/)
  })

  test('a case file keeps the document, the editor and our reading apart, with lines and a citation', async ({ page }) => {
    await page.goto('/qabaleh/loan-456'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('وام')
    await expect(page.locator('.qb-says')).toContainText('سطر')
    await expect(page.locator('.qb-says')).not.toContainText('خوانش ما')
    await expect(page.locator('.qb-editor')).toContainText('نظر ویراستار است، نه متن سند')
    await expect(page.locator('.qb-ours')).toContainText('خوانش ما')
    await expect(page.locator('.qb-table')).toContainText('۴ شِکل')
    await expect(page.locator('a[href^="https://archive.org/details/aramaicpapyri"]')).toBeVisible()
    await expect(page.getByText('no. 10')).toBeVisible()
    expect((await page.goto('/qabaleh/nope'))?.status()).toBe(404)
  })
})
