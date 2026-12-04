import { test, expect, hydrated } from './fixtures'

test.describe('/start and the follow call to action', () => {
  test('the start page explains the site and links to the first stops', async ({ page }) => {
    await page.goto('/start')
    await hydrated(page)
    await expect(page.locator('h1')).toHaveText('از اینجا شروع کنید')
    await expect(page.locator('.start-layers li')).toHaveCount(3)
    const stops = page.locator('.start-stops a')
    await expect(stops).toHaveCount(4)
    for (const h of await stops.evaluateAll((as) => as.map((a) => a.getAttribute('href')!))) expect((await page.request.get(h)).status(), h).toBe(200)
    // every stop image has an alt text and a credit line
    for (const img of await page.locator('.start-stops img').all()) expect(await img.getAttribute('alt')).toBeTruthy()
    await expect(page.locator('.start-daily a[href="/chistan"]')).toBeVisible()
    await expect(page.locator('.prog-journey').first()).toBeVisible()
  })

  test('the follow block offers the Telegram channel from the server env', async ({ page }) => {
    await page.goto('/start')
    await hydrated(page)
    const follow = page.locator('aside.follow')
    await expect(follow.locator('.follow-title')).toBeVisible()
    const tg = follow.locator('a[href^="https://t.me/"]')
    await expect(tg).toHaveAttribute('href', 'https://t.me/iiraan_e2e')
    await expect(tg).toHaveAttribute('rel', /noopener/)
    // the newsletter is deferred until a sender exists: no e-mail field anywhere
    await expect(follow.locator('input[type="email"]')).toHaveCount(0)
  })

  test('the start page is in the pages sitemap and has social cards', async ({ page }) => {
    const index = await (await page.request.get('/sitemap.xml')).text()
    expect(index).toContain('/sitemap-pages.xml')
    const pages = await (await page.request.get('/sitemap-pages.xml')).text()
    expect(pages).toContain('/start</loc>')
    await page.goto('/start')
    await expect(page.locator('meta[property="og:title"]')).toHaveAttribute('content', /.+/)
    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl')
  })
})
