import { expect, test } from '@playwright/test'
import { dismissConsent } from './accounts'

test.describe('3D Iranian Monuments experience', () => {
  test('/monuments landing page renders hero 3D showcase, filters eras and launches walkthrough', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto('/monuments', { waitUntil: 'networkidle' })
    await dismissConsent(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('تاریخ ایران')

    // Live 3D viewport or graceful SVG fallback is visible in the hero
    const heroStage = page.getByTestId('hero-3d-stage')
    await expect(heroStage).toBeVisible()
    await expect(
      heroStage.locator('[data-testid="monument-3d-viewport"], [data-testid="monument-svg-fallback"]'),
    ).toBeVisible()

    // Toggle hero Today <-> Reconstructed
    const morphToggle = page.getByTestId('hero-morph-toggle')
    await expect(morphToggle).toContainText('نمایش وضعیت امروز')
    await morphToggle.click()
    await expect(morphToggle).toContainText('بازسازی سه‌بعدی بنا')

    // All 8 cards visible initially
    const cards = page.locator('[data-testid^="monument-card-"]')
    await expect(cards).toHaveCount(8)

    // Filter to Achaemenid -> 2 cards (Persepolis + Pasargadae)
    await page.getByTestId('era-filter-achaemenid').click()
    await expect(cards).toHaveCount(2)
    await expect(page.getByTestId('monument-card-persepolis')).toBeVisible()
    await expect(page.getByTestId('monument-card-pasargadae')).toBeVisible()

    // Restore All
    await page.getByTestId('era-filter-all').click()
    await expect(cards).toHaveCount(8)

    expect(errors).toEqual([])
  })

  test('/monuments/taq-kasra explorer supports Today/Reconstructed morph, camera presets, walk mode and dossier', async ({
    page,
  }) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text())
    })

    await page.goto('/monuments/taq-kasra', { waitUntil: 'networkidle' })
    await dismissConsent(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('طاق کسری')

    // 3D viewport or SVG fallback renders
    await expect(
      page.locator('[data-testid="monument-3d-viewport"], [data-testid="monument-svg-fallback"]'),
    ).toBeVisible()

    // Toggle Today (0%) <-> Reconstructed (100%)
    await page.getByTestId('mode-today').click()
    await expect(page.getByTestId('morph-percent')).toContainText('۰٪')
    await page.getByTestId('mode-reconstructed').click()
    await expect(page.getByTestId('morph-percent')).toContainText('۱۰۰٪')

    // Camera presets respond without error
    await page.getByTestId('preset-top').click()
    await page.getByTestId('preset-front').click()
    await page.getByTestId('preset-inside').click()
    await page.getByTestId('preset-overview').click()

    // Walk mode toggles D-Pad (when WebGL is active)
    await page.getByTestId('walk-mode-toggle').click()
    await expect(page.getByTestId('walk-mode-toggle')).toContainText('خروج از قدم‌زدن')
    await page.getByTestId('walk-mode-toggle').click()

    // Guided tour toggles cleanly
    await page.getByTestId('tour-toggle').click()
    await expect(page.getByTestId('tour-toggle')).toContainText('توقف تور')
    await page.getByTestId('tour-toggle').click()

    // Switch monument via selector to Persepolis
    await page.getByTestId('monument-switcher').selectOption('persepolis')
    await expect(page).toHaveURL(/\/monuments\/persepolis/)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('تخت‌جمشید')

    // Four separated philosophical & historical layers exist
    await expect(page.getByText('شواهد تاریخی و باستان‌شناسی')).toBeVisible()
    await expect(page.getByText('مرز بازسازی فرضی سه‌بعدی')).toBeVisible()
    await expect(page.getByText('خوانش فلسفی (مالکیت، آزادی و نهادها)')).toBeVisible()
    await expect(page.getByText('معنای امروز')).toBeVisible()

    expect(errors).toEqual([])
  })

  test('mobile viewport (390x844) has no horizontal overflow on /monuments and /monuments/chogha-zanbil', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    for (const url of ['/monuments', '/monuments/chogha-zanbil']) {
      await page.goto(url, { waitUntil: 'networkidle' })
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(2)
    }
  })
})
