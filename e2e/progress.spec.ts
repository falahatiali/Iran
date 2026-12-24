import { test, expect, hydrated, progress } from './fixtures'

const GHAZAL = '/library/hafez/ghazal/1'

test.describe('«ادامه بده» continue reading', () => {
  test('a first-time visitor sees no continue-reading block', async ({ page }) => {
    await page.goto('/explore')
    await hydrated(page)
    await expect(page.locator('#path-h')).toBeAttached()
    await expect(page.locator('.prog-continue')).toHaveCount(0)
  })

  test('reading half a ghazal brings it back on /explore at the same bayt', async ({ page }) => {
    await page.goto(GHAZAL)
    await hydrated(page)
    await page.evaluate(() => window.scrollTo(0, (document.documentElement.scrollHeight - innerHeight) * 0.6))
    await page.waitForFunction(() => window.scrollY > 0)
    await page.mouse.wheel(0, 40)
    await expect.poll(async () => (await progress.get(page, 'reading'))?.recent?.[0]?.pct ?? 0, { timeout: 15_000 }).toBeGreaterThan(0.5)
    const saved = await progress.get(page, 'reading')
    expect(saved.recent[0].path).toBe(GHAZAL)
    expect(saved.recent[0].kind).toBe('دیوان حافظ')

    await page.goto('/explore')
    await hydrated(page)
    const main = page.locator('.prog-continue a.prog-main')
    await expect(main).toBeVisible()
    await expect(main.locator('.prog-kind')).toHaveText('دیوان حافظ')
    await expect(main.locator('.prog-title')).toContainText('غزل')
    await expect(main.locator('.prog-meta')).toContainText('خوانده شده')
    const href = await main.getAttribute('href')
    expect(href).toMatch(new RegExp(`^${GHAZAL}(#b-\\d+)?$`))
    if (saved.recent[0].anchor) expect(href).toBe(`${GHAZAL}#${saved.recent[0].anchor}`)
  })

  test('a quick glance is not recorded as a visit', async ({ page }) => {
    await page.goto(GHAZAL)
    await hydrated(page)
    await page.goto('/kings')
    await hydrated(page)
    expect(await progress.get(page, 'reading')).toBeNull()
  })

  test('unfinished pages come first; finished ones follow in the list', async ({ page }) => {
    await page.goto('/explore')
    const now = Date.now()
    await progress.set(page, 'reading', {
      v: 1,
      recent: [
        { path: '/king/cyrus-ii', title: 'کوروش بزرگ', kind: 'پروندهٔ فرمانروا', at: now, pct: 1 },
        { path: '/library/hafez/ghazal/2', title: 'غزل ۲', kind: 'دیوان حافظ', at: now - 1000, pct: 0.3, anchor: 'b-4' },
      ],
      seen: { '/king/cyrus-ii': { at: now, pct: 1 }, '/library/hafez/ghazal/2': { at: now - 1000, pct: 0.3 } },
    })
    await page.reload()
    await hydrated(page)
    const main = page.locator('.prog-continue a.prog-main')
    await expect(main).toHaveAttribute('href', '/library/hafez/ghazal/2#b-4')
    await expect(main.locator('.prog-meta')).toContainText('از بیت ۴')
    await expect(page.locator('.prog-rest a')).toHaveAttribute('href', '/king/cyrus-ii')
  })
})

test.describe('سفرها journeys', () => {
  test('marking a step by hand ticks it, counts it, persists and can be undone', async ({ page }) => {
    await page.goto('/journeys')
    await hydrated(page)
    const section = page.locator('section.prog-full').first()
    const slug = await section.getAttribute('id')
    const step = section.locator('.prog-steps li').first()
    const total = await section.locator('.prog-steps li').count()
    expect(total).toBeGreaterThan(1)
    await expect(section.locator('.prog-meta')).toContainText('۰ از')
    await step.getByRole('button', { name: 'علامت بزن' }).click()
    await expect(step).toHaveClass(/is-done/)
    await expect(step.locator('.prog-mark')).toHaveAttribute('aria-pressed', 'true')
    await expect(section.locator('.prog-meta')).toContainText('۱ از')
    await expect(section.locator('.prog-steps li').nth(1)).toHaveClass(/is-next/)

    await page.reload()
    await hydrated(page)
    await expect(page.locator(`section#${slug} .prog-steps li`).first()).toHaveClass(/is-done/)

    await page.goto('/explore')
    await hydrated(page)
    const card = page.locator('.prog-journey', { has: page.locator(`a[href="/journeys#${slug}"]`) })
    await expect(card.locator('[role="progressbar"]')).toHaveAttribute('aria-valuenow', '1')
    await expect(card.locator('.prog-next small')).toContainText('بعدی')

    await page.goto('/journeys')
    await hydrated(page)
    await page.locator(`section#${slug} .prog-steps li`).first().getByRole('button', { name: 'خوانده‌ام' }).click()
    await expect(page.locator(`section#${slug} .prog-meta`)).toContainText('۰ از')
  })

  test('a step read past half way is ticked without marking', async ({ page }) => {
    await page.goto('/journeys')
    await hydrated(page)
    const section = page.locator('section.prog-full').first()
    const path = await section.locator('.prog-steps li a').first().getAttribute('href')
    await progress.set(page, 'reading', { v: 1, recent: [], seen: { [path!]: { at: Date.now(), pct: 0.6 } } })
    await page.reload()
    await hydrated(page)
    await expect(page.locator('section.prog-full').first().locator('.prog-steps li').first()).toHaveClass(/is-done/)
  })

  test('every journey step is a live page', async ({ page }) => {
    await page.goto('/journeys')
    const hrefs = await page.locator('.prog-steps li a').evaluateAll((as) => [...new Set(as.map((a) => a.getAttribute('href')!))])
    expect(hrefs.length).toBeGreaterThan(5)
    for (const h of hrefs) expect((await page.request.get(h)).status(), h).toBe(200)
  })
})
