import { test, expect, hydrated } from './fixtures'

test('the atlas lists the dynasties of the chosen year', async ({ page }) => {
  await page.goto('/atlas')
  await hydrated(page)
  const slider = page.getByRole('slider')
  await slider.fill('-500')
  await expect(page.getByRole('heading', { name: 'در این سال' })).toBeVisible()
  await expect(page.locator('.at-list').getByRole('link', { name: /هخامنشیان/ }).first()).toBeVisible()
  await slider.fill('1100')
  await expect(page.locator('.at-list').getByRole('link', { name: /هخامنشیان/ })).toHaveCount(0)
})

test('my city is kept in this browser and placed on the map', async ({ page }) => {
  await page.goto('/atlas')
  await hydrated(page)
  await page.getByRole('slider').fill('-500')
  await page.getByLabel('شهر من').fill('شیراز')
  await page.locator('.at-city li button').first().click()
  await expect(page.locator('.at-where')).toContainText('شیراز')
  await page.reload()
  await hydrated(page)
  await expect(page.locator('.at-city')).toContainText('برداشتن')
})
