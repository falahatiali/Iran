/* «تولد تو در تاریخ ایران» against the production build: pick a day and see it, open a shared day's page (with
 * its card), refuse days that do not exist, run it inside the Telegram Mini App with the main button, and keep
 * the lookup log for the admin only. */
import { test, expect, hydrated } from './fixtures'
import { mockTelegram, signedInitData, tgFire, tgState } from './telegramMock'
import { accountTrigger, birthdayAdminEmail, asNewVisitor, dismissConsent, loginWithPassword, openAccountMenu, registerAndVerify, signOutViaMenu, test as accounts, unique } from './accounts'
import type { Page } from '@playwright/test'

const ADMIN_PASSWORD = 'cypress-of-kashmar'

/** the admin account is shared by every admin suite on this worker's server: sign in if it exists, else register it */
async function asAdmin(page: Page) {
  await loginWithPassword(page, birthdayAdminEmail, ADMIN_PASSWORD)
  const signedIn = await expect(accountTrigger(page)).not.toHaveAccessibleName('ورود یا ثبت‌نام', { timeout: 5000 }).then(() => true, () => false)
  if (!signedIn) await registerAndVerify(page, birthdayAdminEmail, ADMIN_PASSWORD, 'مدیر تولدها')
}

test.describe('birthday in history', () => {
  test('pick a Solar Hijri day and the year: the reveal, the festival of that day, the age and a share link without the year', async ({ page }) => {
    await page.goto('/birthday')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('تولد تو در تاریخ ایران')
    await expect(page.locator('.bd-privacy')).toBeVisible()
    const logged = page.waitForResponse((r) => r.request().method() === 'POST' && (r.request().postData() ?? '').includes('"client"'))
    await page.locator('.bd-month', { hasText: 'بهمن' }).click()
    await page.getByRole('button', { name: '۱۰ بهمن', exact: true }).click()
    await page.locator('.bd-year').fill('۱۳۴۰')
    await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
    await expect(page.locator('.bd-title')).toHaveText('۱۰ بهمن ۱۳۴۰')
    await expect(page.locator('.bd-banner')).toContainText('سده')
    await expect(page.getByRole('region', { name: 'سن و زادروز بعدی' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'ماه بهمن' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'سال تولد' })).toContainText('پهلوی')
    expect((await logged).ok()).toBe(true)
    await expect(page.locator('.bd-permalink a')).toHaveAttribute('href', '/birthday/11-10')
    await expect(page.locator('.bd-share-card')).toHaveAttribute('src', '/og/birthday/11-10.jpg')
  })

  test('anonymous, no sign-up: the whole discovery works (sourced events, notables), without an error', async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } })
    const page = await ctx.newPage()
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    const failed: string[] = []
    page.on('response', (r) => { if (r.url().includes('/_serverFn') && r.status() >= 400) failed.push(`${r.status()} ${r.url()}`) })
    try {
      await page.goto('/birthday')
      await hydrated(page)
      await page.locator('.bd-month', { hasText: 'امرداد' }).click()
      await page.getByRole('button', { name: '۲۸ امرداد', exact: true }).click()
      await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
      await expect(page.locator('.bd-title')).toHaveText('۲۸ امرداد')
      await expect(page.locator('.bd-event').first()).toBeVisible()
      const notables = page.getByRole('region', { name: 'نامداران و رویدادهای این روز' })
      await expect(notables.locator('.bd-notable').first()).toBeVisible()
      await expect(notables.locator('.bd-notable-name').first()).toHaveAttribute('href', /^https:\/\/fa\.wikipedia\.org\/wiki\//)
      await expect(notables.locator('.bd-notable-src a', { hasText: 'ویکی‌داده' }).first()).toHaveAttribute('href', /^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/)
      expect(errors).toEqual([])
      expect(failed).toEqual([])
      expect((await ctx.cookies()).some((c) => /session/i.test(c.name))).toBe(false)
    } finally {
      await ctx.close()
    }
  })

  test('the notables of a day: grouped, cited, in the server HTML (sourced, so for search too)', async ({ request }) => {
    const html = await (await request.get('/birthday/08-04')).text()
    expect(html).toContain('نامداران و رویدادهای این روز')
    expect(html).toContain('https://www.wikidata.org/wiki/Q')
    expect(html).toContain('زادروز نامداران ایرانی')
  })

  test('the optional birth time: the exact moment in Tehran, day or night, minutes lived; logged with the lookup', async ({ page }) => {
    await page.goto('/birthday')
    await hydrated(page)
    await page.locator('.bd-month', { hasText: 'تیر' }).click()
    await page.getByRole('button', { name: '۱۰ تیر', exact: true }).click()
    await page.locator('.bd-year').fill('1390')
    await page.locator('.bd-time').fill('08:15')
    const logged = page.waitForResponse((r) => r.request().method() === 'POST' && (r.request().postData() ?? '').includes('08:15'))
    await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
    const moment = page.getByRole('region', { name: 'لحظهٔ تولد' })
    await expect(moment).toContainText('۰۸:۱۵ به وقت تهران')
    await expect(moment).toContainText('روز بود')
    // 1 July 2011: Iran's summer time, UTC+4:30
    await expect(moment).toContainText('ساعت تابستانی')
    await expect(moment).toContainText('دقیقه زندگی')
    expect((await logged).ok()).toBe(true)
  })

  test('the Gregorian toggle resolves to the same Solar Hijri day', async ({ page }) => {
    await page.goto('/birthday')
    await hydrated(page)
    await page.getByRole('radio', { name: 'میلادی' }).click()
    await page.locator('.bd-month').nth(0).click()
    await page.locator('.bd-day').nth(29).click()
    await page.locator('.bd-year').fill('1992')
    await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
    await expect(page.locator('.bd-title')).toHaveText('۱۰ بهمن ۱۳۷۰')
  })

  test('a shared day renders on the server, with its own card and no year', async ({ page, request }) => {
    const res = await request.get('/birthday/05-28')
    expect(res.status()).toBe(200)
    const html = await res.text()
    expect(html).toContain('og/birthday/05-28.jpg')
    expect(html).toContain('۲۸ امرداد')
    expect((await request.get('/og/birthday/05-28.jpg')).headers()['content-type']).toContain('image/jpeg')
    await page.goto('/birthday/05-28')
    await expect(page.locator('.bd-title')).toHaveText('۲۸ امرداد')
    await expect(page.locator('.bd-event').first()).toBeVisible()
  })

  test('a day that does not exist is a 404', async ({ request }) => {
    for (const bad of ['07-31', '13-01', '00-10', 'abc']) expect((await request.get(`/birthday/${bad}`)).status(), bad).toBe(404)
  })

  test('inside Telegram: the main button reveals the day, and a deep link opens one day', async ({ page }) => {
    await mockTelegram(page, { initData: signedInitData() })
    await page.goto('/tg/birthday')
    await hydrated(page)
    await page.locator('.bd-month', { hasText: 'مهر' }).click()
    await page.getByRole('button', { name: '۱۴ مهر', exact: true }).click()
    await expect(page.locator('.bd-submit')).toHaveCount(0)
    await expect.poll(async () => (await tgState(page))?.main).toMatchObject({ is_visible: true, text: 'ببین در تاریخ چه گذشته' })
    await tgFire(page, 'mainButtonClicked')
    await expect(page.locator('.bd-title')).toHaveText('۱۴ مهر')

    await mockTelegram(page, { initData: signedInitData({ startParam: 'birthday-1110' }), startParam: 'birthday-1110' })
    await page.goto('/tg')
    await expect(page).toHaveURL(/\/tg\/birthday\?d=11-10$/)
    await expect(page.locator('.bd-title')).toHaveText('۱۰ بهمن')
  })
})

accounts.describe('the birthday report', () => {
  accounts('a guest and a reader see no report; the admin sees the lookup that was just made', async ({ page }) => {
    await asNewVisitor(page)
    await page.goto('/admin/birthdays')
    await dismissConsent(page)
    await expect(page.getByRole('heading', { name: 'ورود مدیر' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'آمار تولدها' })).toHaveCount(0)

    await page.goto('/birthday')
    await hydrated(page)
    await page.locator('.bd-month', { hasText: 'تیر' }).click()
    const logged = page.waitForResponse((r) => r.request().method() === 'POST' && (r.request().postData() ?? '').includes('"client"'))
    await page.getByRole('button', { name: '۱۶ تیر', exact: true }).click()
    await page.getByRole('button', { name: 'ببین در تاریخ چه گذشته' }).click()
    await expect(page.locator('.bd-title')).toHaveText('۱۶ تیر')
    expect((await logged).ok()).toBe(true)

    await registerAndVerify(page, unique('reader'), 'cypress-of-kashmar', 'خوانندهٔ تولد')
    await page.goto('/admin/birthdays')
    await expect(page.getByText('دسترسی ندارید.')).toBeVisible()
    await signOutViaMenu(page)

    await asAdmin(page)
    await openAccountMenu(page)
    await page.getByRole('menuitem', { name: 'آمار تولدها' }).click()
    await expect(page).toHaveURL(/\/admin\/birthdays/)
    await expect(page.getByRole('heading', { name: 'آمار تولدها' })).toBeVisible()
    const report = page.locator('.ih-admin-bd')
    await expect(report.getByLabel('شمار جست‌وجوهای تولد')).toBeVisible()
    await expect(report.getByRole('link', { name: '۱۶ تیر' })).toBeVisible()
    await expect(report.locator('tbody tr').first()).toContainText('۱۶ تیر')
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'دریافت CSV' }).click()
    expect((await download).suggestedFilename()).toMatch(/^birthday-lookups-\d{4}-\d{2}-\d{2}\.csv$/)
  })
})
