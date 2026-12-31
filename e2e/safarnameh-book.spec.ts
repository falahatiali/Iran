/* The illustrated Safarnameh against the production build: contents, a section with its map, going forward moves the
 * route and the place, a doubtful place is marked as such, the position is remembered, and under reduced motion the
 * route shows without anything walking. */
import { test, expect, hydrated } from './fixtures'

test.describe('safarnameh book', () => {
  test('contents list all hundred sections and say what could not be placed', async ({ page }) => {
    await page.goto('/library/safarnameh'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('سفرنامهٔ ناصرخسرو')
    await expect(page.locator('.sb-toc li')).toHaveCount(100)
    await expect(page.locator('.sb-places')).toContainText('بدون موقعیت')
    await page.getByRole('link', { name: 'از آغاز بخوان' }).click()
    await expect(page).toHaveURL(/\/library\/safarnameh\/1$/)
  })

  test('reading forward draws the route and moves the caravan; the place card quotes the book', async ({ page }) => {
    await page.goto('/library/safarnameh/4'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('نیشابور')
    await expect(page.locator('.sb-leg')).toHaveCount(2)
    await expect(page.locator('.sb-card')).toContainText('«')
    const before = await page.locator('.sb-walker').getAttribute('style')
    await page.getByRole('link', { name: /بخش ۵/ }).first().click()
    await expect(page).toHaveURL(/\/safarnameh\/5$/)
    await expect(page.locator('.sb-leg')).toHaveCount(4)
    await expect(page.locator('.sb-card h2')).toContainText('دامغان')
    expect(await page.locator('.sb-walker').getAttribute('style')).not.toBe(before)
    await page.getByRole('button', { name: /سمنان/ }).click()
    await expect(page.locator('.sb-card h2')).toContainText('سمنان')
  })

  test('a place we are not sure of is marked, and kept off the line', async ({ page }) => {
    await page.goto('/library/safarnameh/13'); await hydrated(page)
    await page.getByRole('button', { name: /وان، جایش نامطمئن است/ }).click()
    await expect(page.locator('.sb-card')).toContainText('نامطمئن')
    await expect(page.locator('.sb-pin[data-doubt="1"]')).toHaveCount(1)
  })

  test('the reading position is remembered and offered on the contents page', async ({ page }) => {
    await page.goto('/library/safarnameh/9'); await hydrated(page)
    await page.goto('/library/safarnameh'); await hydrated(page)
    await expect(page.getByRole('link', { name: 'ادامه از بخش ۹' })).toBeVisible()
  })

  test('reduced motion: the route is there, nothing walks', async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: 'reduce' })
    const page = await ctx.newPage()
    await page.goto('/library/safarnameh/20'); await hydrated(page)
    expect(await page.locator('.sb-leg').count()).toBeGreaterThan(10)
    expect(await page.locator('.sb-walker').evaluate((e) => getComputedStyle(e).transitionDuration)).toMatch(/^(0s|1e-06s)$/)
    expect(await page.locator('.sb-camel .cv-leg').first().evaluate((e) => getComputedStyle(e).animationName)).toBe('none')
    await ctx.close()
  })
})
