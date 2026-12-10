import { test, expect, hydrated } from './fixtures'

/** «زادگاه من»: the Borazjan dig, its depth gauge, its sourced finds, and the share posters (no account). */
test.describe('city dig', () => {
  test('Borazjan reads as layers from today down to the open questions, every find with a source', async ({ page }) => {
    await page.goto('/city/borazjan')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1, name: 'برازجان' })).toBeVisible()
    const layers = page.locator('[data-layer]')
    const ids = await layers.evaluateAll((els) => els.map((e) => e.getAttribute('data-layer')))
    expect(ids[0]).toBe('today')
    expect(ids.at(-1)).toBe('open')
    expect(ids.indexOf('qajar')).toBeLessThan(ids.indexOf('achaemenid'))
    // a silent layer says so honestly instead of inventing finds
    await expect(page.locator('[data-layer="safavid"] .dig-silent-note')).toContainText('لایهٔ خاموش')
    // every find card carries at least one source link
    const finds = page.locator('.dig-find')
    expect(await finds.count()).toBeGreaterThanOrEqual(10)
    for (const d of await finds.all()) expect(await d.locator('.dig-find-src a[href^="http"]').count()).toBeGreaterThan(0)
    // tapping a find opens its summary and source
    const charkhab = page.locator('#find-charkhab')
    await charkhab.locator('summary').scrollIntoViewIfNeeded()
    await charkhab.locator('summary').click()
    await expect(charkhab.locator('.dig-find-body')).toBeVisible()
    await expect(charkhab.locator('.dig-find-body')).toContainText('سرفراز')
    await expect(page.locator('[data-layer="open"]')).toContainText('تموکن')
  })

  test('the depth gauge follows the layer under the reader', async ({ page }) => {
    await page.goto('/city/borazjan')
    await hydrated(page)
    await expect(page.getByTestId('depth-now')).toContainText('امروز')
    await page.locator('#layer-achaemenid').scrollIntoViewIfNeeded()
    await page.evaluate(() => { const el = document.querySelector('#layer-achaemenid')!; window.scrollTo(0, el.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.3) })
    await expect(page.getByTestId('depth-now')).toContainText('هخامنشی')
  })

  test('the page fits a 360px phone without sideways scroll', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 760 })
    await page.goto('/city/borazjan')
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow).toBeLessThanOrEqual(0)
  })

  test('the province page links to the dig and the dig back to the province', async ({ page }) => {
    await page.goto('/province/bushehr')
    await hydrated(page)
    await page.locator('a[href="/city/borazjan"]').first().click()
    await expect(page).toHaveURL(/\/city\/borazjan$/)
    await expect(page.locator('.dig-crumb a[href="/province/bushehr"]')).toBeVisible()
    await page.goto('/city')
    await expect(page.locator('a[href="/city/borazjan"]')).toBeVisible()
  })

  test('unknown cities and poster sizes are 404', async ({ page }) => {
    expect((await page.request.get('/city/atlantis')).status()).toBe(404)
    expect((await page.request.get('/city/borazjan/poster/huge')).status()).toBe(404)
  })
})

test.describe('city posters', () => {
  for (const [size, w, h] of [['story', 1080, 1920], ['post', 1080, 1350], ['x', 1200, 675]] as const) {
    test(`the ${size} poster is a ${w}×${h} JPEG with its own link and preview`, async ({ page }) => {
      const img = await page.request.get(`/og/city/borazjan-${size}.jpg`)
      expect(img.status()).toBe(200)
      expect(img.headers()['content-type']).toContain('image/jpeg')
      const body = await img.body()
      expect(body.subarray(0, 3).toString('hex')).toBe('ffd8ff')
      const dims = await page.evaluate(async (b64) => {
        const bmp = await createImageBitmap(await (await fetch(`data:image/jpeg;base64,${b64}`)).blob())
        return [bmp.width, bmp.height]
      }, body.toString('base64'))
      expect(dims).toEqual([w, h])
      await page.goto(`/city/borazjan/poster/${size}`)
      await expect(page.getByTestId('poster-landing')).toBeVisible()
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/city\/borazjan\.jpg$/)
      await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    })
  }

  test('the city page previews its own card', async ({ page }) => {
    await page.goto('/city/borazjan')
    const og = page.locator('meta[property="og:image"]')
    await expect(og).toHaveAttribute('content', /\/og\/city\/borazjan\.jpg$/)
    const res = await page.request.get(new URL((await og.getAttribute('content'))!).pathname)
    expect(res.status()).toBe(200)
  })

  test('share hands over the image file with the reader name drawn on it, no account needed', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __card?: { name: string; type: string; size: number; text?: string } }
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: () => true })
      Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: { files?: File[]; text?: string }) => { const f = d.files![0]; w.__card = { name: f.name, type: f.type, size: f.size, text: d.text } } })
    })
    await page.goto('/city/borazjan')
    await hydrated(page)
    const box = page.getByTestId('city-poster')
    await box.scrollIntoViewIfNeeded()
    await box.getByText('پست اینستاگرام').click()
    await box.getByRole('textbox').fill('مریم <b>')
    await box.getByRole('button', { name: 'هم‌رسانی' }).click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __card?: unknown }).__card ?? null)).not.toBeNull()
    const card = await page.evaluate(() => (window as unknown as { __card: { name: string; type: string; size: number; text: string } }).__card)
    expect(card.name).toBe('iiraan-borazjan-post.jpg')
    expect(card.type).toBe('image/jpeg')
    expect(card.size).toBeGreaterThan(20_000)
    expect(card.text).toContain('/city/borazjan/poster/post')
    await expect(box.getByRole('status')).toContainText('فرستاده شد')
  })

  test('save downloads the poster', async ({ page }) => {
    await page.goto('/city/borazjan')
    await hydrated(page)
    const box = page.getByTestId('city-poster')
    await box.scrollIntoViewIfNeeded()
    const [download] = await Promise.all([page.waitForEvent('download'), box.getByRole('button', { name: 'ذخیرهٔ تصویر' }).click()])
    expect(download.suggestedFilename()).toBe('iiraan-borazjan-story.jpg')
  })
})
