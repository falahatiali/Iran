import { test, expect, hydrated } from './fixtures'

test.describe('«امروز با تاریخ ایران» on /explore (it left the light home page)', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/explore')
    await hydrated(page)
    await page.locator('#daily').scrollIntoViewIfNeeded()
  })

  test('today in history lists sourced events that link into the site', async ({ page }) => {
    const card = page.locator('.daily-today')
    await expect(card.getByText('امروز در تاریخ ایران')).toBeVisible()
    const events = card.locator('.daily-event')
    await expect(events.first()).toBeVisible()
    const n = await events.count()
    expect(n).toBeGreaterThan(0)
    for (let i = 0; i < Math.min(n, 5); i++) {
      const ev = events.nth(i)
      expect(await ev.locator('a.daily-event-title').getAttribute('href')).toMatch(/^\//)
      // every event carries its sources
      await expect(ev.locator('details.daily-src li').first()).toBeAttached()
    }
    const href = await events.first().locator('a.daily-event-title').getAttribute('href')
    const res = await page.request.get(href!.split('#')[0])
    expect(res.status()).toBe(200)
  })

  test('bayt of the day shows two mesras, a citation and copies a share text', async ({ page, context, browserName }) => {
    test.skip(browserName !== 'chromium', 'clipboard permissions are chromium-only')
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    const card = page.locator('.daily-verse.is-bayt')
    await expect(card.locator('.daily-mesras')).toBeVisible()
    await expect(card.locator('.daily-cite')).toContainText('—')
    const read = card.locator('a.daily-btn.is-primary')
    expect(await read.getAttribute('href')).toMatch(/^\/library\//)
    await card.getByRole('button', { name: 'رونوشت' }).click()
    await expect(card.getByRole('button', { name: 'رونوشت شد' })).toBeVisible()
    const text = await page.evaluate(() => navigator.clipboard.readText())
    expect(text).toContain('iiraan.com/library/')
  })

  test('fal of the day opens a Hafez ghazal with the fal flag', async ({ page }) => {
    const card = page.locator('.daily-verse.is-fal')
    await expect(card.getByText('فال حافظ امروز')).toBeVisible()
    await expect(card.locator('.daily-mesras')).toBeVisible()
    const href = await card.locator('a.daily-btn.is-primary').getAttribute('href')
    expect(href).toMatch(/^\/library\/hafez\/ghazal\/\d+\?fal=1$/)
    await page.goto(href!)
    await expect(page.locator('h1')).toContainText('غزل')
  })

  test('the daily content is the same on a second visit the same day', async ({ page }) => {
    const first = await page.locator('.daily-verse.is-bayt .daily-mesras').textContent()
    await page.reload()
    await hydrated(page)
    await expect(page.locator('.daily-verse.is-bayt .daily-mesras')).toHaveText(first!)
  })

  test('the game teaser leads to the daily game', async ({ page }) => {
    const link = page.locator('a.daily-game[href="/chistan"]')
    await expect(link).toBeVisible()
  })
})
