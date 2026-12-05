/* Iranian festivals: the landing (/festivals) with its year ring and live countdown, a festival page with its
 * citations and sources, and the ways in (menu, home box). */
import { expect, test } from './fixtures'
import { hydrated } from './fixtures'
import type { Page } from '@playwright/test'

/** Every node of every JSON-LD block on the page (script text is not visible text, so read it in the page). */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const jsonLd = (page: Page): Promise<Array<Record<string, any>>> => page.evaluate(() =>
  [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((s) => {
    const d = JSON.parse(s.textContent ?? '{}')
    return d['@graph'] ?? [d]
  }))

const isPhone = (testInfo: { project: { name: string } }) => testInfo.project.name === 'mobile'

test('landing: every festival has a card, the ring marks the dated ones, the countdown runs after hydration', async ({ page }) => {
  await page.goto('/festivals')
  await expect(page.getByRole('heading', { level: 1, name: 'جشن‌های ایرانی' })).toBeVisible()
  const cards = page.locator('a.fest-card')
  await expect(cards).toHaveCount(20)
  await expect(page.locator('.fest-wheel a.fw-marker')).toHaveCount(19)
  await hydrated(page)
  const next = page.locator('.fest-next')
  await expect(next.getByRole('heading', { level: 2 })).not.toHaveText('…')
  await expect(next.locator('dl[aria-label="زمان مانده"], :text("امروز جشن است")').first()).toBeVisible()
  // the needle marks today once the client knows the date
  await expect(page.locator('.fw-needle')).toHaveCount(1)
  // structured data: a collection of all twenty
  const nodes = await jsonLd(page)
  const list = nodes.find((n) => n['@type'] === 'CollectionPage')!.mainEntity.itemListElement
  expect(list).toHaveLength(20)
})

test('the ring: focusing a festival names it in the centre, and a click opens its page', async ({ page }) => {
  await page.goto('/festivals')
  await hydrated(page)
  const sadeh = page.locator('.fest-wheel a.fw-marker[href="/festivals/sadeh"]')
  await sadeh.focus()
  await expect(page.locator('.fest-wheel [aria-live]')).toContainText('سده')
  await sadeh.click()
  await expect(page).toHaveURL(/\/festivals\/sadeh$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('سده')
})

test('a festival page: citations point into the numbered sources, contested claims are marked, our view stands apart', async ({ page }) => {
  test.setTimeout(90_000) // every photo is scrolled to and waited for
  await page.goto('/festivals/sadeh')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('سده')
  const sources = page.locator('#sources ol > li')
  expect(await sources.count()).toBeGreaterThanOrEqual(5)
  const cite = page.locator('a.fest-cite').first()
  const href = await cite.getAttribute('href')
  expect(href).toMatch(/^#src-[\w-]+$/)
  await expect(page.locator(href!)).toHaveCount(1)
  await expect(page.locator('.fest-contested').first()).toBeVisible()
  await expect(page.getByRole('heading', { name: 'نگاه ما' })).toBeVisible()
  // every photo on the page is a local file that loads
  const imgs = page.locator('article img')
  const n = await imgs.count()
  expect(n).toBeGreaterThan(1)
  for (let i = 0; i < n; i++) {
    const img = imgs.nth(i)
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
    expect(await img.getAttribute('src')).toMatch(/^\/media\/festivals\//)
  }
  // an Event in the structured data, with a date
  const event = JSON.stringify(await jsonLd(page))
  expect(event).toContain('"Event"')
  expect(event).toMatch(/"startDate":"\d{4}-\d{2}-\d{2}"/)
})

test('an unknown festival is a 404', async ({ page }) => {
  const res = await page.goto('/festivals/atlantis')
  expect(res?.status()).toBe(404)
})

test('the home box and the menu lead to the festivals', async ({ page }, testInfo) => {
  await page.goto('/')
  await hydrated(page)
  const box = page.getByRole('region', { name: 'جشن‌های ایرانی' })
  await box.scrollIntoViewIfNeeded()
  await box.getByRole('link', { name: /همهٔ جشن‌ها/ }).click()
  await expect(page).toHaveURL(/\/festivals$/)
  if (!isPhone(testInfo)) {
    const nav = page.getByRole('navigation', { name: 'ناوبری اصلی' })
    await nav.getByRole('button', { name: 'تاریخ' }).click()
    await expect(nav.getByTestId('nav-history').getByRole('menuitem', { name: /جشن‌های ایرانی/ })).toBeVisible()
  }
})

test('with reduced motion the ring is drawn still', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce', locale: 'fa-IR', timezoneId: 'Asia/Tehran' })
  const page = await ctx.newPage()
  await page.goto('/festivals')
  const anim = await page.locator('.fw-month').first().evaluate((el) => getComputedStyle(el).animationName)
  expect(anim).toBe('none')
  await ctx.close()
})
