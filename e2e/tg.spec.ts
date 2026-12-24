/* The Telegram Mini App (/tg) against the production build, with telegram-web-app.js replaced by a recording mock
 * (e2e/telegramMock.ts): the launch check on the server, Telegram's buttons and haptics, deep links, sharing,
 * CloudStorage, the fallback outside Telegram, and who may frame the page. */
import type { Page } from '@playwright/test'
import { test, expect, hydrated, tehranIso } from './fixtures'
import { mockTelegram, signedInitData, tgCalls, tgFire, tgState } from './telegramMock'

async function openTg(page: Page, path = '/tg', opts: Parameters<typeof mockTelegram>[1] = { initData: signedInitData() }) {
  await mockTelegram(page, opts)
  await page.goto(path)
  await hydrated(page)
}

test.describe('Telegram Mini App', () => {
  test('inside Telegram: ready, expanded, greeted by the verified name, and the main button opens today\'s riddle', async ({ page }) => {
    await openTg(page)
    await expect(page.locator('.tg-hello')).toHaveText('درود، آرش')
    await expect(page.locator('html')).toHaveClass(/tg-app/)
    await expect(page.locator('.tg-outside')).toHaveCount(0)
    // the site's own chrome is not drawn inside the Mini App
    await expect(page.locator('.site-header, .site-footer')).toHaveCount(0)
    const calls = (await tgCalls(page)).map((c) => c[0])
    expect(calls).toContain('ready')
    expect(calls).toContain('expand')
    await expect.poll(async () => (await tgState(page))?.main).toMatchObject({ is_visible: true, text: expect.stringContaining('چیستان امروز') })
    expect((await tgState(page))?.back).toBe(false)

    await tgFire(page, 'mainButtonClicked')
    await expect(page).toHaveURL(/\/tg\/chistan$/)
    await expect(page.locator('.ch-title')).toHaveText('چیستان تاریخ')
    // Telegram's script runs once per page load: a navigation must not add it again (that would reset its state)
    await expect(page.locator('script[src*="telegram-web-app.js"]')).toHaveCount(1)
    await expect.poll(async () => (await tgState(page))?.back).toBe(true)
    await tgFire(page, 'backButtonClicked')
    await expect(page).toHaveURL(/\/tg$/)
    await expect.poll(async () => (await tgState(page))?.back).toBe(false)
  })

  test('forged or stale launch data is refused by the server: no name, but the app still works', async ({ page }) => {
    await openTg(page, '/tg', { initData: signedInitData({ token: '987654321:AAForgedTokenForgedTokenForged_xx' }) })
    await expect(page.locator('.tg-hello')).toHaveText('درود')
    await expect(page.locator('.tg-fest')).toBeVisible()

    const stale = await page.context().newPage()
    await openTg(stale, '/tg', { initData: signedInitData({ authAgeSec: 3 * 24 * 3600 }) })
    await expect(stale.locator('.tg-hello')).toHaveText('درود')
    await stale.close()
  })

  test('the home screen: next festival with a countdown, ways in, dynasties and the day in history', async ({ page }) => {
    await openTg(page)
    await expect(page.locator('.tg-fest-name')).not.toBeEmpty()
    // a festival that is on today shows «امروز جشن است!» instead of the four countdown numbers, so the test holds on any day
    await expect(page.locator('.tg-count dd, .tg-fest-live').first()).toBeVisible()
    if (!(await page.locator('.tg-fest-live').count())) await expect(page.locator('.tg-count dd')).toHaveCount(4)
    await expect(page.locator('.tg-door')).toHaveCount(5)
    await expect(page.locator('.tg-dyn-chip').first()).toBeVisible()
    await expect(page.locator('#today-h')).toBeVisible()
    // a site page opened from the Mini App stays in the app (router, not a reload) and Telegram's back returns
    await page.locator('.tg-door', { hasText: 'جشن‌های ایرانی' }).click()
    await expect(page).toHaveURL(/\/festivals$/)
    await expect.poll(async () => (await tgCalls(page)).some(([n, c]) => n === 'setHeaderColor' && c === '#070d1f')).toBe(true)
    await tgFire(page, 'backButtonClicked')
    await expect(page).toHaveURL(/\/tg$/)
  })

  test('a startapp deep link opens its festival; Telegram\'s back button then leads home', async ({ page }) => {
    await openTg(page, '/tg', { initData: signedInitData({ startParam: 'festival-sadeh' }), startParam: 'festival-sadeh' })
    await expect(page).toHaveURL(/\/festivals\/sadeh$/)
    await expect(page.locator('h1')).toContainText('سده')
    await expect.poll(async () => (await tgState(page))?.back).toBe(true)
    await tgFire(page, 'backButtonClicked')
    await expect(page).toHaveURL(/\/tg$/)
    // coming home does not jump to the festival again
    await hydrated(page)
    await expect(page.locator('.tg-brand')).toBeVisible()
    await expect(page).toHaveURL(/\/tg$/)
  })

  test('an unknown or malformed start param stays home', async ({ page }) => {
    await openTg(page, '/tg', { initData: signedInitData({ startParam: 'festival-made-up' }), startParam: 'festival-made-up' })
    await hydrated(page)
    await expect(page).toHaveURL(/\/tg$/)
    await expect(page.locator('.tg-brand')).toBeVisible()
  })

  test('the daily game: haptics on each verdict, CloudStorage keeps the day, and the result goes to Telegram\'s share sheet without the answer', async ({ page }) => {
    await openTg(page, '/tg/chistan')
    for (let i = 0; i < 6; i++) {
      if (await page.locator('.ch-end').isVisible()) break
      const input = page.locator('#ch-q')
      await expect(input).toBeEnabled()
      await input.fill('ا')
      const before = await page.locator('.ch-guess').count()
      await page.locator('#ch-hits [role="option"] button').first().click()
      await expect(page.locator('.ch-guess')).toHaveCount(before + 1)
    }
    await expect(page.locator('.ch-end')).toBeVisible()
    const haptics = (await tgCalls(page)).filter(([n]) => n === 'haptic.notification').map(([, t]) => t)
    expect(haptics.length).toBeGreaterThan(0)
    expect(haptics.every((t) => ['warning', 'success', 'error'].includes(t as string))).toBe(true)

    const key = `chistan_${tehranIso().replace(/-/g, '')}`
    await expect.poll(async () => Object.keys((await tgState(page))?.cloud ?? {})).toContain(key)

    await expect.poll(async () => (await tgState(page))?.main).toMatchObject({ is_visible: true, text: 'هم‌رسانی نتیجه در تلگرام' })
    await tgFire(page, 'mainButtonClicked')
    const shared = (await tgCalls(page)).find(([n]) => n === 'openTelegramLink')?.[1] as string
    expect(shared).toMatch(/^https:\/\/t\.me\/share\/url\?url=/)
    const u = new URL(shared)
    expect(u.searchParams.get('url')).toBe('https://t.me/iiraan_e2e_bot/app?startapp=chistan')
    const text = u.searchParams.get('text') ?? ''
    expect(text).toMatch(/^چیستان تاریخ #/)
    const answer = (await page.locator('.ch-answer a').innerText()).trim()
    expect(text).not.toContain(answer)
  })

  test('a day played on another device arrives through CloudStorage', async ({ page }) => {
    const date = tehranIso()
    const day = { guesses: [{ id: 'cloud-test', name: 'از ابر', correct: false, sameDynasty: false, direction: 'later' }], done: false, won: false }
    await openTg(page, '/tg/chistan', { initData: signedInitData(), cloud: { [`chistan_${date.replace(/-/g, '')}`]: JSON.stringify(day) } })
    await expect(page.locator('.ch-guess .ch-guess-name').first()).toHaveText('از ابر')
  })

  test('outside Telegram: a hint with the link into Telegram, and the page still works with its own button', async ({ page }) => {
    await openTg(page, '/tg', {})
    await expect(page.locator('.tg-outside')).toBeVisible()
    await expect(page.locator('.tg-outside-btn')).toHaveAttribute('href', 'https://t.me/iiraan_e2e_bot/app')
    await expect(page.locator('.tg-hello')).toHaveText('درود')
    await page.locator('.tg-main-action button').click()
    await expect(page).toHaveURL(/\/tg\/chistan$/)
    await expect(page.locator('.ch-title')).toHaveText('چیستان تاریخ')
  })

  test('?tgWebAppStartParam= works as a deep link outside Telegram too', async ({ page }) => {
    await openTg(page, '/tg?tgWebAppStartParam=chistan', {})
    await expect(page).toHaveURL(/\/tg\/chistan$/)
  })

  test('headers: private, framable only by Telegram Web, and only there may Telegram\'s script load', async ({ request }) => {
    const tg = await request.get('/tg')
    expect(tg.headers()['cache-control']).toBe('private, no-store')
    expect(tg.headers()['content-security-policy']).toContain("frame-ancestors 'self' https://web.telegram.org;")
    expect(tg.headers()['content-security-policy']).toMatch(/script-src [^;]*https:\/\/telegram\.org/)
    const site = await request.get('/festivals')
    expect(site.headers()['content-security-policy']).toContain("frame-ancestors 'self';")
    expect(site.headers()['x-frame-options']).toBe('SAMEORIGIN')
  })
})
