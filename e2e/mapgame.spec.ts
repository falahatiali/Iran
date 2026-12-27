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
  await page.getByRole('button', { name: 'شهرها', exact: true }).click()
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
  await page.getByRole('button', { name: 'استان‌ها' }).click()
  await expect(page.locator('.pl-target')).toContainText('استان')
  await expect(page.locator('.mg-dot')).toHaveCount(0)
  await page.locator('.mg-land[data-province="kerman"]').click()
  await expect(page.locator('.mg-say')).not.toBeEmpty()
})
