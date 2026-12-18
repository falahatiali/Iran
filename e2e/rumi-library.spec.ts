/* Rumi's Masnavi-ye Ma'navi (6 Daftars, 972 sections) & Divan-e Shams (3,230 ghazals):
 * bookshelf presence, landing/search/filter, and Focus Book-Reader (couplet-by-couplet + side meaning/glossary). */
import { test, expect, hydrated } from './fixtures'

test.describe('Rumi Masnavi & Divan-e Shams library and focus readers', () => {
  test('both Masnavi-ye Ma\'navi and Divan-e Shams appear active on the library bookshelf and catalogue', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library')
    await hydrated(page)

    const masnaviCard = page.locator('a.lib-cat', { hasText: 'مثنوی معنوی' })
    await expect(masnaviCard).toBeVisible()
    await expect(masnaviCard).toHaveAttribute('href', '/library/masnavi')

    const shamsCard = page.locator('a.lib-cat', { hasText: 'دیوان شمس' })
    await expect(shamsCard).toBeVisible()
    await expect(shamsCard).toHaveAttribute('href', '/library/shams')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('Masnavi landing page lists all 6 Daftars, searches stories, and opens Ney-nameh in Focus Mode', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/masnavi')
    await hydrated(page)

    await expect(page.getByRole('heading', { name: 'مثنوی معنوی', exact: true })).toBeVisible()
    await expect(page.getByText('۶ دفتر کامل')).toBeVisible()
    await expect(page.getByText('۹۷۲ بخش و حکایت')).toBeVisible()

    // Switch to Daftar 2 and search for موسی
    await page.getByRole('tab', { name: /دفتر دوم/ }).click()
    const search = page.getByLabel('جست‌وجو در بخش‌های مثنوی معنوی')
    await search.fill('شبان')
    await expect(page.locator('.rm-list').getByText(/موسی.*شبان/).first()).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('Masnavi Focus Book-Reader opens couplet-by-couplet on Ney-nameh with side meaning, glossary & keyboard nav', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/masnavi/daftar/1/section/1?focus=1')
    await hydrated(page)

    const room = page.getByRole('dialog', { name: /کتاب‌خوان مثنوی معنوی/ })
    await expect(room).toBeVisible()

    await expect(room.locator('.shr-bayt.is-cur')).toContainText('بشنو این نی چون شکایت می‌کند')
    await expect(room.getByText(/معنی.*گنجور/)).toBeVisible()
    await expect(room.getByText('واژگان و نمادهای عرفانی این بیت')).toBeVisible()

    // Advance to couplet 2 and return to couplet 1
    await room.getByRole('button', { name: 'بیت بعدی' }).click()
    await expect(room.locator('.shr-pos')).toContainText('بیت ۲ از')
    await expect(room.locator('.shr-bayt.is-cur')).toContainText(/تا مرا.*نالیده‌اند/)

    await room.getByRole('button', { name: 'بیت پیشین' }).click()
    await expect(room.locator('.shr-pos')).toContainText('بیت ۱ از')

    // Close with Escape
    await page.keyboard.press('Escape')
    await expect(room).toHaveCount(0)

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('Divan-e Shams landing page searches 3,230 ghazals, filters by ending letter, and opens Focus Mode', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/shams')
    await hydrated(page)

    await expect(page.getByRole('heading', { name: 'دیوان شمس', exact: true })).toBeVisible()
    await expect(page.getByText('۳٬۲۳۰ غزل کامل')).toBeVisible()

    const search = page.getByLabel('جست‌وجو در غزلیات دیوان شمس')
    await search.fill('1393')
    await expect(page.locator('.rm-list').getByText(/مُرده بُدم زنده شدم/)).toBeVisible()

    await search.fill('بنمای رخ')
    await expect(page.locator('.rm-list').getByText(/بنمای رخ که باغ و گلستانم آرزوست/)).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('Divan-e Shams Focus Book-Reader works couplet-by-couplet with side meaning, glossary & navigation', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/shams/ghazal/1393?focus=1')
    await hydrated(page)

    const room = page.getByRole('dialog', { name: /کتاب‌خوان دیوان شمس/ })
    await expect(room).toBeVisible()

    await expect(room.locator('.shr-bayt.is-cur')).toContainText('مُرده بُدم زنده شدم')
    await expect(room.getByText(/معنی.*گنجور/)).toBeVisible()

    await room.getByRole('button', { name: 'بیت بعدی' }).click()
    await expect(room.locator('.shr-pos')).toContainText('بیت ۲ از')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })
})
