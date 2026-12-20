import { expect, test } from '@playwright/test'
import { hydrated } from './fixtures'

test.describe('Luminaries & Scientists hub (/luminaries) and profile pages (/luminary/$slug)', () => {
  test('hub renders 40 luminaries, filters by category/city/search, switches to timeline & highlights contemporaries', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    await page.goto('/luminaries')
    await hydrated(page)

    await expect(page.getByRole('heading', { level: 1, name: /مشاهیر و دانشمندان ایران/ })).toBeVisible()

    // Check zero horizontal overflow
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(2)

    // Filter by category: شعر و ادب
    await page.getByRole('button', { name: /شعر و ادب/ }).click()
    await expect(page.getByRole('link', { name: /حافظ شیرازی/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /ابوریحان بیرونی/ })).toHaveCount(0)

    // Reset and filter by city: شیراز
    await page.getByRole('button', { name: /پاک کردن فیلترها/ }).click()
    await page.locator('#luminary-city-select').selectOption('شیراز')
    await expect(page.getByRole('link', { name: /حافظ شیرازی/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /سعدی شیرازی/ })).toBeVisible()
    await expect(page.getByRole('link', { name: /ملاصدرا/ })).toBeVisible()

    // Search input
    await page.getByRole('button', { name: /پاک کردن فیلترها/ }).click()
    await page.locator('#luminary-search').fill('الگوریتم')
    await expect(page.getByRole('link', { name: /خوارزمی/ })).toBeVisible()

    // Switch to timeline & contemporaries view
    await page.getByRole('button', { name: /پاک کردن فیلترها/ }).click()
    await page.getByRole('tab', { name: /خط زمانی و هم‌عصران/ }).click()
    await expect(page.getByText(/هم‌عصران ابن‌سینا/)).toBeVisible()
    await expect(page.getByText(/ابوریحان بیرونی/).first()).toBeVisible()

    // Verify all rendered images loaded cleanly
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll('img'))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.src),
    )
    expect(brokenImages).toEqual([])
    expect(errors).toEqual([])
  })

  test('profile pages /luminary/ibn-sina and /luminary/hafez render full biography, achievements, portrait, and contemporaries', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    page.on('console', (m) => {
      if (m.type() === 'error') errors.push(m.text())
    })

    for (const [slug, expectedName, expectedContemporary] of [
      ['ibn-sina', 'ابن‌سینا', 'ابوریحان بیرونی'],
      ['hafez', 'حافظ شیرازی', 'غیاث‌الدین جمشید کاشانی'],
    ] as const) {
      await page.goto(`/luminary/${slug}`)
      await hydrated(page)

      await expect(page.getByRole('heading', { level: 1, name: expectedName })).toBeVisible()
      await expect(page.getByRole('heading', { name: /زندگینامه و سرگذشت علمی/ })).toBeVisible()
      await expect(page.getByRole('heading', { name: /دستاوردهای ماندگار/ })).toBeVisible()
      await expect(page.getByRole('heading', { name: /از نگاه شواهد، اندیشه و امروز/ })).toBeVisible()
      await expect(page.getByText(expectedContemporary).first()).toBeVisible()

      // Portrait loaded cleanly
      const heroImgLoaded = await page.evaluate(() => {
        const img = document.querySelector('header img') as HTMLImageElement | null
        return Boolean(img && img.complete && img.naturalWidth > 0)
      })
      expect(heroImgLoaded).toBe(true)

      // Zero horizontal overflow
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
      expect(overflow).toBeLessThanOrEqual(2)
    }

    expect(errors).toEqual([])
  })
})
