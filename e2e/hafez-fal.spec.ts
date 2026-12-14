import { test, expect, hydrated } from './fixtures'

test('fal: the prayer comes first, then the wheel turns and one ghazal comes with its reading', async ({ page }) => {
  await page.goto('/library/hafez')
  await hydrated(page)
  await page.getByRole('link', { name: 'فال حافظ' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'فال حافظ' })
  await expect(dialog.getByText('تو محرم هر رازی،')).toBeVisible()
  await dialog.getByRole('button', { name: /نیت کردم/ }).click({ timeout: 15_000 })
  await expect(page).toHaveURL(/\/library\/hafez\/ghazal\/\d+\?fal=1$/, { timeout: 20_000 })
  await expect(page.getByRole('heading', { name: /^غزل/, level: 1 })).toBeVisible()
  await expect(page.locator('.falm')).toContainText('برداشت این سایت')
  await expect(page.getByRole('heading', { name: 'تفسیر بیت‌به‌بیت' })).toBeVisible()
})

test('fal: Escape closes the prayer without drawing', async ({ page }) => {
  await page.goto('/library/hafez')
  await hydrated(page)
  await page.getByRole('link', { name: 'فال حافظ' }).first().click()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page).toHaveURL(/\/library\/hafez$/)
})
