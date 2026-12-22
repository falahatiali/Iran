import { expect, test } from '@playwright/test'
import { hydrated } from './fixtures'

test.describe('Interactive Wave 3 (/cuisine, /ancient-games, /myths)', () => {
  test('/cuisine: filters, ingredient SVG map, recipe accordion, zero overflow & console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(String(e)))

    await page.goto('/cuisine')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1, name: /سفره و آشپزخانهٔ تاریخ ایران/ })).toBeVisible()

    // Select an ingredient on the SVG map / chips
    await page.getByRole('button', { name: 'زعفران خراسان' }).first().click()
    await expect(page.getByText(/Saffron/)).toBeVisible()

    // Clear ingredient filter and filter by Safavid era
    await page.getByRole('button', { name: 'پاک‌کردن فیلتر مادهٔ غذایی' }).click()
    await page.getByRole('button', { name: 'رساله‌های صفوی' }).click()
    await expect(page.getByRole('heading', { name: 'خورش فسنجان' })).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    expect(errors).toEqual([])
  })

  test('/ancient-games: 58-holes roll, Shatranj puzzle tab, Nard lab tab, zero overflow & console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(String(e)))

    await page.goto('/ancient-games')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1, name: /بازی‌های کهن ایران در مرورگر/ })).toBeVisible()

    // Roll 58-holes binary sticks
    await page.getByRole('button', { name: 'پرتاب تاس چوبی' }).click()
    await expect(page.getByText(/گام/).first()).toBeVisible()

    // Switch to Shatranj puzzles tab
    await page.getByRole('tab', { name: /معماهای شترنج ساسانی/ }).click()
    await expect(page.getByRole('heading', { name: /منسوبهٔ دلارام/ })).toBeVisible()
    await page.getByRole('button', { name: 'نمایش راهنمای معما' }).click()
    await expect(page.getByText(/ردیف آخر/)).toBeVisible()

    // Switch to Nard Lab tab and roll dice
    await page.getByRole('tab', { name: /تاس و نجوم نرد ساسانی/ }).click()
    await page.getByRole('button', { name: 'انداختن دو تاس' }).click()
    await expect(page.getByText('دست ۱ از ۵')).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    expect(errors).toEqual([])
  })

  test('/myths: myth radar quiz guess, score tracker, archive toggle, zero overflow & console errors', async ({ page }) => {
    const errors: string[] = []
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
    page.on('pageerror', (e) => errors.push(String(e)))

    await page.goto('/myths')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1, name: /رادار «راست یا افسانه؟»/ })).toBeVisible()

    // Guess on the first card (iran-name-1935 -> myth)
    await page.getByRole('button', { name: 'افسانه' }).first().click()
    await expect(page.getByText(/آفرین! حدس تو/)).toBeVisible()
    await expect(page.getByText(/1 درست از 1 پاسخ/)).toBeVisible()

    // Toggle archive reveal all
    await page.getByRole('button', { name: 'نمایش همهٔ پاسخ‌ها' }).click()
    await expect(page.getByRole('button', { name: 'بازگشت به حالت آزمون' })).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow).toBeLessThanOrEqual(1)
    expect(errors).toEqual([])
  })
})
