/* A Shahnameh story page: one centred reading column with the painting beside the title, the section chips,
 * the characters' hall and the map of all stories (no side rails, no drawers). */
import { test, expect, hydrated } from './fixtures'

test.describe('Shahnameh story page', () => {
  test('hero, section chips, characters and the map of stories', async ({ page }) => {
    await page.goto('/shahnameh/manuchehr')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1, name: 'منوچهر' })).toBeVisible()
    await expect(page.getByRole('button', { name: /بزرگ کردن نگارهٔ/ })).toBeVisible()

    // the old side rails and phone drawers are gone
    await expect(page.getByRole('button', { name: 'نقشه و داستان‌ها' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'شخصیت و نگاره' })).toHaveCount(0)

    // section chips jump to their section
    const chips = page.getByRole('navigation', { name: 'بخش‌های این داستان' })
    await expect(chips.getByRole('link')).toHaveCount(2)
    await chips.getByRole('link', { name: /راه فریدون/ }).click()
    await expect(page).toHaveURL(/#/)
    await expect(page.getByRole('heading', { level: 2, name: 'راه فریدون' })).toBeVisible()

    // the characters' hall
    const hall = page.getByRole('heading', { level: 2, name: 'چه کسانی در این داستان‌اند؟' })
    await hall.scrollIntoViewIfNeeded()
    await expect(page.locator('.shn-cast-card')).not.toHaveCount(0)
    await expect(page.locator('.shn-cast-name', { hasText: 'فریدون' })).toBeVisible()

    // the map lists every story and marks this one
    const map = page.getByRole('region', { name: 'نقشهٔ خواندن شاهنامه' })
    await map.scrollIntoViewIfNeeded()
    await expect(map.getByRole('link')).toHaveCount(18)
    await expect(map.locator('[aria-current="page"]')).toHaveText('منوچهر')
    await map.getByRole('link', { name: 'سیاوش' }).click()
    await expect(page).toHaveURL(/\/shahnameh\/siyavash/)
  })

  test('the poem tab still opens the book reader', async ({ page }) => {
    await page.goto('/shahnameh/manuchehr?view=poem')
    await hydrated(page)
    await page.getByRole('button', { name: 'شروع خواندن' }).click()
    await expect(page.getByRole('dialog', { name: /کتاب‌خوان شاهنامه/ })).toBeVisible()
  })
})
