/* «میان من و تو»: two towns give a straight-line distance, a midpoint and the nearest other town; the link carries the pick. */
import { test, expect, hydrated } from './fixtures'

test('two towns from a link show the distance, the midpoint and the nearest town, with the straight-line note', async ({ page }) => {
  await page.goto('/between?a=tabriz&b=shiraz'); await hydrated(page)
  await expect(page.getByTestId('bt-km')).toContainText('کیلومتر')
  await expect(page.getByTestId('bt-near').getByRole('link')).toHaveAttribute('href', /\/city\//)
  await expect(page.locator('.bt-fine')).toContainText('نه راه جاده')
  await expect(page.getByRole('heading', { level: 2 })).toContainText('تبریز تا شیراز')
})

test('typing two towns builds the result and the address keeps them', async ({ page }) => {
  await page.goto('/between'); await hydrated(page)
  await page.getByRole('combobox').first().fill('اصفهان')
  await page.getByRole('option').first().click()
  await page.getByRole('combobox').first().fill('مشهد')
  await page.getByRole('option').first().click()
  await expect(page.getByTestId('bt-km')).toBeVisible()
  await expect(page).toHaveURL(/\?a=.+&b=.+|\?b=.+&a=.+/)
  await page.getByRole('button', { name: /را بردار/ }).first().click()
  await expect(page.getByTestId('bt-km')).toHaveCount(0)
})
