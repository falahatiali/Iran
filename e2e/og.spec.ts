import { test, expect } from './fixtures'

/** Build-time social cards: every page type points og:image at its own 1200×630 JPEG, and quote cards can be shared. */
const PAGES: [string, RegExp][] = [
  ['/king/cyrus-ii', /\/og\/king\/cyrus-ii\.jpg$/],
  ['/dynasty/achaemenids', /\/og\/dynasty\/achaemenids\.jpg$/],
  ['/library/hafez/ghazal/1', /\/og\/ghazal\/1\.jpg$/],
]

test.describe('OG images', () => {
  for (const [path, want] of PAGES) {
    test(`${path} has its own card`, async ({ page }) => {
      await page.goto(path)
      const og = page.locator('meta[property="og:image"]')
      await expect(og).toHaveAttribute('content', want)
      const url = (await og.getAttribute('content'))!
      expect(url.startsWith('https://iiraan.com/og/')).toBe(true)
      await expect(page.locator('meta[property="og:image:width"]')).toHaveAttribute('content', '1200')
      await expect(page.locator('meta[property="og:image:height"]')).toHaveAttribute('content', '630')
      await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image')
      const img = await page.request.get(new URL(url).pathname)
      expect(img.status()).toBe(200)
      expect(img.headers()['content-type']).toContain('image/jpeg')
      const body = await img.body()
      expect(body.subarray(0, 3).toString('hex')).toBe('ffd8ff')
      expect(body.length).toBeGreaterThan(10_000)
    })
  }

  test('the quote card button shares the prebuilt card of that quote', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __card?: { name: string; type: string; size: number; text?: string } }
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
      Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: { files?: File[]; text?: string }) => { const f = d.files![0]; w.__card = { name: f.name, type: f.type, size: f.size, text: d.text } } })
    })
    await page.goto('/king/astyages')
    await page.waitForLoadState('networkidle')
    const btn = page.locator('[data-quote-card]').first()
    await btn.scrollIntoViewIfNeeded()
    const id = await btn.getAttribute('data-quote-card')
    expect((await page.request.get(`/og/quote/${id}.jpg`)).status()).toBe(200)
    await btn.click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __card?: unknown }).__card ?? null)).not.toBeNull()
    const card = await page.evaluate(() => (window as unknown as { __card: { name: string; type: string; size: number; text: string } }).__card)
    expect(card.name).toBe(`iiraan-${id}.jpg`)
    expect(card.type).toBe('image/jpeg')
    expect(card.size).toBeGreaterThan(10_000)
    expect(card.text).toContain('/king/astyages')
  })
})
