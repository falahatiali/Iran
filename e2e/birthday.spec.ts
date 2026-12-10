/* «تولد تو در تاریخ ایران» against the production build: pick a day and see its «شناسنامهٔ تاریخی» (three calendars,
 * the ancient day name, twins, events, the remembered), open a shared day's page, draw and share its cards, refuse days
 * that do not exist, run it inside the Telegram Mini App with the main button, and keep the lookup log for the admin
 * only. */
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
    await expect(page.locator('.bd-share-card')).toHaveAttribute('src', '/card/birthday/11-10/story')
  })

  test('the day passport: three calendars, the ancient day name with its feast, births first, the dead folded away, no AI text', async ({ page }) => {
    await page.goto('/birthday/08-10')
    await hydrated(page)
    await expect(page.locator('.bd-kicker').first()).toHaveText('شناسنامهٔ تاریخی روز تو')
    const cals = page.locator('.bd-cals dd')
    await expect(cals).toHaveCount(3)
    const ancient = page.getByRole('region', { name: 'روز تو در گاه‌شمار ایران باستان' })
    await expect(ancient.locator('.bd-ancient-name')).toHaveText('آبان\u200Cروز')
    await expect(ancient.locator('.bd-banner')).toContainText('جشن آبانگان')
    await expect(ancient.locator('.bd-ancient-src a').first()).toHaveAttribute('href', /^https:\/\/www\.iranicaonline\.org\//)
    // births come before the day's events, and the deaths are folded until asked for
    const order = await page.locator('.bd-result > section').evaluateAll((els) => els.map((e) => e.getAttribute('aria-label')))
    expect(order.indexOf('هم‌روزهای تو')).toBeGreaterThan(-1)
    expect(order.indexOf('هم‌روزهای تو')).toBeLessThan(order.indexOf('در همین روز'))
    const remembered = page.locator('details.bd-remember')
    if (await remembered.count()) await expect(remembered).not.toHaveAttribute('open', '')
    await expect(page.locator('.bd-ai')).toHaveCount(0)
    await expect(page.getByText('تأییدنشده')).toHaveCount(0)
    // the story: at most four sentences, each a link to something on the page or its source
    const story = page.locator('.bd-story-text a')
    expect(await story.count()).toBeGreaterThan(0)
    expect(await story.count()).toBeLessThanOrEqual(4)
    // Persian digits only, in what the page shows of the day
    const shown = await page.locator('.bd-cals, .bd-title, .bd-story-text, .bd-twin-date, .bd-event-y, .bd-wonder-text, .bd-remember-date, .bd-life').allInnerTexts()
    expect(shown.join(' ')).not.toMatch(/[0-9]/)
  })

  test('portraits: a free-licence thumbnail from our own server, its credit one tap away, a monogram when there is none', async ({ page }) => {
    await page.goto('/birthday/07-16')
    await hydrated(page)
    const twins = page.locator('.bd-twin')
    const photo = twins.first().locator('.bd-twin-photo img')
    await expect(photo).toHaveAttribute('src', /^\/portraits\/Q\d+\.webp$/)
    await expect(photo).toHaveAttribute('loading', 'lazy')
    await twins.first().scrollIntoViewIfNeeded()
    await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(112)
    const btn = twins.first().getByRole('button', { name: /اعتبار عکس/ })
    await expect(btn).toHaveAttribute('aria-expanded', 'false')
    await btn.click()
    const credit = twins.first().locator('.bd-credit')
    await expect(credit).toContainText('عکس:')
    await expect(credit.getByRole('link', { name: 'ویکی‌انبار' })).toHaveAttribute('href', /^https:\/\/commons\.wikimedia\.org\/wiki\/File:/)
    // a person with no free picture keeps the monogram
    await expect(page.locator('.bd-twin-mark').first()).toBeAttached()
    expect((await page.request.get((await photo.getAttribute('src'))!)).headers()['content-type']).toContain('image/webp')
  })

  test('the 31st: no invented ancient name, said plainly', async ({ page }) => {
    await page.goto('/birthday/06-31')
    await expect(page.locator('.bd-ancient-name')).toHaveText('بی‌نام')
    await expect(page.locator('.bd-ancient-mean')).toContainText('نامی نداشت')
  })

  test('share cards: drawn by the server in three sizes, a name only in its cleaned form, a card page whose preview is the card', async ({ request }) => {
    const sizes = { story: [1080, 1920], post: [1080, 1350], x: [1200, 675] } as const
    for (const [size, [w, h]] of Object.entries(sizes)) {
      const res = await request.get(`/card/birthday/08-10/${size}?n=${encodeURIComponent('سارا')}`, { maxRedirects: 0 })
      expect(res.status(), size).toBe(200)
      expect(res.headers()['content-type']).toBe('image/png')
      const png = await res.body()
      expect(png.readUInt32BE(16), `${size} width`).toBe(w)
      expect(png.readUInt32BE(20), `${size} height`).toBe(h)
    }
    expect((await request.get('/card/birthday/08-10/huge')).status()).toBe(404)
    expect((await request.get('/card/birthday/07-31/story')).status()).toBe(404)
    const html = await (await request.get(`/birthday/card/08-10?n=${encodeURIComponent('سارا<script>')}`)).text()
    expect(html).not.toContain('<script>alert')
    expect(html).toMatch(/<meta property="og:image" content="[^"]*\/card\/birthday\/08-10\/x\?n=%D8%B3%D8%A7%D8%B1%D8%A7script"/)
    expect(html).toContain('name="twitter:card" content="summary_large_image"')
    expect(html).toContain('noindex')
    expect(html).toContain('من آبان\u200Cروزم')
  })

  test('the share bar: a name and a size redraw the card, which can be saved as an image', async ({ page }) => {
    await page.goto('/birthday/07-16')
    await hydrated(page)
    const bar = page.locator('.bd-share')
    await bar.scrollIntoViewIfNeeded()
    await bar.getByRole('textbox').fill('سارا')
    await expect(bar.locator('.bd-share-card')).toHaveAttribute('src', `/card/birthday/07-16/story?n=${encodeURIComponent('سارا')}`)
    await bar.getByRole('radio', { name: 'ایکس' }).click()
    await expect(bar.locator('.bd-share-card')).toHaveAttribute('src', `/card/birthday/07-16/x?n=${encodeURIComponent('سارا')}`)
    await expect.poll(() => bar.locator('.bd-share-card').evaluate((i: HTMLImageElement) => i.naturalWidth)).toBe(1200)
    await expect(bar.getByRole('link', { name: 'ذخیرهٔ تصویر' })).toHaveAttribute('download', 'iiraan-birthday-07-16-x.png')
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
      const twins = page.getByRole('region', { name: 'هم‌روزهای تو' })
      await expect(twins.locator('.bd-twin').first()).toBeVisible()
      await expect(twins.locator('.bd-twin-name').first()).toHaveAttribute('href', /^https:\/\/fa\.wikipedia\.org\/wiki\//)
      await expect(twins.locator('.bd-item-src a', { hasText: 'ویکی‌داده' }).first()).toHaveAttribute('href', /^https:\/\/www\.wikidata\.org\/wiki\/Q\d+$/)
      expect(errors).toEqual([])
      expect(failed).toEqual([])
      expect((await ctx.cookies()).some((c) => /session/i.test(c.name))).toBe(false)
    } finally {
      await ctx.close()
    }
  })

  test('the twins and events of a day: cited, in the server HTML (sourced, so for search too)', async ({ request }) => {
    const html = await (await request.get('/birthday/08-04')).text()
    expect(html).toContain('هم‌روزهای تو')
    expect(html).toContain('https://www.wikidata.org/wiki/Q')
    expect(html).toContain('شهریورروز')
    expect(html).toContain('/og/birthday/08-04.jpg')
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
