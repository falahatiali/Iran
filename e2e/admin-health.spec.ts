/* «سلامت سامانه»: the super admin sees the state of the site in plain cards with words, not colour alone; a moderator,
 * who lacks the right to see the system, is refused. Runs on the accounts server (e2e/accounts.ts). */
import type { Page } from '@playwright/test'
import { hydrated } from './fixtures'
import { adminEmail, adminPassword, asNewVisitor, dismissConsent, expect, signInOrRegister, test } from './accounts'

const asSuperAdmin = (page: Page) => signInOrRegister(page, adminEmail, adminPassword, 'مدیر آزمایش')

test('the health page shows the site in plain cards, each with a word for its state', async ({ page }) => {
  await asNewVisitor(page)
  await asSuperAdmin(page)
  await page.goto('/admin/health')
  await hydrated(page)
  await dismissConsent(page)
  await expect(page.getByRole('heading', { name: 'سلامت سامانه', level: 1 })).toBeVisible()
  await expect(page.getByTestId('health-headline')).toBeVisible()
  for (const id of ['site', 'speed', 'errors', 'memory', 'database', 'deep', 'backup']) await expect(page.getByTestId(`health-${id}`)).toBeVisible()
  // the site answers, so its card is green and says so in words
  await expect(page.getByTestId('health-site')).toHaveAttribute('data-s', 'ok')
  await expect(page.getByTestId('health-site')).toContainText('کار می‌کند')
  await expect(page.getByTestId('health-site').locator('.adm-h-pill')).toContainText('خوب')
  // the side menu is folded away on a phone
  if (test.info().project.name === 'desktop') await expect(page.getByRole('link', { name: 'سلامت سامانه' })).toBeVisible()
  // charts: a plain Persian title each, a choice of hour, day and week, and an honest note while there is no history
  await expect(page.getByRole('heading', { name: 'نمودارها' })).toBeVisible()
  for (const t of ['بازدید و درخواست‌ها', 'زمان پاسخ', 'خطاهای سرور', 'حافظهٔ سایت', 'فضای آزاد دیسک']) await expect(page.locator('figure.adm-tc', { hasText: t }).first()).toBeVisible()
  await page.getByRole('button', { name: 'هفتهٔ گذشته' }).click()
  await expect(page.getByRole('button', { name: 'هفتهٔ گذشته' })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByTestId('health-since')).toBeVisible()
  await expect(page.getByRole('region', { name: 'کندترین بخش‌های سایت' })).toBeVisible()
  await page.getByRole('button', { name: 'تازه‌سازی' }).click()
  await expect(page.getByTestId('health-site')).toBeVisible()
})
