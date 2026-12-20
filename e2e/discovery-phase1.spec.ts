import { expect, test } from '@playwright/test'
import { hydrated } from './fixtures'
import { dismissConsent } from './accounts'

test.describe('Phase 1 Discovery & Interactive History Features', () => {
  test('homepage and footer link to /whats-new and the timeline filters cleanly', async ({ page }) => {
    await page.goto('/')
    await hydrated(page)
    await dismissConsent(page)

    // Homepage teaser strip links to /whats-new
    await expect(page.getByRole('heading', { name: 'تازه‌های تاریخ ایران' })).toBeVisible()
    await expect(page.locator('footer.home-footer a[href="/whats-new"]')).toBeVisible()

    // Navigate to /whats-new
    await page.locator('footer.home-footer a[href="/whats-new"]').click()
    await expect(page).toHaveURL(/\/whats-new$/)
    await expect(page.getByRole('heading', { level: 1, name: 'تازه‌های تاریخ ایران' })).toBeVisible()
    await expect(page.getByText('۲۹ آذر ۱۴۰۵').first()).toBeVisible()
    await expect(page.getByText('اطلس جهانی واژه‌های فارسی')).toBeVisible()

    // Category filter works
    await page.getByRole('tab', { name: 'علم و اقتصاد' }).click()
    await expect(page.getByText('ماشین‌حساب قدرت خرید و دستمزد در تاریخ ایران')).toBeVisible()

    // No horizontal overflow
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/loanwords displays 40+ sourced words, interactive SVG route map, and live search', async ({ page }) => {
    await page.goto('/loanwords')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'اطلس جهانی واژه‌های فارسی' })).toBeVisible()
    await expect(page.locator('svg[role="img"]')).toBeVisible()

    const search = page.getByRole('searchbox')
    await search.fill('Paradise')
    await expect(page.getByRole('heading', { level: 3, name: 'پردیس' })).toBeVisible()
    await expect(page.getByText('pairi-daēza')).toBeVisible()

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/purchasing-power switches eras, updates live basket, and separates evidence from modern reading', async ({ page }) => {
    await page.goto('/purchasing-power')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'ماشین‌حساب قدرت خرید و دستمزد در تاریخ ایران' })).toBeVisible()
    await expect(page.getByText('شواهد تاریخی')).toBeVisible()
    await expect(page.getByText('تحلیل و معنای امروزی')).toBeVisible()

    // Switch to Qajar era
    await page.getByRole('tab', { name: /قاجار/ }).click()
    await expect(page.getByRole('heading', { level: 2, name: /قاجار/ }).first()).toBeVisible()
    await expect(page.getByText('نان سنگک')).toBeVisible()

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/trade-routes switches routes, toggles chapar vs caravan, and calculates journey stats', async ({ page }) => {
    await page.goto('/trade-routes')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'شبیه‌ساز سفر در راه شاهی و جادهٔ ابریشم' })).toBeVisible()
    await expect(page.locator('svg[role="img"]')).toBeVisible()

    // Toggle caravan mode
    await page.getByRole('button', { name: /کاروان تجاری/ }).click()
    await expect(page.getByText('زمان تخمینی (کاروان تجاری)')).toBeVisible()

    // Switch to Safavid route
    await page.getByRole('tab', { name: 'راه ابریشم و ادویهٔ صفوی' }).click()
    await expect(page.getByText('ژان شاردن', { exact: true })).toBeVisible()

    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })
})
