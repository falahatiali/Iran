/* «نقشه‌بازی»: a whole round of cities, the zoom, and the names on the free map. Runs on a phone and a desktop. */
import type { Page } from '@playwright/test'
import { MAP_CITIES } from '../src/data/mapgame/cities'
import { asNewVisitor, dismissConsent, expect, test } from './accounts'
import { hydrated } from './fixtures'

async function open(page: Page) {
  await asNewVisitor(page)
  await page.goto('/mapgame')
  await dismissConsent(page)
  await hydrated(page)
  await expect(page.locator('.pl-target')).toContainText('کجاست')
}

test('a round of cities can be played to its end', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'شهرهای بزرگ' }).click()
  await expect(page.locator('.mg-dot')).toHaveCount(MAP_CITIES.length)
  await expect(page.locator('.mg-name')).toHaveCount(0)
  for (let i = 1; i <= 10; i++) {
    await expect(page.locator('.mg-count')).toContainText(`پرسش ${i.toLocaleString('fa-IR')} از`)
    const name = await page.locator('.pl-target b').innerText()
    const slug = MAP_CITIES.find((c) => c[1] === name)![0]
    // by keyboard: the dot's own place on a small screen may be shared with its neighbours
    await page.locator(`.mg-dot[data-city="${slug}"]`).press('Enter')
    await expect(page.locator('.mg-say')).toHaveText('درست بود!')
  }
  await expect(page.locator('.pl-result')).toContainText('۱۰ از ۱۰')
})

test('the free map zooms, names more cities and opens a city', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'گشت روی نقشه' }).click()
  await expect(page.locator('.mg-name').first()).toBeVisible()
  const far = await page.locator('.mg-name').count()
  await page.getByRole('button', { name: 'بزرگ‌تر' }).click()
  await page.getByRole('button', { name: 'بزرگ‌تر' }).click()
  await expect.poll(() => page.locator('.mg-name').count()).toBeGreaterThan(far)
  await page.getByRole('button', { name: 'همهٔ ایران' }).click()
  await page.locator('.mg-dot[data-city="shiraz"]').press('Enter')
  await expect(page.locator('.mg-card')).toContainText('شیراز')
  await expect(page.locator('.mg-card a')).toHaveAttribute('href', '/city/shiraz')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
})

test('a province question shows no city dots and takes a tap', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  await expect(page.locator('.pl-target')).toContainText('استان')
  await expect(page.locator('.mg-dot')).toHaveCount(0)
  await page.locator('.mg-land[data-province="kerman"]').click()
  await expect(page.locator('.mg-say')).not.toBeEmpty()
})

for (const [tab, word] of [['شهرستان‌ها', 'شهرستان'], ['شهرهای کوچک', 'شهر'], ['روستاها (چالش بیشتر)', 'روستای']] as const) {
  test(`${tab}: the question names its province and only that province's dots are drawn`, async ({ page }) => {
    await open(page)
    await page.getByRole('button', { name: tab }).click()
    await expect(page.locator('.pl-target')).toContainText('در استان')
    await expect(page.locator('.pl-target')).toContainText(word)
    const province = await page.locator('.mg-land[data-focus]').getAttribute('data-province')
    const name = await page.locator('.pl-target b').innerText()
    const ids = await page.locator('.mg-dot').evaluateAll((els) => els.map((e) => e.getAttribute('data-city')!))
    expect(ids.length).toBeGreaterThanOrEqual(4)
    expect(ids.length).toBeLessThan(150)
    if (tab === 'شهرستان‌ها') expect(ids.every((id) => id.startsWith(`c:${province}:`))).toBe(true)
    await page.locator(`.mg-dot[aria-label="${name}"]`).press('Enter')
    await expect(page.locator('.mg-say')).toHaveText('درست بود!')
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  })
}

test('the free map brings in county centres and towns as it is zoomed', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'گشت روی نقشه' }).click()
  await expect(page.locator('.mg-dot')).toHaveCount(MAP_CITIES.length)
  for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'بزرگ‌تر' }).click()
  await expect(page.locator('.mg-dot[data-city^="c:"]').first()).toBeAttached()
  const radii = await page.locator('.mg-dot').evaluateAll((els) => [...new Set(els.map((e) => e.getAttribute('r')))])
  expect(radii).toHaveLength(1)
})

test('the village list is fetched only when its button is pressed', async ({ page }) => {
  const asked: string[] = []
  page.on('request', (r) => { if (/\/assets\/villages-/.test(r.url())) asked.push(r.url()) })
  await open(page)
  await page.getByRole('button', { name: 'شهرهای کوچک' }).click()
  await expect(page.locator('.mg-dot').first()).toBeAttached()
  expect(asked).toHaveLength(0)
  await page.getByRole('button', { name: 'روستاها (چالش بیشتر)' }).click()
  await expect(page.locator('.pl-target')).toContainText('روستای')
  expect(asked).toHaveLength(1)
})

test('a county round draws the borders of its province, and the county area answers', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'شهرستان‌ها' }).click()
  await expect(page.locator('.mg-county').first()).toBeAttached()
  const province = await page.locator('.mg-land[data-focus]').getAttribute('data-province')
  expect(await page.locator('.mg-county[data-county]').count()).toBe(await page.locator('.mg-county').count())
  const name = await page.locator('.pl-target b').innerText()
  const own = page.locator(`.mg-county[data-county="c:${province}:${name}"]`)
  // the few counties without a border are answered by their dot
  if (await own.count()) await own.dispatchEvent('click')
  else await page.locator(`.mg-dot[aria-label="${name}"]`).press('Enter')
  await expect(page.locator('.mg-say')).toHaveText('درست بود!')
})

test('town and village rounds show county borders as a background only', async ({ page }) => {
  await open(page)
  for (const tab of ['شهرهای کوچک', 'روستاها (چالش بیشتر)']) {
    await page.getByRole('button', { name: tab }).click()
    await expect(page.locator('.mg-county').first()).toBeAttached()
    await expect(page.locator('.mg-county[data-county]')).toHaveCount(0)
  }
})
