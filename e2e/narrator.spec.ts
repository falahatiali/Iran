/* «از راوی بپرس»: a guest meets the wall; a member asks and is read a passage of the site with its page; a question
 * the texts do not answer gets a plain "nothing found"; the admin sees what was asked. */
import { adminEmail, adminPassword, asNewVisitor, expect, registerAndVerify, signInOrRegister, test, unique } from './accounts'
import { hydrated } from './fixtures'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('a guest sees the wall; a member asks, gets passages with their pages, and a plain answer when nothing fits', async ({ page }) => {
  await page.goto('/ask')
  await hydrated(page)
  await expect(page.getByTestId('member-wall')).toContainText('از راوی بپرس')
  await expect(page.getByTestId('narrator-input')).toHaveCount(0)

  await registerAndVerify(page, unique('narrator'), 'pasargadae-cypress-58', 'پرسنده')
  await page.goto('/ask')
  await hydrated(page)
  await expect(page.getByTestId('member-wall')).toHaveCount(0)
  await page.getByTestId('narrator-input').fill('کوروش چگونه مرد؟')
  await page.getByTestId('narrator-send').click()
  const first = page.getByTestId('narrator-answers').locator('li').first()
  await expect(first).toContainText('کوروش')
  await expect(first.getByRole('link', { name: 'کوروش بزرگ' })).toHaveAttribute('href', /^\/king\/cyrus-ii#death/)

  await page.getByTestId('narrator-input').fill('قیمت بیت کوین چقدر است')
  await page.getByTestId('narrator-send').click()
  await expect(page.getByTestId('narrator-status')).toContainText('چیزی برای این پرسش نیافتم')
  await expect(page.getByTestId('narrator-answers')).toHaveCount(0)
})

test('the admin sees the questions, and which found nothing', async ({ page }) => {
  await signInOrRegister(page, adminEmail, adminPassword, 'مدیر')
  await page.goto('/ask')
  await hydrated(page)
  await page.getByTestId('narrator-input').fill('پرسشی که هیچ متنی ندارد زعفران')
  await page.getByTestId('narrator-send').click()
  await expect(page.getByTestId('narrator-status')).toContainText('نیافتم')
  await page.goto('/admin/gates')
  await expect(page.getByTestId('narrator-asks')).toContainText('پرسشی که هیچ متنی ندارد زعفران')
  await expect(page.getByTestId('narrator-asks').locator('li').first()).toContainText('پاسخی نیافت')
})
