import { test, expect, hydrated } from './fixtures'

/** The plain story on a king's page: read first, sourced chapter by chapter, with the site's reading kept apart. */
test.describe('king page: the plain story', () => {
  test('Cyrus opens with nine short sourced chapters, then the site’s reading in its own frame', async ({ page }) => {
    await page.goto('/king/cyrus-ii')
    await hydrated(page)
    const story = page.locator('.ks')
    await expect(story.getByRole('heading', { level: 2 })).toHaveText('داستان کوروش، ساده و کوتاه')
    await expect(story.locator('.ks-ch')).toHaveCount(9)
    // every chapter names at least one source, and each source link lands in the bibliography
    for (const ch of await story.locator('.ks-ch').all()) await expect(ch.locator('.ks-refs a').first()).toBeVisible()
    const hrefs = await story.locator('.ks-refs a').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
    for (const h of hrefs) await expect(page.locator(h)).toHaveCount(1)
    // the story comes before the timeline and the dossier
    const order = await page.evaluate(() => ['story-h', 'lens-h', 'life-h', 'fk-h'].map((id) => document.getElementById(id)!.getBoundingClientRect().top))
    expect([...order].sort((a, b) => a - b)).toEqual(order)
    // the reading is labelled as a reading and leads on to the property page
    const lens = page.locator('.ks-lens')
    await expect(lens.locator('.ks-lens-tag')).toHaveText('برداشت ما')
    await expect(lens).toContainText('نه گزارش سند')
    await expect(lens.locator('.ks-lens-more a')).toHaveAttribute('href', '/property')
    // the door to the full dossier works
    await story.locator('.ks-more a').click()
    await expect(page.locator('#fk-h')).toBeInViewport()
  })

  test('the story fits a phone without sideways scroll', async ({ page }) => {
    await page.goto('/king/cyrus-ii')
    await hydrated(page)
    const box = await page.locator('.ks').boundingBox()
    const width = page.viewportSize()!.width
    expect(box!.x).toBeGreaterThanOrEqual(0)
    expect(box!.x + box!.width).toBeLessThanOrEqual(width)
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth)).toBe(true)
  })

  test('a king without a story keeps his page as it was', async ({ page }) => {
    await page.goto('/king/xerxes-ii')
    await hydrated(page)
    await expect(page.locator('.ks')).toHaveCount(0)
    await expect(page.locator('#fk-h')).toBeVisible()
  })

  const chapters: Record<string, number> = { 'arsaces-i': 4, 'vologases-i': 5, 'mithridates-i': 5, 'mithridates-ii': 5, 'orodes-ii': 6, 'phraates-iv': 6, 'cambyses-ii': 5, bardiya: 3, 'darius-i': 7, 'xerxes-i': 6, 'artaxerxes-i': 6, 'darius-ii': 5, 'artaxerxes-ii': 6, 'artaxerxes-iii': 5, 'darius-iii': 6, 'ardashir-i': 6, 'shapur-i': 6, 'khosrow-i': 6, 'yazdegerd-iii': 5 }
  for (const [slug, n] of Object.entries(chapters)) {
    test(`${slug} opens with a short sourced story and a labelled reading`, async ({ page }) => {
      // read-only checks on server-rendered text: no need to wait for the page's clip to stop loading
      await page.goto(`/king/${slug}`, { waitUntil: 'domcontentloaded' })
      await expect(page.locator('.ks .ks-ch')).toHaveCount(n)
      await expect(page.locator('.ks-lens .ks-lens-tag')).toHaveText('برداشت ما')
    })
  }
})
