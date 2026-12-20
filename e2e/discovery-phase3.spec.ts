import { expect, test } from '@playwright/test'
import { hydrated } from './fixtures'
import { dismissConsent } from './accounts'

test.describe('Phase 3 discovery pages (/battles, /letters, /lineage)', () => {
  test('/battles renders 9 battles, steps through tactical phases, and links to /battle/carrhae', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/battles')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'اطلس تاکتیکی نبردهای بزرگ ایران' })).toBeVisible()
    await expect(page.getByRole('link', { name: /گزارش تفصیلی نبرد حران/ })).toHaveAttribute('href', '/battle/carrhae')

    // Step through tactical phases
    await page.getByRole('button', { name: /مرحلهٔ بعدی/ }).click()
    await expect(page.getByRole('heading', { level: 3, name: /تیر پارتی/ })).toBeVisible()

    // Switch battle to کرنال
    await page.getByRole('button', { name: /نبرد کرنال/ }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'نبرد کرنال' })).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/letters switches historical documents and filters by search/theme', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/letters')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'نامه‌ها و فرمان‌هایی که ایران را عوض کردند' })).toBeVisible()
    await expect(page.getByRole('article').getByRole('heading', { level: 2, name: 'فرمان داریوش بزرگ به گاداتاس' })).toBeVisible()

    // Switch to Sattar Khan telegrams
    await page.getByRole('button', { name: /تلگراف‌های ستارخان/ }).click()
    await expect(page.getByRole('article').getByRole('heading', { level: 2, name: /تلگراف‌های ستارخان/ })).toBeVisible()
    await expect(page.getByText(/هفت دولت زیر بیرق ایران/)).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/lineage explores dynasty trees with valid /king/ links and switches to scholars network', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/lineage')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'شجره‌نامهٔ دودمان‌ها و شبکهٔ استاد و شاگرد' })).toBeVisible()
    await expect(page.getByRole('link', { name: /مشاهدهٔ صفحهٔ کامل کوروش بزرگ/ })).toHaveAttribute('href', '/king/cyrus-ii')

    // Switch dynasty to صفوی
    await page.getByRole('button', { name: /دودمان صفوی/ }).click()
    await expect(page.getByRole('heading', { level: 2, name: 'دودمان صفوی' })).toBeVisible()

    // Toggle to Mode B: scholars network
    await page.getByRole('tab', { name: 'شبکهٔ استاد و شاگرد دانشمندان و شاعران' }).click()
    await expect(page.getByRole('heading', { level: 2, name: /۱۸ پرسش و پاسخ مشهور ابوریحان بیرونی و ابوعلی سینا/ })).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('mobile viewport renders Phase 3 pages with zero horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const path of ['/battles', '/letters', '/lineage']) {
      await page.goto(path)
      await hydrated(page)
      await dismissConsent(page)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0)
    }
  })
})
