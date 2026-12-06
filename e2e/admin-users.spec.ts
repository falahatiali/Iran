/* The admin users panel: only an admin sees who registered. Guests see a sign-in form; other readers are refused. */
import fs from 'node:fs'
import { adminEmail, asNewVisitor, dismissConsent, expect, openAccountMenu, registerAndVerify, signOutViaMenu, test, unique } from './accounts'

const SHOTS = '/workspace/admin-users-shots'
const password = 'cypress-of-kashmar'

test.describe('the admin users panel', () => {
  test('a guest at /admin/users sees the sign-in form, not the list', async ({ page }) => {
    await asNewVisitor(page)
    await page.goto('/admin/users')
    await dismissConsent(page)
    await expect(page.getByRole('heading', { name: 'ورود مدیر' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'کاربران ثبت‌نام‌شده' })).toHaveCount(0)
    await expect(page.getByLabel('شمار کاربران')).toHaveCount(0)
  })

  test('a signed-in reader is refused, and an admin sees who registered', async ({ page }, info) => {
    await asNewVisitor(page)
    const readerEmail = unique('arash')
    await registerAndVerify(page, readerEmail, password, 'آرش خواننده')
    await page.goto('/admin/users')
    await dismissConsent(page)
    await expect(page.getByText('دسترسی ندارید.')).toBeVisible()
    await expect(page.getByRole('heading', { name: 'کاربران ثبت‌نام‌شده' })).toHaveCount(0)

    await signOutViaMenu(page)
    await registerAndVerify(page, adminEmail, password, 'مدیر آزمایش')
    await openAccountMenu(page)
    await expect(page.getByRole('menuitem', { name: 'کاربران ثبت‌نام‌شده' })).toBeVisible()
    await page.getByRole('menuitem', { name: 'کاربران ثبت‌نام‌شده' }).click()
    await expect(page).toHaveURL(/\/admin\/users/)
    await expect(page.getByRole('heading', { name: 'کاربران ثبت‌نام‌شده' })).toBeVisible()
    await expect(page.getByLabel('شمار کاربران')).toBeVisible()
    const list = page.locator('.ih-admin-users')
    await expect(list.getByText('آرش خواننده')).toBeVisible()
    await expect(list.getByText(readerEmail)).toBeVisible()
    await expect(list.getByText('مدیر آزمایش')).toBeVisible()
    await expect(list.getByText('مدیر', { exact: true })).toBeVisible()
    await expect(list.getByText('خواننده', { exact: true })).toBeVisible()
    await expect(list.getByText('پیوند تأیید').first()).toBeVisible()

    await page.getByLabel('جستجو').fill('آرش')
    await page.getByRole('button', { name: 'جستجو' }).click()
    await expect(list.getByText('آرش خواننده')).toBeVisible()
    await expect(list.getByText('مدیر آزمایش')).toHaveCount(0)

    fs.mkdirSync(SHOTS, { recursive: true })
    await page.getByRole('button', { name: 'پاک کردن' }).click()
    await expect(list.getByText('مدیر آزمایش')).toBeVisible()
    await page.screenshot({ path: `${SHOTS}/admin-users-${info.project.name}.png`, fullPage: true })
  })
})
