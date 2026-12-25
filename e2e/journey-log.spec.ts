/* «مسیر خواننده», the rank, private profiles with follow requests, and the admin's reports, through the real UI. */
import type { Page } from '@playwright/test'
import { asNewVisitor, dismissConsent, expect, journeyAdminEmail, registerAndVerify, signOutViaMenu, test, unique } from './accounts'
import { hydrated } from './fixtures'

const password = 'cypress-of-kashmar'
/** these flows need the first-party log, which stays off for a visitor who said no to analytics */
const allowLog = (page: import('@playwright/test').Page) =>
  page.addInitScript(() => localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'granted', date: new Date().toISOString() })))

/** sign in on the login page, once its form is live (a field filled before that is emptied again) */
async function signIn(page: import('@playwright/test').Page, email: string) {
  await page.goto('/account/login')
  await hydrated(page)
  await page.locator('input[type=email]').fill(email)
  await page.locator('input[autocomplete=current-password]').fill(password)
  await page.locator('button.ih-a-submit').click()
  await expect(page).toHaveURL(/\/me/)
}

test.describe.configure({ mode: 'serial' })
const owner = unique('owner'), fan = unique('fan')
let ownerHandle = ''

test('a reader sees their own road, their rank, and can turn the log off', async ({ page }) => {
  await asNewVisitor(page)
  await allowLog(page)
  await registerAndVerify(page, owner, password, 'رهرو آزمایش')
  // each page's ping must leave before the next page replaces it
  await page.goto('/king/cyrus-ii', { waitUntil: 'networkidle' })
  await page.mouse.wheel(0, 1500)
  await page.goto('/dynasty/achaemenids', { waitUntil: 'networkidle' })
  await page.goto('/me?tab=journey')
  await expect(page.getByTestId('standing-card')).toBeVisible()
  await expect(page.getByTestId('rank-chip')).toContainText('رهگذر')
  const steps = page.getByTestId('journey-steps')
  await expect(steps.locator('a[href="/king/cyrus-ii"]')).toBeVisible()
  await expect(steps.locator('a[href="/dynasty/achaemenids"]')).toBeVisible()
  await expect(page.locator('.ih-j-heat li[data-l]:not([data-l="0"])')).toHaveCount(1)
  ownerHandle = (await page.locator('.ih-p-handle a[href^="/u/"]').getAttribute('href'))!.slice(3)

  // private profile: saved the moment the switch is flipped
  await page.goto('/me?tab=settings')
  const privacy = page.getByTestId('privacy')
  await privacy.getByRole('switch', { name: /نمایهٔ خصوصی/ }).check()
  await expect(page.locator('.ih-j-lock-note')).toBeVisible()
  // the log off: the next page is not kept
  await privacy.getByRole('switch', { name: /ثبت مسیر من/ }).uncheck()
  await expect(privacy.getByRole('switch', { name: /ثبت مسیر من/ })).not.toBeChecked()
  await page.goto('/king/darius-i')
  await page.goto('/me?tab=journey')
  await expect(page.getByText('ثبت مسیر خاموش است')).toBeVisible()
  await expect(page.getByTestId('journey-steps').locator('a[href="/king/darius-i"]')).toHaveCount(0)
})

test('a private profile: ask to follow, the owner accepts, the door opens', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, fan, password, 'دوستدار آزمایش')
  await page.goto(`/u/${ownerHandle}`)
  await dismissConsent(page)
  await expect(page.getByText('این نمایه خصوصی است.')).toBeVisible()
  await page.getByRole('button', { name: 'درخواست دنبال کردن' }).click()
  await expect(page.getByRole('button', { name: 'درخواست فرستاده شد' })).toBeVisible()
  await signOutViaMenu(page)

  await signIn(page, owner)
  await page.goto('/me?tab=social')
  const net = page.getByTestId('network')
  await net.getByRole('button', { name: /درخواست‌ها/ }).click()
  await expect(net.getByTestId('follow-requests').getByText('دوستدار آزمایش')).toBeVisible()
  await net.getByRole('button', { name: 'پذیرفتن' }).click()
  await expect(net.getByText('درخواستی در انتظار نیست')).toBeVisible()
  await net.getByRole('button', { name: 'دنبال‌کننده‌ها' }).click()
  await expect(net.getByTestId('people-followers').getByText('دوستدار آزمایش')).toBeVisible()
  await signOutViaMenu(page)

  await signIn(page, fan)
  await page.goto(`/u/${ownerHandle}`)
  await expect(page.getByRole('button', { name: 'دنبال می‌کنید ✓' })).toBeVisible()
  await expect(page.getByText('این نمایه خصوصی است.')).toHaveCount(0)
  await expect(page.getByTestId('followers-count')).toHaveText('۱')
  for (const tab of ['نوشته‌ها', 'پاسخ‌ها', 'نظرها', 'دنبال‌کننده‌ها', 'دنبال‌شده‌ها', 'نگاه کلی']) {
    await page.locator('.ih-p-tabs').getByRole('button', { name: new RegExp(`^${tab}`) }).click()
    await expect(page.locator('.ih-p-tab[aria-current=page]')).toContainText(tab)
  }
})

/** a section of the admin's side menu; on a phone the menu is opened first */
async function adminNav(page: Page, name: string) {
  const link = page.locator('.adm-side').getByRole('link', { name, exact: true })
  if (!(await link.isVisible())) await page.getByRole('button', { name: 'باز و بسته کردن منو' }).click()
  await link.click()
}

test('the admin sees the overview, the pages, a visit and one reader’s file', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, journeyAdminEmail, password, 'مدیر گزارش')
  await page.goto('/admin')
  await dismissConsent(page)
  const o = page.getByTestId('admin-overview')
  await expect(o.getByRole('heading', { name: 'نمای کلی' })).toBeVisible()
  await expect(o.getByLabel('شمارهای این دوره')).toBeVisible()
  await expect(o.locator('.ih-aj-chart svg')).toBeVisible()
  await expect(o.getByRole('table', { name: 'پربازدیدترین صفحه‌ها' }).locator('a[href="/king/cyrus-ii"]')).toBeVisible()

  await adminNav(page, 'صفحه‌ها')
  const pages = page.getByTestId('admin-pages')
  await expect(pages.locator('a[href="/dynasty/achaemenids"]')).toBeVisible()
  await pages.getByRole('link', { name: /کوروش/ }).first().click()
  await expect(page.getByTestId('admin-page').getByText('از اینجا به کجا رفتند')).toBeVisible()
  await expect(page.getByTestId('admin-page').getByText('نرخ خروج')).toBeVisible()

  await adminNav(page, 'بازدیدها')
  const visits = page.getByTestId('admin-visits')
  await visits.getByRole('button', { name: 'اعضا' }).click()
  await visits.getByRole('link', { name: 'رهرو آزمایش' }).first().click()
  const file = page.getByTestId('admin-reader')
  await expect(file.getByRole('heading', { name: 'رهرو آزمایش' })).toBeVisible()
  await expect(file.getByText(owner)).toBeVisible()
  await expect(file.getByText('ثبت مسیر خاموش', { exact: true })).toBeVisible()
  await expect(file.getByText('دیده و ندیده')).toBeVisible()
  await expect(file.getByTestId('journey-steps').locator('a[href="/king/cyrus-ii"]')).toBeVisible()

  // «مخاطبان»: the machines and the connection of the visits; pressing a row narrows the page
  await adminNav(page, 'مخاطبان')
  const aud = page.getByTestId('admin-audience')
  await expect(aud.getByRole('heading', { name: 'سیستم‌عامل' })).toBeVisible()
  await expect(aud.getByRole('heading', { name: 'بازدیدهای این گروه' })).toBeVisible()
  await aud.getByRole('heading', { name: 'دستگاه' }).locator('..').getByRole('button').first().click()
  await expect(page).toHaveURL(/device=/)
  await expect(aud.getByRole('list', { name: 'فیلترهای فعال' })).toBeVisible()
  await adminNav(page, 'قدم‌ها')
  await expect(page.getByTestId('admin-features').getByRole('heading', { name: 'قدم‌ها در فیچرها' })).toBeVisible()
  // the account funnel: the road of signing in, with its one conversion number
  const account = page.getByTestId('admin-features').locator('section', { hasText: 'ورود و نام‌نویسی' }).first()
  await expect(account.getByTestId('funnel-conversion')).toBeVisible()
  await expect(account.locator('.ih-aj-funnel li').first()).toContainText('باز کردن')
})
