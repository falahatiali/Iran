/* «گذرنامهٔ تاریخ» as an anonymous reader, against the production build: no account, nothing breaks. A stamp needs a
 * real read (time with the page in front and part of it seen; the clock is run forward, not waited out), the notices
 * name the stamp and any badge it completed, a corrupted store is an empty passport that the next stamp repairs, old
 * reading becomes stamps, the home page nudges toward the nearest badge, and a shared link carries only a count. */
import type { Page } from '@playwright/test'
import { test, expect, hydrated, progress } from './fixtures'

const T = Date.UTC(2026, 11, 1)
const KEY = 'iiraan-progress:passport'
const stamps = async (page: Page) => Object.keys((await progress.get(page, 'passport'))?.stamps ?? {}).sort()

/** a dossier page read: the page in front for `seconds`, scrolled to `depth` of its height */
async function read(page: Page, path: string, { seconds, depth }: { seconds: number; depth: number }) {
  await page.clock.install()
  await page.goto(path)
  await hydrated(page)
  await page.evaluate((d) => window.scrollTo(0, Math.max(0, document.documentElement.scrollHeight * d - window.innerHeight)), depth)
  await page.clock.runFor(seconds * 1000)
}

test.describe('history passport, anonymous', () => {
  test('a new reader gets an empty book: a slot for every dynasty, era by era, in time order', async ({ page, context }) => {
    await page.goto('/passport')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('گذرنامهٔ تو در تاریخ ایران')
    await expect(page.getByTestId('passport-count')).toContainText('۰')
    const eras = page.locator('.pp-page[data-era]')
    await expect(eras).toHaveCount(5)
    await expect(eras.first()).toContainText('ایران باستان')
    await expect(eras.first().locator('.pp-slot').first()).toHaveAttribute('data-stamp', 'dynasty:elam')
    expect(await page.locator('.pp-slot[data-stamp^="dynasty:"]').count()).toBeGreaterThanOrEqual(40)
    await expect(page.locator('.pp-slot[data-filled]')).toHaveCount(0)
    await expect(page.getByTestId('passport-next').first()).toHaveAttribute('href', '/dynasty/elam')
    expect((await context.cookies()).map((c) => c.name).filter((n) => /session/.test(n))).toEqual([])
  })

  test('a glance earns nothing; reading the dossier earns its stamp, with a notice', async ({ page }) => {
    await read(page, '/dynasty/medes', { seconds: 5, depth: 1 })
    expect(await stamps(page)).toEqual([])
    await page.clock.runFor(10_000)
    await page.evaluate(() => window.scrollTo(0, 0))
    // 21 s in front: the stamp comes at 20 s, and its notice stays four seconds
    await page.clock.runFor(6_000)
    await expect.poll(() => stamps(page)).toEqual(['dynasty:medes'])
    const toast = page.getByTestId('passport-toasts').locator('.pp-toast').first()
    await expect(toast).toContainText('ماد')
    await expect(toast.getByRole('link', { name: 'گذرنامه' })).toHaveAttribute('href', '/passport')
    await page.goto('/passport')
    await expect(page.locator('.pp-slot[data-stamp="dynasty:medes"]')).toHaveAttribute('data-filled', 'true')
    await expect(page.getByTestId('passport-count')).toContainText('۱')
  })

  test('time alone is not a read: twenty seconds at the top of a long dossier earn nothing', async ({ page }) => {
    await read(page, '/dynasty/achaemenids', { seconds: 30, depth: 0 })
    expect(await stamps(page)).toEqual([])
  })

  test('the stamp that completes an era brings its badge', async ({ page }) => {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ v: 1, stamps: { 'dynasty:elam': T, 'dynasty:achaemenids': T } })] as const)
    await read(page, '/dynasty/medes', { seconds: 21, depth: 1 })
    const toasts = page.getByTestId('passport-toasts')
    await expect(toasts).toContainText('ماد')
    // one notice at a time: the badge waits for the stamp's notice to go
    await expect(toasts.locator('.pp-toast')).toHaveCount(1)
    await toasts.getByRole('button', { name: 'بستن' }).click()
    await expect(toasts.locator('.pp-toast[data-kind="badge"]')).toContainText('ایران باستان')
    await page.goto('/passport')
    await expect(page.locator('.pp-badge[data-badge="ancient"]')).toHaveAttribute('data-earned', 'true')
    await expect(page.locator('.pp-badge[data-badge="classical"]')).not.toHaveAttribute('data-earned', 'true')
  })

  test('the daily pages: a short look at today in history earns its stamp', async ({ page }) => {
    await read(page, '/today', { seconds: 9, depth: 0 })
    await expect.poll(() => stamps(page)).toEqual(['today'])
  })

  for (const [label, raw] of [
    ['broken JSON', '{"v":1,"stamps":{'],
    ['another version', JSON.stringify({ v: 99, stamps: { 'dynasty:elam': T } })],
    ['bad entries', JSON.stringify({ v: 1, stamps: { 'dynasty:<img src=x>': T, quiz: 'yesterday', 'dynasty:elam': T } })],
  ] as const) {
    test(`a corrupted store (${label}) is read safely, and the next stamp repairs it`, async ({ page }) => {
      await page.addInitScript(([k, v]) => { if (!sessionStorage.getItem('seeded')) { localStorage.setItem(k, v); sessionStorage.setItem('seeded', '1') } }, [KEY, raw] as const)
      for (const path of ['/passport', '/', '/dynasty/elam']) {
        await page.goto(path)
        await hydrated(page)
        await expect(page.locator('h1').first()).toBeVisible()
      }
      await read(page, '/dynasty/medes', { seconds: 25, depth: 1 })
      await expect.poll(() => stamps(page)).toContain('dynasty:medes')
      const stored = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), KEY)
      expect(stored.v).toBe(1)
      expect(Object.keys(stored.stamps).every((id: string) => /^(dynasty|figure):[a-z0-9-]+$|^(birthday|today|quiz|quiz-week)$/.test(id))).toBe(true)
    })
  }

  test('pages read before the passport existed become stamps, quietly', async ({ page }) => {
    await page.addInitScript((t) => localStorage.setItem('iiraan-progress:reading', JSON.stringify({ v: 1, recent: [], seen: { '/dynasty/sasanians': { at: t, pct: 0.8 }, '/dynasty/parthians': { at: t, pct: 0.1 } } })), T)
    await page.goto('/')
    await hydrated(page)
    await expect.poll(() => stamps(page)).toEqual(['dynasty:sasanians'])
    await expect(page.getByTestId('passport-toasts').locator('.pp-toast')).toHaveCount(0)
  })

  test('/explore nudges toward the nearest badge, with the dynasty that brings it closer', async ({ page }) => {
    await page.goto('/explore')
    await hydrated(page)
    await expect(page.getByTestId('passport-hint')).toHaveAttribute('data-state', 'invite')
    await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:elam': T } })
    await page.reload()
    await hydrated(page)
    const hint = page.getByTestId('passport-hint')
    await expect(hint).toContainText('۲ مُهر تا نشان «ایران باستان»')
    await expect(hint.getByRole('link', { name: 'ماد' })).toHaveAttribute('href', '/dynasty/medes')
  })

  test('answering the daily quiz stamps the passport', async ({ page }) => {
    await page.goto('/quiz')
    await hydrated(page)
    await page.getByTestId('daily-quiz').locator('.rt-quiz-opt').first().click()
    await expect(page.locator('.rt-quiz-verdict')).toBeVisible()
    await expect.poll(() => stamps(page)).toContain('quiz')
  })

  test('the share link carries only a count, with its own card; it is not for search engines', async ({ page, request }) => {
    await page.goto('/passport/s/9')
    await expect(page.getByTestId('passport-share')).toContainText('۹ مُهر از')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/passport\/9\.jpg$/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    expect((await request.get('/og/passport/9.jpg')).status()).toBe(200)
    expect((await request.get('/passport/s/999')).status()).toBe(404)
    expect((await request.get('/passport/s/abc')).status()).toBe(404)
  })

  test('a reader with stamps can share the count from the passport', async ({ page }) => {
    await page.addInitScript(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify({ v: 1, stamps: { 'dynasty:elam': T, 'dynasty:medes': T, quiz: T } })] as const)
    await page.goto('/passport')
    await hydrated(page)
    await expect(page.getByTestId('passport-count')).toContainText('۲')
    await expect(page.locator('.pp-share a', { hasText: 'تلگرام' })).toHaveAttribute('href', /passport%2Fs%2F2/)
  })
})
