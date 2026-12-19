/* The upgraded admin panel: the dashboard's charts, a reader's file and its edit, roles and rights, and the one
 * super admin that nobody can touch. Runs on the accounts server (e2e/accounts.ts), where admin@e2e.test is the
 * bootstrap email and so the super admin. */
import type { Page } from '@playwright/test'
import { hydrated } from './fixtures'
import { accountTrigger, adminEmail, adminPassword, asNewVisitor, dismissConsent, expect, loginWithPassword, registerAndVerify, signInOrRegister, signOutViaMenu, test, unique } from './accounts'

const password = 'cypress-of-kashmar'

const asSuperAdmin = (page: Page) => signInOrRegister(page, adminEmail, adminPassword, 'مدیر آزمایش')

test.describe('the admin panel', () => {
  test('the dashboard greets the super admin and draws people, team and system', async ({ page }) => {
    await asNewVisitor(page)
    await asSuperAdmin(page)
    await page.goto('/admin')
    await hydrated(page)
    await dismissConsent(page)
    await expect(page.locator('.adm-hero-hello')).toBeVisible()
    await expect(page.locator('.adm-hero').getByText('مدیر ارشد')).toBeVisible()
    const insights = page.getByTestId('admin-insights')
    await expect(insights.getByRole('heading', { name: 'مردم، تیم و سامانه' })).toBeVisible()
    await expect(insights.getByLabel('شمار اعضا')).toBeVisible()
    await expect(insights.locator('figure.adm-trend, .adm-chart-empty').first()).toBeVisible()
    await expect(insights.getByRole('img', { name: /اعضای تیم به تفکیک نقش/ })).toBeVisible()
    await expect(insights.getByRole('region', { name: 'وزن جدول‌های پایگاه داده' })).toContainText('users')
    await insights.getByRole('button', { name: '۷ روز' }).click()
    await expect(insights.getByRole('button', { name: '۷ روز' })).toHaveAttribute('aria-pressed', 'true')
    await page.goto('/admin/roles')
    await hydrated(page)
    await expect(page.getByRole('heading', { name: 'نقش‌ها و دسترسی‌ها' })).toBeVisible()
    await expect(page.getByText('همیشه فقط یک مدیر ارشد هست.')).toBeVisible()
    const superRow = page.locator('.adm-matrix tbody tr[data-role=super_admin]')
    await expect(superRow).toHaveCount(1)
    await expect(superRow.getByText('محافظت‌شده')).toBeVisible()
  })

  test('the super admin edits a reader, makes them a moderator, and the moderator sees only their doors', async ({ page }) => {
    await asNewVisitor(page)
    const readerEmail = unique('siavash')
    await registerAndVerify(page, readerEmail, password, 'سیاوش آزمایش')
    await signOutViaMenu(page)

    await asSuperAdmin(page)
    await page.goto('/admin/users')
    await hydrated(page)
    await dismissConsent(page)
    await page.getByLabel('جستجو').fill(readerEmail)
    await page.getByRole('button', { name: 'جستجو' }).click()
    const list = page.locator('.ih-admin-users')
    await list.getByRole('button', { name: 'سیاوش آزمایش', exact: true }).click()

    const drawer = page.getByRole('dialog')
    await expect(drawer.getByRole('heading', { name: 'سیاوش آزمایش' })).toBeVisible()
    await expect(drawer.getByLabel('کارنامهٔ کاربر')).toBeVisible()
    await drawer.getByLabel('نام نمایشی').fill('سیاوش ویراسته')
    await drawer.getByRole('button', { name: 'ذخیرهٔ تغییرها' }).click()
    await expect(drawer.getByText('ذخیره شد.')).toBeVisible()
    await expect(drawer.getByRole('heading', { name: 'سیاوش ویراسته' })).toBeVisible()

    await drawer.getByRole('radio', { name: /^ناظر/ }).check()
    await expect(drawer.getByRole('switch', { name: /بررسی نظرها و گزارش‌ها/ })).toBeChecked()
    await drawer.getByRole('button', { name: 'ذخیرهٔ نقش' }).click()
    await expect(drawer.getByText('نقش «ناظر» ذخیره شد.')).toBeVisible()
    await expect(drawer.getByText('تغییر نقش')).toBeVisible()
    await drawer.getByRole('button', { name: 'بستن', exact: true }).click()
    await expect(page.getByRole('dialog')).toHaveCount(0)
    await expect(list.getByText('ناظر', { exact: true })).toBeVisible()

    // the super admin's own file: protected, with no role form
    await page.getByLabel('جستجو').fill(adminEmail)
    await page.getByRole('button', { name: 'جستجو' }).click()
    await list.locator('.adm-name-btn').first().click()
    await expect(page.getByRole('dialog').getByText('مدیر ارشد محافظت‌شده است.')).toBeVisible()
    await expect(page.getByRole('dialog').getByRole('button', { name: 'ذخیرهٔ نقش' })).toHaveCount(0)
    await page.keyboard.press('Escape')

    await page.goto('/admin/roles')
    await hydrated(page)
    await expect(page.locator('.adm-matrix').getByText(readerEmail)).toBeVisible()

    // the moderator: the panel opens with their doors only
    await signOutViaMenu(page)
    await loginWithPassword(page, readerEmail, password)
    await expect(accountTrigger(page)).not.toHaveAccessibleName('ورود یا ثبت‌نام')
    await page.goto('/admin')
    await hydrated(page)
    // the side menu folds away on a phone, so its links are counted, not looked at
    const nav = page.locator('.adm-nav')
    await expect(page.locator('.adm-hero').getByText('ناظر')).toBeVisible()
    await expect(page.getByText(/گزارش‌های آمار برای نقش «ناظر» باز نیست/)).toBeVisible()
    await expect(nav.locator('a[href="/admin/comments"]')).toHaveCount(1)
    await expect(nav.locator('a[href="/admin/audience"]')).toHaveCount(0)
  })

  test('the email campaigns studio lists the 5 paused templates, previews live RTL HTML, and saves edits', async ({ page }) => {
    await asNewVisitor(page)
    await asSuperAdmin(page)
    await page.goto('/admin/campaigns')
    await hydrated(page)
    await dismissConsent(page)
    const studio = page.getByTestId('admin-campaigns')
    await expect(studio.getByRole('heading', { name: 'کمپین‌های ایمیل' })).toBeVisible()
    const tabs = studio.getByRole('tab')
    await expect(tabs).toHaveCount(5)
    await expect(tabs.first()).toContainText('متوقف')
    await expect(studio.locator('iframe[title="پیش‌نمایش ایمیل"]')).toBeVisible()
    await studio.getByLabel('متن آغازین دلخواه (اختیاری)').fill('آغاز هفته با غزلی تازه از دیوان حافظ.')
    await studio.getByRole('button', { name: 'ذخیرهٔ تنظیمات' }).click()
    await expect(studio.getByRole('status')).toContainText('تنظیمات کمپین ذخیره شد.')
  })
})
