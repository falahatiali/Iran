/* «عروسی در هفت اقلیم»: the landing, a region page with labelled and sourced customs, and the two-region comparison. */
import { test, expect, hydrated } from './fixtures'

test('the landing shows the three labels, seven regions, the missing-sources note and the comparison', async ({ page }) => {
  await page.goto('/weddings'); await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('از خواستگاری تا پاگشا')
  await expect(page.locator('.wd-legend .wd-label')).toHaveText(['منبع مکتوب', 'گزارش وب', 'دیده‌شده در فیلم یا شبکه‌های اجتماعی'])
  await expect(page.locator('.wd-card')).toHaveCount(7)
  await expect(page.getByTestId('wd-honest')).toContainText('هیچ رسمی با این دو برچسب در سایت نیست')
  await page.getByLabel('اقلیم نخست').selectOption('baluchistan')
  await page.getByLabel('اقلیم دوم').selectOption('shiraz')
  await expect(page.getByRole('table')).toContainText('شب عروسی در خانهٔ عروس')
  await expect(page.getByRole('table')).toContainText('در منبع‌ها نیامده')
  await expect(page.getByTestId('wd-shared')).toContainText('جاهای خالی یعنی «در منبع‌ها نیامده»')
})

test('a region page lists customs by stage, each with its label, a link to the article and a locator', async ({ page }) => {
  await page.goto('/weddings'); await hydrated(page)
  await page.getByRole('link', { name: /گیلان و تالش/ }).click()
  await expect(page).toHaveURL(/\/weddings\/gilan$/)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('عروسی در گیلان و تالش')
  const first = page.locator('.wd-custom').first()
  await expect(first.locator('.wd-label')).toHaveText('منبع مکتوب')
  await expect(first.locator('a')).toHaveAttribute('href', /iranicaonline\.org\/articles\/gilan-xiii-kinship/)
  await expect(page.locator('.wd-scope')).toContainText('این صفحه از کجا می‌گوید')
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('خواستگاری')
  await page.getByRole('link', { name: /بلوچستان/ }).first().click()
  await expect(page).toHaveURL(/\/weddings\/baluchistan$/)
  expect((await page.goto('/weddings/nowhere'))!.status()).toBe(404)
})
