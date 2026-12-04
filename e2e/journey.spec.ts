/* A reader's whole life with an account, through the real UI on the production build:
 * register → verify by email → sign out → sign in → forgot/reset → change password → panel →
 * favorite a figure → comment, edit, delete → public profile. Runs on desktop and on a phone. */
import { expect, test } from '@playwright/test'
import { asNewVisitor, dismissConsent, linkFor, loginWithPassword, mailCount, registerAndVerify, signOutViaMenu, unique } from './helpers'

test.describe.configure({ mode: 'serial' })
test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

const name = 'سارا آزمون'
const email = unique('journey')
let password = 'persepolis-gardens-41'

test('register, then the emailed link opens the account and signs in', async ({ page }) => {
  await registerAndVerify(page, email, password, name)
  await page.getByRole('link', { name: 'رفتن به پنل من' }).click()
  await expect(page).toHaveURL(/\/me$/)
  await expect(page.locator('.ih-p-name')).toHaveText(name)
  // the token left the address bar as soon as it was read
  await page.goBack()
  await expect(page).not.toHaveURL(/token=/)
})

test('a used verification link says so instead of signing anyone in', async ({ page }) => {
  const link = await linkFor(email, 'verify')
  await page.goto(link)
  await expect(page.getByText(/پیش‌تر به کار رفته/)).toBeVisible()
})

test('sign out, then sign in with the password; a wrong password is refused', async ({ page }) => {
  await loginWithPassword(page, email, 'not-the-password-1')
  await expect(page.getByRole('alert')).toBeVisible()
  await loginWithPassword(page, email, password)
  await expect(page).toHaveURL(/\/me/)
  await signOutViaMenu(page)
  await page.goto('/me')
  await expect(page.getByText('برای دیدن خوانده‌ها، محبوب‌ها و نظرهایتان وارد شوید.')).toBeVisible()
})

test('forgot password: the reset link sets a new password and signs in; the link works once', async ({ page }) => {
  const before = mailCount()
  await page.goto('/account/forgot')
  await dismissConsent(page)
  await page.locator('input[type=email]').fill(email)
  await page.getByRole('button', { name: 'فرستادن پیوند' }).click()
  await expect(page.getByText(/پیوند بازیابی تا چند لحظهٔ دیگر می‌رسد/)).toBeVisible()
  const link = await linkFor(email, 'reset', before)
  await page.goto(link)
  password = 'new-shiraz-cypress-77'
  await page.getByLabel('رمز تازه', { exact: true }).fill(password)
  await page.getByLabel('تکرار رمز تازه').fill(password)
  await page.getByRole('button', { name: 'ذخیره و ورود' }).click()
  await expect(page).toHaveURL(/\/me/)
  await page.goto(link)
  await page.getByLabel('رمز تازه', { exact: true }).fill('another-pass-123')
  await page.getByLabel('تکرار رمز تازه').fill('another-pass-123')
  await page.getByRole('button', { name: 'ذخیره و ورود' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
})

test('change password in settings needs the current one', async ({ page }) => {
  await loginWithPassword(page, email, password)
  await expect(page).toHaveURL(/\/me/)
  await page.goto('/me?tab=settings')
  const form = page.locator('form', { has: page.getByRole('heading', { name: 'تغییر رمز عبور' }) })
  await form.getByLabel('رمز فعلی').fill('wrong-current-pass')
  await form.getByLabel('رمز تازه').fill('tabriz-bazaar-2026')
  await form.getByRole('button', { name: 'ذخیره' }).click()
  await expect(form.locator('.ih-c-error')).toBeVisible()
  await form.getByLabel('رمز فعلی').fill(password)
  await form.getByRole('button', { name: 'ذخیره' }).click()
  await expect(form.locator('.ih-c-ok')).toBeVisible()
  password = 'tabriz-bazaar-2026'
  await signOutViaMenu(page)
  await loginWithPassword(page, email, password)
  await expect(page).toHaveURL(/\/me/)
})

test('dashboard: every tab opens; the heart on a figure lands in favorites', async ({ page }) => {
  await loginWithPassword(page, email, password)
  await expect(page).toHaveURL(/\/me/)
  for (const tab of ['نمای کلی', 'خوانده‌ها', 'محبوب‌ها', 'نظرهای من', 'دنبال‌شده‌ها', 'تنظیمات']) {
    await page.locator('.ih-p-tabs').getByText(tab).click()
    await expect(page.locator('.ih-p-tab[aria-current=page]')).toContainText(tab)
  }
  await page.goto('/king/cyrus-ii')
  const heart = page.locator('.ih-a-fav').first()
  await heart.click()
  await expect(heart).toHaveAttribute('aria-pressed', 'true')
  await page.goto('/me?tab=favorites')
  await expect(page.locator('.ih-p-fig-name', { hasText: 'کوروش' })).toBeVisible()
})

test('comments: write at the end of a page, edit (marked edited), delete', async ({ page }) => {
  await loginWithPassword(page, email, password)
  await expect(page).toHaveURL(/\/me/)
  await page.goto('/king/cyrus-ii')
  const disc = page.locator('#ih-discussion')
  await disc.scrollIntoViewIfNeeded()
  await disc.locator('.ih-c-compose-wrap textarea').fill('منبع این بخش کدام کتاب است؟')
  await disc.locator('.ih-c-compose-wrap button[type=submit]').click()
  const item = disc.locator('.ih-c-item', { hasText: 'منبع این بخش کدام کتاب است؟' })
  await expect(item).toBeVisible()
  await expect(item.getByText('در انتظار تأیید')).toBeVisible()
  await item.getByRole('button', { name: /ویرایش/ }).click()
  await disc.locator('.ih-c-editform textarea').fill('منبع این بخش کدام کتاب و چه صفحه‌ای است؟')
  await disc.locator('.ih-c-editform button[type=submit]').click()
  const edited = disc.locator('.ih-c-item', { hasText: 'چه صفحه‌ای' })
  await expect(edited.locator('.ih-c-edited')).toBeVisible()
  await page.goto('/me?tab=comments')
  await expect(page.getByText('منبع این بخش کدام کتاب و چه صفحه‌ای است؟')).toBeVisible()
  await page.goto('/king/cyrus-ii')
  page.once('dialog', (d) => void d.accept())
  await page.locator('#ih-discussion .ih-c-item', { hasText: 'چه صفحه‌ای' }).getByRole('button', { name: 'حذف' }).click()
  await expect(page.locator('#ih-discussion .ih-c-item', { hasText: 'چه صفحه‌ای' })).toHaveCount(0)
})

test('public profile shows the name and favorite figure, never the email', async ({ page }) => {
  await loginWithPassword(page, email, password)
  await expect(page).toHaveURL(/\/me/)
  await page.locator('header button[aria-haspopup=menu]').click()
  await page.getByRole('menuitem', { name: 'نمایهٔ عمومی' }).click()
  await expect(page).toHaveURL(/\/u\//)
  await expect(page.locator('h1.ih-p-name')).toHaveText(name)
  await expect(page.locator('.ih-p-chip', { hasText: 'کوروش' })).toBeVisible()
  expect(await page.content()).not.toContain(email)
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
})
