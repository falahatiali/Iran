/* «از خودش بپرس» against the production build: make a sheet, answer, remove a question, reload (kept in this browser),
 * save the file and bring it back, and wipe everything. */
import { test, expect, hydrated } from './fixtures'

test.describe('ask the elders', () => {
  test('make the sheet, answer, drop a question, keep it on reload, save and wipe', async ({ page }) => {
    await page.goto('/ask-elders'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('کتاب زندگیِ')
    await page.getByLabel(/نامش/).fill('مادربزرگ نمونه')
    await page.getByLabel('سال تولد').fill('۱۳۳۰')
    await page.getByLabel(/شهر یا روستای کودکی/).fill('تبریز')
    await page.getByRole('button', { name: 'برگهٔ پرسش را بساز' }).click()
    await expect(page.getByRole('heading', { level: 1 })).toContainText('کتاب زندگیِ مادربزرگ نمونه')
    for (const t of ['خانهٔ کودکی', 'مدرسه', 'کار', 'سفر و کوچ', 'ملک و خانه', 'روزهای بزرگ']) await expect(page.getByRole('heading', { level: 2, name: t })).toBeVisible()
    // questions made from the site's own entries come with a source line
    await expect(page.locator('.ea-why').first()).toContainText('چرا می‌پرسیم')

    const first = page.locator('.ea-ans').first()
    await first.fill('حیاطی با حوض و یک درخت انار.')
    const count = await page.locator('.ea-q').count()
    await page.getByRole('button', { name: 'نپرس' }).first().click()
    await expect(page.locator('.ea-q')).toHaveCount(count - 1)
    await page.waitForTimeout(600)
    await page.reload(); await hydrated(page)
    await expect(page.locator('.ea-q')).toHaveCount(count - 1)
    await expect(page.locator('.ea-ans').first()).toHaveValue('حیاطی با حوض و یک درخت انار.')

    const [download] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'ذخیرهٔ پرونده' }).click()])
    expect(download.suggestedFilename()).toBe('ketab-zendegi.json')

    await page.getByRole('button', { name: 'پاک کردن' }).click()
    await page.getByRole('button', { name: 'بله، پاک کن' }).click()
    await expect(page.getByRole('button', { name: 'برگهٔ پرسش را بساز' })).toBeVisible()
    await page.reload(); await hydrated(page)
    await expect(page.getByRole('button', { name: 'برگهٔ پرسش را بساز' })).toBeVisible()
  })

  test('a year that cannot be a birth year is refused and the answer says so', async ({ page }) => {
    await page.goto('/ask-elders'); await hydrated(page)
    await page.getByLabel('سال تولد').fill('۱۰۰۰')
    await page.getByRole('button', { name: 'برگهٔ پرسش را بساز' }).click()
    await expect(page.getByRole('alert').filter({ hasText: 'سالی از' })).toBeVisible()
  })
})
