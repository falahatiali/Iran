import { test, expect } from './fixtures'

const toLatin = (s: string) => s.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[٬,]/g, '')

test.describe('«ایران من» province pages', () => {
  test('the index lists all 31 provinces and marks the thin ones', async ({ page }) => {
    await page.goto('/provinces')
    await expect(page.locator('h1')).toHaveText('ایران من')
    const cards = page.locator('[data-province-card]')
    await expect(cards).toHaveCount(31)
    const thin = await page.locator('[data-province-card]:has(.is-thin)').count()
    expect(thin).toBeGreaterThan(0)
    expect(thin).toBeLessThan(31)
  })

  test('a rich province shows sourced facts, site links and is indexable', async ({ page }) => {
    await page.goto('/province/fars')
    await expect(page.locator('h1.prov-title')).toHaveText('فارس')
    await expect(page.locator('.prov-lede b')).toHaveText('شیراز')
    const pop = page.locator('.prov-facts div', { has: page.locator('dt', { hasText: 'جمعیت' }) }).locator('dd')
    expect(Number(toLatin(await pop.innerText()))).toBe(4_851_274)
    // facts are pinned to a Wikipedia revision, not a moving page
    const wiki = page.locator('.prov-src a[href*="wikipedia.org"]').first()
    await expect(wiki).toHaveAttribute('href', /oldid=\d+/)
    await expect(wiki).toHaveAttribute('rel', /noopener/)
    const links = page.locator('.prov-dyns a, .prov-places a, .prov-events a')
    expect(await links.count()).toBeGreaterThan(2)
    for (const h of (await links.evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))])).slice(0, 8)) {
      expect((await page.request.get(h)).status(), h).toBe(200)
    }
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://iiraan.com/province/fars')
  })

  test('a thin province asks for help, links the roadmap and stays out of search', async ({ page }) => {
    await page.goto('/provinces')
    const href = await page.locator('[data-province-card]:has(.is-thin)').first().getAttribute('href')
    await page.goto(href!)
    await expect(page.locator('#prov-help')).toBeVisible()
    await expect(page.locator('.prov-help a')).toHaveAttribute('href', /docs\/ROADMAP\.md$/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    const index = await (await page.request.get('/sitemap.xml')).text()
    const maps = [...index.matchAll(/<loc>https:\/\/iiraan\.com(\/sitemap-[^<]+)<\/loc>/g)].map((m) => m[1])
    const all = (await Promise.all(maps.map(async (m) => (await page.request.get(m)).text()))).join('\n')
    expect(all).not.toContain(`${href}</loc>`)
    expect(all).toContain('/province/fars</loc>')
    expect(all).toContain('/provinces</loc>')
  })

  test('the footer leads to «ایران من» and unknown provinces are 404', async ({ page }) => {
    await page.goto('/about')
    await expect(page.locator('footer a[href="/provinces"]')).toHaveText(/ایران من/)
    const res = await page.request.get('/province/atlantis')
    expect(res.status()).toBe(404)
  })
})

test.describe('the map on /provinces', () => {
  test('31 provinces are links on the map and in the list', async ({ page }) => {
    await page.goto('/provinces')
    await expect(page.locator('[data-province-shape]')).toHaveCount(31)
    await expect(page.locator('[data-province-card]')).toHaveCount(31)
    await expect(page.locator('[data-province-shape="fars"]')).toHaveAttribute('href', '/province/fars')
  })

  test('a click picks a province, shows its cities, and a city dot opens its page', async ({ page }) => {
    await page.goto('/provinces')
    await page.waitForLoadState('networkidle')
    await page.locator('[data-province-shape="fars"]').click()
    const panel = page.locator('[data-atlas-panel="fars"]')
    await expect(panel.locator('h2')).toHaveText('فارس')
    await expect(page).toHaveURL(/\/provinces$/)
    await expect(page.locator('[data-city-dot]').first()).toBeVisible()
    expect(await page.locator('[data-city-dot]').count()).toBeGreaterThan(50)
    await expect(panel.locator('[data-atlas-go]')).toHaveAttribute('href', '/province/fars')
    await expect(page.locator('[data-city-chip="shiraz"]')).toHaveAttribute('href', '/city/shiraz')
    await page.locator('[data-atlas-back]').click()
    await expect(page.locator('[data-atlas="iran"]')).toBeVisible()
  })

  test('the keyboard reaches a province and Enter picks it', async ({ page }) => {
    await page.goto('/provinces')
    await page.waitForLoadState('networkidle')
    await page.locator('[data-province-shape="yazd"]').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('[data-atlas-panel="yazd"] h2')).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(page.locator('[data-atlas="iran"]')).toBeVisible()
  })

  test('a city page opens from a chip', async ({ page }) => {
    await page.goto('/provinces')
    await page.waitForLoadState('networkidle')
    await page.locator('[data-province-shape="yazd"]').click()
    await page.locator('[data-city-chip="yazd"]').click()
    await expect(page).toHaveURL(/\/city\/yazd$/)
  })

  test('the city list leads to the map', async ({ page }) => {
    await page.goto('/city')
    await page.locator('[data-city-map-link]').click()
    await expect(page).toHaveURL(/\/provinces$/)
  })
})
