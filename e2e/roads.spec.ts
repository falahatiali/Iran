import { test, expect, hydrated } from './fixtures'

test('the roads page switches between the three roads', async ({ page }) => {
  await page.goto('/roads')
  await hydrated(page)
  await expect(page.locator('.rd-body h2')).toHaveText('راه شاهی')
  await page.getByRole('tab', { name: 'راه ابریشم در ایران' }).click()
  await expect(page.locator('.rd-body h2')).toHaveText('راه ابریشم در ایران')
  await expect(page.locator('.rd-map svg')).toContainText('سمرقند')
})
