import { expect, test } from '@playwright/test'
import { hydrated } from './fixtures'
import { dismissConsent } from './accounts'

test.describe('Phase 2 Discovery — Music, Arts, Engineering & Astronomy', () => {
  test('/music switches Dastgahs, plays safely in headless browser, and filters instruments', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/music')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'موزهٔ شنیداری موسیقی و سازهای ایران' })).toBeVisible()
    await page.getByRole('tab', { name: 'همایون' }).click()
    await expect(page.getByRole('heading', { level: 2, name: /دستگاه همایون/ })).toBeVisible()

    // Trigger Web Audio safely (must not throw in headless browser)
    await page.getByRole('button', { name: /پخش گام و ملودی کوتاه/ }).click()

    // Filter instruments to بادی (Ney)
    await page.getByRole('tab', { name: 'بادی' }).click()
    await expect(page.getByRole('heading', { level: 3, name: 'نی', exact: true })).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/arts decodes carpet motifs, switches to miniature & calligraphy tabs, and previews live phrase', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/arts')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'رمزگشای فرش، نگارگری و خطاطی ایرانی' })).toBeVisible()
    await expect(page.locator('svg[role="img"]')).toBeVisible()

    // Click Boteh motif button
    await page.getByRole('button', { name: '۴. بته‌جقه' }).click()
    await expect(page.getByRole('heading', { level: 3, name: 'بته‌جقه' })).toBeVisible()

    // Switch to Miniature schools tab
    await page.getByRole('tab', { name: /مکاتب نگارگری/ }).click()
    await expect(page.getByRole('heading', { level: 3, name: /مکتب هرات/ })).toBeVisible()

    // Switch to Calligraphy tab and type a custom phrase
    await page.getByRole('tab', { name: /سیر خط و خوشنویسی/ }).click()
    const input = page.locator('#calligraphy-phrase')
    await input.fill('ایران زمین جاودان')
    await expect(page.getByText('ایران زمین جاودان')).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/engineering switches 5 cutaways and inspects numbered hotspots', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/engineering')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'کالبدشکافی تعاملی مهندسی بومی ایران' })).toBeVisible()
    await expect(page.locator('svg[role="img"]')).toBeVisible()

    // Switch to Nashtifan windmills
    await page.getByRole('tab', { name: /آسیاب‌های بادی نشتیفان/ }).click()
    await expect(page.getByRole('heading', { level: 2, name: /آسیاب‌های بادی نشتیفان/ })).toBeVisible()

    // Click hotspot 2
    await page.getByRole('button', { name: '۲. پره‌های چوبی محور عمودی (چرخ‌پر)' }).click()
    await expect(page.getByRole('heading', { level: 3, name: /پره‌های چوبی محور عمودی/ })).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('/astronomy computes Biruni Earth radius, rotates Astrolabe, and compares Jalali calendar', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))

    await page.goto('/astronomy')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { level: 1, name: 'آزمایشگاه علم و نجوم ایرانی' })).toBeVisible()
    await expect(page.getByText(/۶٬۳۳۷/).first()).toBeVisible()

    // Switch Astrolabe season to تیرگان
    await page.getByRole('button', { name: 'تیرگان' }).click()
    await expect(page.getByText(/ارتفاع خورشید از افق:/)).toBeVisible()

    // Check Jalali vs Gregorian section
    await expect(page.getByRole('heading', { level: 2, name: /دقت تقویم جلالی خیام/ })).toBeVisible()

    expect(errors).toEqual([])
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  })

  test('mobile viewport renders Phase 2 pages with zero horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const path of ['/music', '/arts', '/engineering', '/astronomy']) {
      await page.goto(path)
      await hydrated(page)
      await dismissConsent(page)
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow, `horizontal overflow on ${path}`).toBeLessThanOrEqual(0)
    }
  })
})
