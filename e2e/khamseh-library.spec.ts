import { test, expect, hydrated } from './fixtures'

test.describe('Nezami Khamseh library & Focus Book-Reader', () => {
  test('the library hall lists Khamseh of Nezami as a ready book with its link', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library')
    await hydrated(page)

    const khamsehCard = page.locator('a.lib-cat', { hasText: 'خمسهٔ نظامی' })
    await expect(khamsehCard).toBeVisible()
    await expect(khamsehCard).toHaveAttribute('href', '/library/khamseh')

    expect(errors).toEqual([])
  })

  test('Khamseh landing page renders all 5 Ganj (6 parts), famous stories and search', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/khamseh')
    await hydrated(page)

    await expect(page.getByRole('heading', { name: 'خمسهٔ نظامی', exact: true })).toBeVisible()
    await expect(page.getByText('۳۷۸ فصل و داستان')).toBeVisible()

    // Switch to Khosrow o Shirin tab and search
    await page.getByRole('tab', { name: /خسرو و شیرین/ }).click()
    await expect(page.locator('.rm-list').getByText(/دیدن خسرو شیرین را در چشمه‌سار/)).toBeVisible()

    const search = page.getByLabel('جست‌وجو در بخش‌های خمسهٔ نظامی')
    await search.fill('پیرزن')
    await page.getByRole('tab', { name: /همهٔ ۵ گنج/ }).click()
    await expect(page.locator('.rm-list').getByText(/پیرزن با سلطان سنجر/)).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })

  test('Khamseh Focus Book-Reader opens couplet-by-couplet with meaning, glossary & navigation', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    await page.goto('/library/khamseh/ganj/1/section/1?focus=1')
    await hydrated(page)

    const room = page.getByRole('dialog', { name: /کتاب‌خوان خمسهٔ نظامی/ })
    await expect(room).toBeVisible()

    await expect(room.locator('.shr-bayt.is-cur')).toContainText('بسم‌الله الرحمن الرحیم')
    await expect(room.getByText(/معنی.*گنجور/)).toBeVisible()

    await room.getByRole('button', { name: 'بیت بعدی' }).click()
    await expect(room.locator('.shr-pos')).toContainText('بیت ۲ از')

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)
    expect(overflow).toBe(false)
    expect(errors).toEqual([])
  })
})
