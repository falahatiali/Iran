/* «خانه و حریم»: the walks, what stays closed, the plan's honest label, the sources. */
import { test, expect, hydrated } from './fixtures'

test('a male guest stops at the curtain; the woman guest is received inside; the plan says what it is', async ({ page }) => {
  await page.goto('/house'); await hydrated(page)
  await expect(page.locator('.hs-fig figcaption')).toContainText('نه نقشهٔ دقیق یک خانهٔ خاص')
  await page.getByRole('tab', { name: /مهمان مرد/ }).click()
  await page.getByRole('button', { name: /گام بعد/ }).click()
  await page.getByRole('button', { name: /گام بعد/ }).click()
  await page.getByRole('button', { name: /گام بعد/ }).click()
  await expect(page.locator('li[data-on="1"]')).toContainText('بسته بود')
  await expect(page.locator('g[data-s="closed"]').first()).toBeVisible()
  await expect(page.locator('li[data-on="1"] .hs-cite')).toHaveAttribute('href', /iranicaonline\.org\/articles\/andarun/)
  await page.getByRole('tab', { name: /مهمان زن/ }).click()
  await expect(page.locator('.hs-steps li')).toHaveCount(3)
  await expect(page.locator('.hs-more')).toContainText('کم‌بضاعت')
})
