/* «خط‌خوان» against the production build: a real manuscript line with its credit, a wrong try, a word at a time, the
 * modern text, a right answer typed back, and a line of an earlier day. */
import { test, expect, hydrated } from './fixtures'

test.describe('khat khan', () => {
  test('read the line of the day: wrong, word by word, the modern text, right', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-03T12:00:00'))
    await page.goto('/khat-khan'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('خط قدیمی')
    const img = page.locator('.kk-fig img')
    await expect(img).toBeVisible()
    expect(await img.evaluate((e: HTMLImageElement) => e.naturalWidth)).toBeGreaterThan(300)
    await expect(page.locator('.kk-fig figcaption')).toContainText('MS Or 404')
    await expect(page.locator('.kk-fig figcaption a[href^="https://commons.wikimedia.org/"]')).toBeVisible()

    await page.getByLabel('آنچه می‌خوانی را اینجا بنویس').fill('چیزی کاملاً دیگر')
    await page.getByRole('button', { name: 'بررسی کن' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'هنوز نه' })).toBeVisible()
    await expect(page.locator('.kk-modern')).toHaveCount(0)

    await page.getByRole('button', { name: 'کلمهٔ بعدی را نشان بده' }).click()
    const first = (await page.locator('.kk-words').innerText()).replace('…', '').trim()
    expect(first.length).toBeGreaterThan(1)

    await page.getByRole('button', { name: 'متن امروزی را نشان بده' }).click()
    const verse = (await page.locator('.kk-modern p').first().innerText()).trim()
    await page.getByRole('button', { name: 'متن امروزی را پنهان کن' }).click()
    await expect(page.locator('.kk-modern')).toHaveCount(0)

    // typed back with the spacing and marks of an ordinary keyboard
    await page.getByLabel('آنچه می‌خوانی را اینجا بنویس').fill(verse.replace(/[،‌]/g, ' '))
    await page.getByRole('button', { name: 'بررسی کن' }).click()
    await expect(page.getByRole('status').filter({ hasText: 'درست خواندی' })).toBeVisible()
    await expect(page.getByText('تا یک دقیقه پیش نمی‌توانستی این خط را بخوانی')).toBeVisible()

    // an earlier day is one tap away
    await page.getByRole('navigation', { name: 'خط‌های روزهای پیش' }).getByRole('button').nth(1).click()
    await expect(page.getByRole('heading', { level: 2, name: /یک خط از روزهای پیش/ })).toBeVisible()
  })
})
