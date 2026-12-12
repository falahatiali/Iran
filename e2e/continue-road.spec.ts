import { test, expect, hydrated } from './fixtures'

/** «ادامهٔ راه»: no ruler or dynasty page ends without a way on. */
test.describe('continue the road', () => {
  test('a ruler page ends with what came next, who stood beside it, and the journey', async ({ page }) => {
    await page.goto('/king/cyrus-ii')
    await hydrated(page)
    const road = page.locator('.cr')
    await expect(road.getByRole('heading', { level: 2 })).toHaveText('ادامهٔ راه')
    await expect(road.locator('.cr-door').first()).toContainText('بعدش چه شد؟')
    await expect(road.locator('.cr-journey')).toContainText('قدم ۱ از ۲۰')
    await expect(road.locator('.cr-journey .cr-next')).toHaveAttribute('href', '/cylinder')
    await expect(road.locator('.cr-together li').first()).toBeVisible()
  })

  test('a dynasty page offers the next dynasty and its neighbours in time', async ({ page }) => {
    await page.goto('/dynasty/achaemenids')
    await hydrated(page)
    const road = page.locator('.cr')
    await expect(road.locator('.cr-door').first()).toContainText('بعدش چه شد؟')
    await expect(road.locator('.cr-together li')).not.toHaveCount(0)
  })

  test('a plain ruler page has the doors without sideways scroll on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 })
    await page.goto('/king/teispes')
    await hydrated(page)
    await expect(page.locator('.cr')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)
  })
})
