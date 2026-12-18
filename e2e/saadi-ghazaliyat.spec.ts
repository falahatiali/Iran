/* Saadi's Divan & Ghazaliyat: bookshelf presence, full 637-ghazal index & search,
 * and Focus Book-Reader (couplet-by-couplet with side meaning, glossary & prosody panel). */
import { test, expect, hydrated } from './fixtures'

test.describe('Saadi Ghazaliyat library & focus reader', () => {
  test('appears on the library bookshelf and catalogue and links to /library/ghazaliyat', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library')
    await hydrated(page)

    const card = page.locator('a.lib-cat', { hasText: 'غزلیات سعدی' })
    await expect(card).toBeVisible()
    await expect(card).toHaveAttribute('href', '/library/ghazaliyat')

    await card.click()
    await expect(page).toHaveURL(/\/library\/ghazaliyat$/)
    await expect(page.getByRole('heading', { name: 'دیوان و غزلیات سعدی' })).toBeVisible()
    expect(errors).toEqual([])
  })

  test('landing page searches and filters across all 637 ghazals with zero horizontal overflow', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/ghazaliyat')
    await hydrated(page)

    await expect(page.getByText('۶۳۷ غزل کامل')).toBeVisible()
    await expect(page.getByText('۶٬۲۹۳ بیت با معنی بیت‌به‌بیت')).toBeVisible()

    const search = page.getByLabel('جست‌وجو در غزلیات سعدی')
    await search.fill('ساربان')
    await expect(page.locator('.sg-list').getByText('ای ساربان! آهسته رو کآرام جانم می‌رود')).toBeVisible()

    await search.fill('371')
    await expect(page.locator('.sg-list').getByText('من از آن روز که در بند توام آزادم')).toBeVisible()

    await search.fill('')
    await page.getByRole('button', { name: /الف.*۲۴/ }).click()
    await expect(page.getByText('نمایش ۲۴ از ۲۴ غزل')).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('focus book-reader opens couplet-by-couplet with side meaning, glossary & navigation', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/ghazaliyat/ghazal/1')
    await hydrated(page)

    await page.getByRole('button', { name: /ورود به حالت فوکوس|خواندن از بیت اول/ }).click()
    const room = page.getByRole('dialog', { name: /کتاب‌خوان غزلیات سعدی/ })
    await expect(room).toBeVisible()

    // Couplet 1 in focus & side margin meaning + glossary
    await expect(room.locator('.shr-row[data-cur="true"]')).toContainText('اوّلِ دفتر به نام ایزدِ دانا')
    await expect(room.getByText('معنی بیت')).toBeVisible()
    await expect(room.getByText(/اول دفتر را با نام پروردگار/)).toBeVisible()
    await expect(room.getByText('واژه‌نامه و تلمیحات بیت')).toBeVisible()
    await expect(room.getByText('وزن و هنر بیت')).toBeVisible()

    // Move to couplet 2 and back
    await room.getByRole('button', { name: 'بیت بعد' }).click()
    await expect(room.locator('.shr-count')).toHaveText('بیت ۲ از ۱۴')
    await room.getByRole('button', { name: 'بیت پیشین' }).click()
    await expect(room.locator('.shr-count')).toHaveText('بیت ۱ از ۱۴')

    // Open index drawer and verify 637-ghazal search tab
    await room.getByRole('button', { name: 'فهرست و جست‌وجو' }).click()
    await room.getByRole('tab', { name: '۶۳۷ غزل' }).click()
    await room.getByLabel('جست‌وجو در ۶۳۷ غزل سعدی').fill('268')
    await expect(room.getByRole('button', { name: /غزل ۲۶۸.*ای ساربان/ })).toBeVisible()

    // Close panel and close reader
    await page.keyboard.press('Escape')
    await page.keyboard.press('Escape')
    await expect(room).toHaveCount(0)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('?focus=1 opens directly in focus mode', async ({ page }) => {
    await page.goto('/library/ghazaliyat/ghazal/268?focus=1')
    await hydrated(page)
    const room = page.getByRole('dialog', { name: /کتاب‌خوان غزلیات سعدی/ })
    await expect(room).toBeVisible()
    await expect(room.locator('.shr-row[data-cur="true"]')).toContainText('ای ساربان! آهسته رو کآرام جانم می‌رود')
  })
})
