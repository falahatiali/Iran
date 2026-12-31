/* «طومار خاندان» against the production build: add people, parent links, the history column beside a birth year,
 * and that the family stays in this browser (reload keeps it, clearing removes it). */
import { test, expect, hydrated } from './fixtures'

test.describe('family scroll', () => {
  test('add a parent and a child; the scroll shows both and the ruler of the birth year', async ({ page }) => {
    await page.goto('/family-scroll'); await hydrated(page)
    await page.getByLabel('نام', { exact: true }).fill('رضا')
    await page.getByLabel('سال تولد (شمسی)').fill('1300')
    await page.getByRole('button', { name: 'به طومار بیفزا' }).click()
    await page.getByLabel('نام', { exact: true }).fill('مریم')
    await page.getByLabel('سال تولد (شمسی)').fill('1330')
    await page.getByLabel('پدر یا مادر (اگر در طومار هست)').selectOption({ index: 1 })
    await page.getByRole('button', { name: 'به طومار بیفزا' }).click()
    const svg = page.locator('svg.fs-svg')
    await expect(svg).toContainText('رضا'); await expect(svg).toContainText('مریم')
    await expect(svg.locator('path')).toHaveCount(1)
    await expect(svg.locator('a').first()).toBeVisible()
    await page.reload(); await hydrated(page)
    await expect(page.locator('svg.fs-svg')).toContainText('مریم')
    await page.getByRole('button', { name: 'پاک کردن همه' }).click()
    await page.getByRole('button', { name: 'بله، همه را پاک کن' }).click()
    await expect(page.locator('svg.fs-svg')).toHaveCount(0)
  })
  test('a death year before the birth is refused', async ({ page }) => {
    await page.goto('/family-scroll'); await hydrated(page)
    await page.getByLabel('نام', { exact: true }).fill('آزاده')
    await page.getByLabel('سال تولد (شمسی)').fill('1350')
    await page.getByLabel('سال درگذشت (اگر هست)').fill('1340')
    await expect(page.getByRole('button', { name: 'به طومار بیفزا' })).toBeDisabled()
  })
})
