/* «شعر پنهان در نام تو»: one real Hafez opening per letter, each with its ghazal number and link; another round changes them. */
import { test, expect, hydrated } from './fixtures'

test('a name gives one opening per letter, each starting with that letter and linking to its ghazal', async ({ page }) => {
  await page.goto('/name-poem'); await hydrated(page)
  await page.getByRole('textbox', { name: 'نام', exact: true }).fill('مریم')
  const items = page.getByTestId('np-lines').locator('li')
  await expect(items).toHaveCount(4)
  const firsts = await items.locator('.np-first').allTextContents()
  expect(firsts.join('')).toBe('مریم')
  await expect(items.first().locator('.np-loc')).toContainText('حافظ، غزل')
  await expect(items.first().getByRole('link')).toHaveAttribute('href', /\/library\/hafez\/ghazal\/\d+$/)
  await expect(page.locator('.np-fine')).toContainText('نه با معنا')
})

test('a link opens already made, and another round changes the poem', async ({ page }) => {
  await page.goto('/name-poem?n=%D8%B9%D9%84%DB%8C'); await hydrated(page)
  const items = page.getByTestId('np-lines').locator('li')
  await expect(items).toHaveCount(3)
  const before = await items.allTextContents()
  await page.getByRole('button', { name: /غزل‌های دیگر/ }).click()
  await expect(page).toHaveURL(/r=1/)
  expect(await items.allTextContents()).not.toEqual(before)
})
