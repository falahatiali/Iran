/* The return-visit features as an anonymous reader, against the production build: no account, no session cookie,
 * nothing breaks. Birth year, birthday twin (with its card), compare with friends, countdown, the daily quiz (its
 * answer never in the page before the pick), /today, and the reminders: hidden channels stay hidden, the Telegram
 * switch works inside the Mini App only with Telegram's signed launch data. Email reminders (double opt-in) are in
 * retention-email.spec.ts, on the accounts server that can "send" mail. */
import type { BrowserContext, Page } from '@playwright/test'
import { test, expect, hydrated } from './fixtures'
import { mockTelegram, signedInitData, tgCalls } from './telegramMock'

/** no sign-in happened anywhere: the browser holds no session cookie */
async function stillAnonymous(context: BrowserContext) {
  const names = (await context.cookies()).map((c) => c.name)
  expect(names.filter((n) => /session|ih_sid/.test(n))).toEqual([])
}

async function open(page: Page, path: string) {
  await page.goto(path)
  await hydrated(page)
}

test.describe('return-visit features, anonymous', () => {
  test('the birthday page offers every way back, each working without an account', async ({ page, context }) => {
    await open(page, '/birthday/08-09')
    const hub = page.getByTestId('retention-hub')
    await expect(hub.getByRole('region', { name: 'تا تولدت' })).toBeVisible()
    await expect(hub.getByTestId('countdown-days').or(hub.getByText('تولدت مبارک!'))).toBeVisible()
    await expect(hub.getByRole('region', { name: 'هم‌زادروز تو' })).toContainText('شاهزاده رضا پهلوی')
    await expect(hub.getByRole('region', { name: 'آن سال در تاریخ ایران' })).toBeVisible()
    await expect(hub.getByRole('link', { name: 'کنار هم بگذار' })).toHaveAttribute('href', /\/birthday\/compare\?p=/)
    await expect(hub.getByRole('link', { name: 'بازی امروز' })).toHaveAttribute('href', '/quiz')
    // the e2e server has Telegram on and no mail transport: a door into the Mini App, no email form
    const remind = hub.getByTestId('reminder-birthday')
    await expect(remind).toBeVisible()
    await expect(remind.locator('input[type=email]')).toHaveCount(0)
    await expect(remind.getByRole('link', { name: 'در تلگرام' })).toHaveAttribute('href', 'https://t.me/iiraan_e2e_bot/app?startapp=birthday-0809')
    await stillAnonymous(context)
  })

  test('birth year: a Solar Hijri year with its sourced events and rulers; a Gregorian one; a thin year shows its neighbours', async ({ page }) => {
    await open(page, '/birthday/year')
    await page.locator('.bd-year').fill('۱۳۵۷')
    await page.getByRole('button', { name: 'ببین آن سال چه گذشت' }).click()
    await expect(page).toHaveURL(/\/birthday\/year\?y=1357$/)
    const year = page.getByRole('region', { name: 'سال تولد' })
    await expect(year).toContainText('۱۳۵۷ خورشیدی')
    await expect(year.locator('.rt-event').first()).toBeVisible()
    await expect(page.getByRole('region', { name: 'فرمانروایان آن سال' })).toContainText('محمدرضا')

    await open(page, '/birthday/year?y=1906&c=g')
    await expect(page.getByRole('region', { name: 'سال تولد' })).toContainText('۱۹۰۶ میلادی')

    await open(page, '/birthday/year?y=1270')
    await expect(page.getByRole('region', { name: 'نزدیک‌ترین سال‌ها' }).or(page.getByRole('region', { name: 'سال تولد' }).locator('.rt-event').first())).toBeVisible()
  })

  test('birthday twin: sourced people born that day, and the share card from the build', async ({ page, request }) => {
    await open(page, '/birthday/twin/08-09')
    const twins = page.getByRole('region', { name: 'هم‌زادروزها' })
    await expect(twins.locator('.rt-twin').first()).toBeVisible()
    await expect(twins).toContainText('شاهزاده رضا پهلوی')
    const card = await page.locator('.rt-share-card').getAttribute('src')
    expect(card).toBe('/og/twin/08-09.jpg')
    const r = await request.get(card!)
    expect(r.ok()).toBe(true)
    expect(r.headers()['content-type']).toContain('image/jpeg')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/twin\/08-09\.jpg$/)
  })

  test('compare: build a link from names and days, see the columns side by side; nothing but the link holds them', async ({ page, context }) => {
    await open(page, '/birthday/compare?p=' + encodeURIComponent('من~08-09'))
    await expect(page.getByLabel('نام نفر ۱')).toHaveValue('من')
    await page.getByLabel('نام نفر ۲').fill('مامان')
    await page.getByLabel('ماه نفر ۲').selectOption({ label: 'دی' })
    await page.getByLabel('روز نفر ۲').selectOption({ label: '۳' })
    await page.getByRole('button', { name: 'کنار هم بگذار' }).click()
    await expect(page).toHaveURL(/\/birthday\/compare\?p=/)
    const cols = page.getByTestId('compare-columns')
    await expect(cols.getByRole('region', { name: 'من' })).toContainText('۹ آبان')
    await expect(cols.getByRole('region', { name: 'مامان' })).toContainText('۳ دی')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/og\/compare\/all\.jpg$/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    // a broken link is a calm empty form, not an error
    await open(page, '/birthday/compare?p=' + encodeURIComponent('x~13-40|y'))
    await expect(page.getByTestId('compare-columns')).toHaveCount(0)
    await expect(page.getByLabel('نام نفر ۱')).toBeVisible()
    await stillAnonymous(context)
  })

  test('daily quiz: the answer is not in the page before the pick; one answer a day, kept with the streak on this device', async ({ page }) => {
    await open(page, '/quiz')
    const quiz = page.getByTestId('daily-quiz')
    await expect(quiz.locator('.rt-quiz-opt')).toHaveCount(4)
    // nothing on the page tells the right option apart before the pick
    const states = await quiz.locator('.rt-quiz-opt').evaluateAll((bs) => bs.map((b) => b.getAttribute('data-state')))
    expect(new Set(states).size).toBe(1)
    expect(await page.content()).not.toMatch(/data-answer|"answer"|data-correct/)
    await quiz.locator('.rt-quiz-opt').first().click()
    await expect(quiz.locator('.rt-quiz-verdict')).toBeVisible()
    await expect(quiz.locator('.rt-quiz-opt[data-state="right"]')).toHaveCount(1)
    await expect(quiz.locator('.rt-quiz-opt').first()).toBeDisabled()
    const stored = await page.evaluate(() => localStorage.getItem('ih_quiz_v1'))
    expect(stored).toContain('"choice"')
    await page.reload()
    await hydrated(page)
    await expect(page.getByTestId('daily-quiz').locator('.rt-quiz-verdict')).toBeVisible()
    // the pick is final: it stays marked, and the other years can no longer be chosen
    await expect(page.getByTestId('daily-quiz').locator('.rt-quiz-opt:disabled')).toHaveCount(4)
  })

  test('daily quiz: after the answer, the week, the way to the story, the next question and the other game', async ({ page }) => {
    await open(page, '/quiz')
    const quiz = page.getByTestId('daily-quiz')
    await expect(quiz.locator('.qz-hint')).toBeVisible()
    await quiz.locator('.rt-quiz-opt').first().click()
    await expect(quiz.locator('.rt-quiz-verdict')).toBeVisible()
    await expect(quiz.locator('.qz-hint')).toHaveCount(0)
    await expect(quiz.locator('.qz-week li')).toHaveCount(7)
    await expect(quiz.locator('.qz-week li.is-today')).toHaveClass(/is-(won|lost)/)
    const read = quiz.locator('.qz-read')
    await expect(read).toContainText('ماجرایش را بخوان')
    expect(await read.getAttribute('href')).toMatch(/^\//)
    await expect(quiz.locator('.qz-next .ch-count')).toHaveText(/^[۰-۹]{2}:[۰-۹]{2}:[۰-۹]{2}$/)
    await expect(quiz.getByTestId('quiz-keep')).toContainText('روی همین دستگاه')
    await expect(page.locator('.qz-door.is-game')).toHaveAttribute('href', '/chistan')
  })

  test('/today: the day in history, with the daily reminder door and the quiz', async ({ page, context }) => {
    await open(page, '/today')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('برگ امروز')
    await expect(page.getByTestId('leaf').locator('.lf-title')).toBeVisible()
    const remind = page.getByTestId('reminder-daily')
    await expect(remind.getByRole('link', { name: 'در تلگرام' })).toHaveAttribute('href', 'https://t.me/iiraan_e2e_bot/app')
    await expect(page.locator('.lf-doors').getByRole('link', { name: /آزمونک روز/ })).toHaveAttribute('href', '/quiz')
    await stillAnonymous(context)
  })

  test('confirm and unsubscribe links that are broken or forged say so calmly', async ({ page }) => {
    await open(page, '/remind/stop?t=forged.token')
    await expect(page.getByTestId('reminder-link').getByRole('alert')).toContainText('این پیوند درست نیست')
    await expect(page.locator('#ih-discussion-h'), 'a private link page has no comments').toHaveCount(0)
    await open(page, '/remind/confirm')
    await expect(page.getByTestId('reminder-link').getByRole('alert')).toContainText('این پیوند درست نیست')
  })
})

/** a Telegram user of this test alone: the subscriptions live in the shared e2e database */
const someone = () => 1_000_000 + Math.floor(Math.random() * 1_000_000_000)

test.describe('reminders inside the Telegram Mini App', () => {
  test('the birthday and daily switches: Telegram asks to let the bot write, then they stay on', async ({ page }) => {
    await mockTelegram(page, { initData: signedInitData({ userId: someone() }) })
    await open(page, '/tg/birthday?d=08-09')
    const remind = page.getByTestId('reminder-birthday')
    await expect(remind.getByRole('button', { name: 'در همین تلگرام برایم بفرست' })).toBeVisible()
    await remind.getByRole('button', { name: 'در همین تلگرام برایم بفرست' }).click()
    await expect(remind.getByRole('button', { name: /روشن است/ })).toHaveAttribute('aria-pressed', 'true')
    expect((await tgCalls(page)).map((c) => c[0])).toContain('requestWriteAccess')

    // the same Telegram user, later: the switch remembers; turn it off again
    await open(page, '/tg/birthday?d=08-09')
    const again = page.getByTestId('reminder-birthday')
    await expect(again.getByRole('button', { name: /روشن است/ })).toBeVisible()
    await again.getByRole('button', { name: /روشن است/ }).click()
    await expect(again.getByRole('button', { name: 'در همین تلگرام برایم بفرست' })).toBeVisible()

    await open(page, '/tg')
    const daily = page.getByTestId('reminder-daily')
    await daily.getByRole('button', { name: 'در همین تلگرام برایم بفرست' }).click()
    await expect(daily.getByRole('button', { name: /روشن است/ })).toBeVisible()
  })

  test('no write permission: nothing is stored and the reader is told why', async ({ page }) => {
    await mockTelegram(page, { initData: signedInitData({ firstName: 'بی‌اجازه', userId: someone() }), writeAccess: false })
    await open(page, '/tg')
    const daily = page.getByTestId('reminder-daily')
    await daily.getByRole('button', { name: 'در همین تلگرام برایم بفرست' }).click()
    await expect(daily.getByRole('alert')).toContainText('بدون اجازهٔ پیام')
    await expect(daily.getByRole('button', { name: 'در همین تلگرام برایم بفرست' })).toBeVisible()
  })

  test('stale launch data: no switch and no error, just a calm line', async ({ page }) => {
    await mockTelegram(page, { initData: signedInitData({ authAgeSec: 3 * 24 * 3600, userId: someone() }) })
    await open(page, '/tg')
    const daily = page.getByTestId('reminder-daily')
    await expect(daily.getByRole('status')).toContainText('تلگرام هویتت را تأیید نکرد')
    await expect(daily.getByRole('button')).toHaveCount(0)
  })
})
