/* «هفت خاندان بزرگ»: the landing (/houses) with its seven cards and map, a house page with its labelled layers,
 * citations and sources, and the way in from the menu's registry (search). */
import { expect, test } from './fixtures'

test('landing: seven cards, the map leaves out the house whose seat is unknown, emblems are marked as the site\'s own', async ({ page }) => {
  await page.goto('/houses')
  await expect(page.getByRole('heading', { level: 1, name: 'هفت خاندان پنهان پشت تاج ایران' })).toBeVisible()
  const cards = page.locator('a.house-card')
  await expect(cards).toHaveCount(7)
  await expect(page.locator('header svg[role="img"] a.civ-map-dot')).toHaveCount(6)
  await expect(page.getByText('جایگاه خاندان وراز دانسته نیست').first()).toBeVisible()
  await expect(page.getByText('طرح خود سایت است، نه نشان تاریخی')).toBeVisible()
  await cards.first().click()
  await expect(page).toHaveURL(/\/houses\/suren$/)
  await expect(page.getByRole('heading', { level: 1, name: 'خاندان سورن' })).toBeVisible()
})

test('a house page: layers are labelled, citations point into the sources, gaps and our view stand apart', async ({ page }) => {
  await page.goto('/houses/karen')
  await expect(page.getByRole('heading', { level: 1, name: 'خاندان کارن' })).toBeVisible()
  await expect(page.locator('section[data-layer="evidence"] .house-layer').first()).toHaveText('سند')
  await expect(page.locator('section[data-layer="legend"] .house-layer').first()).toHaveText('افسانه و تبارنامه')
  const href = await page.locator('a.house-cite').first().getAttribute('href')
  expect(href).toMatch(/^#src-[\w-]+$/)
  await expect(page.locator(href!)).toHaveCount(1)
  await expect(page.getByRole('heading', { name: 'آنچه نمی‌دانیم' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'نگاه ما' })).toBeVisible()
  await expect(page.getByText('طرح سایت، نه نشان تاریخی')).toBeVisible()
  // every photo is a local file that loads
  for (const img of await page.locator('article img').all()) {
    await img.scrollIntoViewIfNeeded()
    await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.complete && el.naturalWidth > 0)).toBe(true)
  }
})

test('a thin house says so, and an unknown house is a 404', async ({ page }) => {
  await page.goto('/houses/zik')
  await expect(page.getByText('سند اندک').first()).toBeVisible()
  const res = await page.goto('/houses/stark')
  expect(res?.status()).toBe(404)
})
