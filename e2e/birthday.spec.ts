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

  test('«روایت هوش مصنوعی» arrives after the sourced page, marked apart, citing only the page\'s facts; a failure is one calm line', async ({ page }) => {
    await page.goto('/birthday/05-28')
    await hydrated(page)
    const ai = page.getByRole('region', { name: 'روایت هوش مصنوعی' })
    await expect(ai.locator('.bd-ai-badge')).toHaveText(/روایت هوش مصنوعی/)
    await expect(ai.locator('.bd-ai-title')).toHaveText('روایت آزمایشی این روز')
    const ref = ai.locator('.bd-ai-ref').first()
    await expect(ref).toHaveAttribute('href', /^\//)
    // the sourced content was there before and is untouched
    await expect(page.locator('.bd-event').first()).toBeVisible()

    await page.goto('/birthday/12-29')
    await hydrated(page)
    await expect(page.locator('.bd-title')).toHaveText('۲۹ اسفند')
    await expect(page.locator('.bd-ai-calm')).toContainText('در دسترس نیست')
    await expect(page.locator('.bd-event').first()).toBeVisible()
  })

  test('anonymous, no sign-up: the whole discovery works (sourced events, notables, the story, «بیشتر از این روز»), without an error', async ({ browser }) => {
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
      await expect(page.getByRole('region', { name: 'روایت هوش مصنوعی' }).locator('.bd-ai-title')).toHaveText('روایت آزمایشی این روز')
      await expect(page.getByRole('region', { name: 'بیشتر از این روز' }).locator('.bd-xday-item').first()).toBeVisible()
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

  test('«روایت هوش مصنوعی» unavailable: «دوباره امتحان کن» asks again and the story arrives once the provider is back', async ({ page, request }, info) => {
    // a day of its own per project and attempt: a recovered story is cached, so a rerun must not reuse its day
    const d = 27 - (info.project.name === 'desktop' ? 3 : 0) - Math.min(info.retry, 2)
    const label = `${String(d).replace(/\d/g, (c) => '۰۱۲۳۴۵۶۷۸۹'[Number(c)])} اسفند`
    const flaky = (on: boolean) => request.get(`http://127.0.0.1:${Number(process.env.E2E_AI_PORT ?? 3413)}/flaky/${on ? 'on' : 'off'}?day=${encodeURIComponent(label)}`)
    await flaky(true)
    try {
      await page.goto(`/birthday/12-${d}`)
      await expect(page.locator('.bd-title')).toHaveText(label)
      await hydrated(page)
      const ai = page.getByRole('region', { name: 'روایت هوش مصنوعی' })
      await expect(ai.locator('.bd-ai-calm')).toContainText('در دسترس نیست')
      const retry = ai.getByRole('button', { name: /دوباره امتحان کن/ })
      await expect(retry).toBeEnabled()
      // still down: the retry fails calmly and the button is back
      await retry.click()
      await expect(ai.locator('.bd-ai-calm')).toContainText('در دسترس نیست')
      await expect(retry).toBeEnabled()
      // back up: one more press, and the story replaces the calm line
      await flaky(false)
      await retry.click()
      await expect(ai.locator('.bd-ai-title')).toHaveText('روایت آزمایشی این روز')
      await expect(ai.locator('.bd-ai-calm')).toHaveCount(0)
      await expect(ai.getByRole('button', { name: /دوباره امتحان کن/ })).toHaveCount(0)
    } finally {
      await flaky(false)
    }
  })

  test('«بیشتر از این روز»: AI-written events in their own unverified frame after the story, cleaned; a failure or garbage leaves no trace of it; never in the server HTML', async ({ page, request }) => {
    const ssr = await (await request.get('/birthday/05-28')).text()
    expect(ssr).not.toContain('تأییدنشده')
    expect(ssr).not.toContain('رویداد آزمایشی')

    await page.goto('/birthday/05-28')
    await hydrated(page)
    const more = page.getByRole('region', { name: 'بیشتر از این روز' })
    await expect(more.locator('.bd-xday-badge')).toHaveText(/تولید هوش مصنوعی — تأییدنشده/)
    await expect(more.locator('.bd-xday-note')).toContainText('بخشی از داده‌های منبع‌دار سایت نیستند')
    const items = more.locator('.bd-xday-item')
    await expect(items).toHaveCount(3)
    // Iran first, HTML and links stripped, the duplicate, the low-confidence and the year-less items dropped
    await expect(items.nth(0).locator('.bd-xday-item-title')).toHaveText('رویداد آزمایشی ایرانی')
    await expect(items.nth(0)).toHaveAttribute('data-category', 'iran')
    await expect(items.nth(0).locator('.bd-xday-years')).toContainText('۱۲۵۰ میلادی')
    await expect(items.nth(0).locator('.bd-xday-years')).toContainText('۶۲۹ خورشیدی')
    await expect(more.locator('a, b')).toHaveCount(0)
    await expect(items.nth(1).locator('.bd-xday-item-title')).toHaveText('رویداد آزمایشی جهانی')
    await expect(items.nth(2)).toContainText('حدود ۱۶۴۳ میلادی')
    await expect(items.nth(2).locator('.bd-xday-conf')).toHaveText('اطمینان متوسط')
    await expect(more).not.toContainText('کم‌اطمینان')
    await expect(more).not.toContainText('بی‌سال')
    // after the grounded story, before the share bar; the sourced events are untouched
    const follows = (a: string, b: string) => page.evaluate(([x, y]) => { const p = document.querySelector(x!); const q = document.querySelector(y!); return !!p && !!q && !!(p.compareDocumentPosition(q) & Node.DOCUMENT_POSITION_FOLLOWING) }, [a, b])
    expect(await follows('.bd-history', 'section.bd-ai')).toBe(true)
    expect(await follows('section.bd-ai', '.bd-xday')).toBe(true)
    expect(await follows('.bd-xday', '.bd-share-wrap')).toBe(true)
    await expect(page.locator('.bd-event').first()).toBeVisible()
    // no JSON-LD carries it
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents()
    expect(ld.join(' ')).not.toContain('رویداد آزمایشی')

    // the section appears only with valid events. On a failure it is absent entirely: no frame, no message, no space.
    // Wait until the AI call for this section has answered before asserting absence.
    const absent = async (path: string) => {
      // the section's own POST (both birthday AI sections post the birthday; the story is the other one)
      let posts = 0
      const both = new Promise<void>((resolve) => page.on('response', (r) => {
        if (r.request().method() === 'POST' && r.url().includes('/_serverFn/') && (r.request().postData() ?? '').includes('"birthday"')) { posts++; if (posts >= 2) resolve() }
      }))
      await page.goto(path)
      await hydrated(page)
      await Promise.race([both, page.waitForTimeout(15_000)])
      expect(posts).toBeGreaterThanOrEqual(2)
      await page.waitForTimeout(500)
      await expect(page.locator('section.bd-xday')).toHaveCount(0)
      await expect(page.getByRole('region', { name: 'بیشتر از این روز' })).toHaveCount(0)
      await expect(page.locator('body')).not.toContainText('تأییدنشده')
      await expect(page.locator('.bd-xday-calm, .bd-xday-skeleton')).toHaveCount(0)
      // the sourced page and the story's own calm line are still there
      await expect(page.locator('.bd-event').first()).toBeVisible()
    }
    // the provider answers 503 for ۲۹ اسفند
    await absent('/birthday/12-29')
    await expect(page.locator('.bd-title')).toHaveText('۲۹ اسفند')
    await expect(page.locator('.bd-ai-calm')).toContainText('در دسترس نیست')
    // the provider answers with garbage for ۳۰ بهمن
    await absent('/birthday/11-30')
    await expect(page.locator('.bd-title')).toHaveText('۳۰ بهمن')
  })

  test('inside Telegram: «بیشتر از این روز» shows under the story', async ({ page }) => {
    await mockTelegram(page, { initData: signedInitData({ startParam: 'birthday-0528' }), startParam: 'birthday-0528' })
    await page.goto('/tg')
    await expect(page.locator('.bd-title')).toHaveText('۲۸ امرداد')
    const more = page.getByRole('region', { name: 'بیشتر از این روز' })
    await expect(more.locator('.bd-xday-item')).toHaveCount(3)
    await expect(more.locator('.bd-xday-badge')).toContainText('تأییدنشده')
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
