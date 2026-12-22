import { expect, test, type Page } from '@playwright/test'

const WAVE2_ROUTES = ['/coins', '/sync', '/geometry'] as const

async function hydrated(page: Page) {
  await page.waitForLoadState('networkidle')
}

test('Wave 2 pages render cleanly with zero console errors and zero horizontal overflow (desktop & 360px mobile)', async ({ page }) => {
  for (const route of WAVE2_ROUTES) {
    const errors: string[] = []
    const onError = (err: Error) => errors.push(err.message)
    const onConsole = (msg: { type(): string; text(): string }) => {
      if (msg.type() === 'error') errors.push(msg.text())
    }
    page.on('pageerror', onError)
    page.on('console', onConsole)

    await page.goto(route)
    await hydrated(page)
    await expect(page.locator('h1')).toBeVisible()

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
    expect(overflow, `horizontal overflow on ${route}`).toBeLessThanOrEqual(2)
    expect(errors, `console/page errors on ${route}`).toEqual([])

    page.off('pageerror', onError)
    page.off('console', onConsole)
  }
})

test('/coins: filtering, flipping obverse/reverse, hotspots, and bullion calculator work', async ({ page }) => {
  await page.goto('/coins')
  await hydrated(page)

  await expect(page.getByTestId('active-coin-name')).toContainText('دریک طلای هخامنشی')
  await expect(page.getByTestId('coin-side-badge')).toContainText('روی سکه')

  await page.getByTestId('coin-flip-btn').click()
  await expect(page.getByTestId('coin-side-badge')).toContainText('پشت سکه')
  await expect(page.getByTestId('coin-hotspot-detail')).toBeVisible()

  await page.getByTestId('coin-qty-input').fill('10')
  await expect(page.getByTestId('coin-gross-weight')).toContainText('84')

  await page.getByTestId('coins-filter-metal-silver').click()
  await page.getByTestId('coin-card-safavid-abbasi-abbas').click()
  await expect(page.getByTestId('active-coin-name')).toContainText('عباسی نقرهٔ صفوی')
})

test('/sync: chronology slider, next button, and figure picker jump between world history moments', async ({ page }) => {
  await page.goto('/sync')
  await hydrated(page)

  await expect(page.getByTestId('sync-active-year')).toContainText('۵۵۰ پ.م.')
  await page.getByTestId('sync-next-btn').click()
  await expect(page.getByTestId('sync-active-year')).toContainText('۵۱۸ پ.م.')

  await page.getByTestId('sync-mode-figures').click()
  await page.getByTestId('sync-figure-shah-abbas-isfahan').click()
  await expect(page.getByTestId('sync-active-year')).toContainText('۱۵۹۸ م.')
  await expect(page.getByTestId('sync-active-title')).toContainText('شاه عباس یکم')
})

test('/geometry: switching symmetry fold, grid size, palette, and guide toggle updates the SVG studio', async ({ page }) => {
  await page.goto('/geometry')
  await hydrated(page)

  await expect(page.getByTestId('geometry-active-label')).toContainText('ده‌تایی')
  await expect(page.getByTestId('geometry-guides-layer').first()).toBeVisible()

  await page.getByTestId('geometry-fold-12').click()
  await page.getByTestId('geometry-grid-3').click()
  await page.getByTestId('geometry-palette-yazd-kashan').click()
  await expect(page.getByTestId('geometry-active-label')).toContainText('دوازده‌پر')
  await expect(page.getByTestId('geometry-active-label')).toContainText('3×3')

  await page.getByTestId('geometry-guides-toggle').uncheck()
  await expect(page.getByTestId('geometry-guides-layer')).toHaveCount(0)
})
