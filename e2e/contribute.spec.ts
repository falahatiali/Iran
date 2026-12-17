/* «پیشنهاد اصلاح»: a guest is sent to sign in, a reader proposes a correction and sees it wait, an admin accepts it,
 * and the reader then holds «نشان بیهقی». Only the admin sees the admin tab. */
import { asNewVisitor, adminEmail, adminPassword, dismissConsent, expect, registerAndVerify, signInOrRegister, test, unique } from './accounts'
import { hydrated } from './fixtures'

const password = 'pasargadae-cypress-58'
const proposal = 'سال درست این رویداد ۵۳۹ پیش از میلاد است، نه سالی که در صفحه آمده است.'

test('a guest sees the way in, not the form', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/contribute')
  await dismissConsent(page)
  await expect(page.getByTestId('contribute-page')).toHaveAttribute('data-ready', 'true')
  await expect(page.getByTestId('contribute-form')).toHaveCount(0)
  await expect(page.getByRole('link', { name: 'ثبت‌نام رایگان' })).toBeVisible()
})

test('a reader proposes, an admin accepts, the reader gets «نشان بیهقی»', async ({ page, browser }) => {
  await asNewVisitor(page)
  const email = unique('contrib')
  await registerAndVerify(page, email, password, 'پیشنهاددهنده')
  await page.goto('/contribute?page=/dynasty/elam')
  await hydrated(page)
  await expect(page.getByLabel('صفحه', { exact: true })).toHaveValue('/dynasty/elam')

  await page.getByLabel('پیشنهاد تو').fill('کوتاه')
  await page.getByRole('button', { name: 'پیشنهاد را بفرست' }).click()
  await expect(page.getByRole('alert')).toContainText('کوتاه است')

  await page.getByLabel('پیشنهاد تو').fill(proposal)
  await page.getByRole('button', { name: 'پیشنهاد را بفرست' }).click()
  await expect(page.getByTestId('contribute-done')).toBeVisible()
  const mine = page.getByTestId('contribute-list').locator('.ct-item')
  await expect(mine).toHaveCount(1)
  await expect(mine).toContainText('در انتظار')

  // the admin, in another browser
  const ctx = await browser.newContext()
  const admin = await ctx.newPage()
  await asNewVisitor(admin)
  await signInOrRegister(admin, adminEmail, adminPassword, 'مدیر آزمایش')
  await admin.goto('/admin/contributions')
  await hydrated(admin)
  const row = admin.getByTestId('admin-contribution').filter({ hasText: proposal })
  await expect(row).toBeVisible()
  await expect(row).toContainText('پیشنهاددهنده')
  await row.getByLabel('یادداشت برای نویسنده').fill('سپاس، اصلاح شد')
  await row.getByRole('button', { name: 'بپذیر' }).click()
  await expect(admin.getByTestId('admin-contribution').filter({ hasText: proposal })).toHaveCount(0)
  await admin.getByRole('button', { name: 'پذیرفته‌شده' }).click()
  await expect(admin.getByTestId('admin-contribution').filter({ hasText: proposal })).toContainText('پذیرفته شد')
  await ctx.close()

  // the reader sees the decision, the note, and the medal
  await page.reload()
  await hydrated(page)
  await expect(page.getByTestId('contribute-list').locator('.ct-item')).toContainText('پذیرفته شد')
  await expect(page.getByTestId('contribute-list')).toContainText('سپاس، اصلاح شد')
  await page.goto('/medals/grand-beyhaqi')
  await hydrated(page)
  await expect(page.getByTestId('medal-page')).toHaveAttribute('data-grade', '1', { timeout: 15_000 })
})

test('an ordinary reader is refused at the admin tab', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('plain'), password, 'خوانندهٔ ساده')
  await page.goto('/admin/contributions')
  await dismissConsent(page)
  await expect(page.getByText('دسترسی ندارید.')).toBeVisible()
  await expect(page.getByTestId('admin-contributions')).toHaveCount(0)
})
