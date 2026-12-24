/* Public game player counts on /games (deduplicated per player) and the rich /admin/games analytics report. */
import { hydrated } from './fixtures'
import { adminEmail, adminPassword, asNewVisitor, dismissConsent, expect, registerAndVerify, signInOrRegister, signOutViaMenu, test, unique } from './accounts'

const password = 'cypress-of-kashmar'

test.describe('game stats & admin games report', () => {
  test('playing a game increments its public player count on /games once per unique player', async ({ page }) => {
    await asNewVisitor(page)
    await page.goto('/games')
    await hydrated(page)
    await dismissConsent(page)

    const orderStat = page.locator('[data-game-stat="order"]')
    await expect(orderStat).toBeVisible()
    const before = Number(await orderStat.getAttribute('data-count'))

    // Play a round of /order (ردیف‌کن)
    await page.goto('/order')
    await hydrated(page)
    const cards = page.locator('.pl-cards button')
    await expect(cards).toHaveCount(5)
    for (let i = 0; i < 5; i++) await cards.nth(i).click()
    const finish1 = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/_serverFn/'))
    await page.getByRole('button', { name: 'بررسی کن' }).click()
    await expect(page.locator('.pl-result')).toBeVisible()
    await finish1
    await page.goto('/games')
    await hydrated(page)
    await expect(orderStat).toBeVisible()
    const afterFirst = Number(await orderStat.getAttribute('data-count'))
    expect(afterFirst).toBe(before + 1)
    await expect(orderStat).toContainText('نفر بازی کرده‌اند')

    // Play a second round with the SAME browser token — public unique count must NOT increase again
    await page.goto('/order')
    await hydrated(page)
    await page.getByRole('button', { name: 'بازی تازه' }).click()
    for (let i = 0; i < 5; i++) await cards.nth(i).click()
    const finish2 = page.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/_serverFn/'))
    await page.getByRole('button', { name: 'بررسی کن' }).click()
    await expect(page.locator('.pl-result')).toBeVisible()
    await finish2

    await page.goto('/games')
    await hydrated(page)
    await expect(orderStat).toBeVisible()
    const afterSecond = Number(await orderStat.getAttribute('data-count'))
    expect(afterSecond).toBe(afterFirst)
  })

  test('non-admin reader is refused /admin/games and super admin sees full report, geo/devices, recent feed and range switcher', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))

    // 1. Regular reader is forbidden
    await asNewVisitor(page)
    await registerAndVerify(page, unique('gamer'), password, 'بازیکن عادی')
    await page.goto('/admin/games')
    await hydrated(page)
    await expect(page.getByRole('heading', { name: 'گزارش بازی‌ها' })).toHaveCount(0)
    await signOutViaMenu(page)

    // 2. Super admin accesses /admin/games
    await signInOrRegister(page, adminEmail, adminPassword, 'مدیر آزمایش')
    await page.goto('/admin/games')
    await hydrated(page)
    await dismissConsent(page)

    await expect(page.getByRole('heading', { name: 'گزارش بازی‌ها' })).toBeVisible()
    await expect(page.locator('.adm-games-kpis .adm-stat')).toHaveCount(5)
    await expect(page.getByRole('heading', { name: 'روند روزانهٔ بازی‌ها و بازیکنان یکتا' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'جدول جزئیات هر بازی' })).toBeVisible()
    await expect(page.locator('.adm-games-table tbody tr')).toHaveCount(8)
    await expect(page.getByRole('heading', { name: 'توزیع جغرافیایی بازیکنان' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'دستگاه بازیکنان (موبایل در برابر دسکتاپ)' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'آخرین بازی‌ها' })).toBeVisible()
    await expect(page.getByRole('heading', { name: 'تحلیل عمیق میزهای آنلاین (آرنا)' })).toBeVisible()

    // Range switcher updates active range cleanly
    const btn7d = page.getByRole('button', { name: '۷ روز اخیر' })
    await btn7d.click()
    await expect(btn7d).toHaveAttribute('aria-pressed', 'true')
    const btnAll = page.getByRole('button', { name: 'کل زمان' })
    await btnAll.click()
    await expect(btnAll).toHaveAttribute('aria-pressed', 'true')

    // Sorting works (including average duration)
    await page.getByRole('button', { name: /میانگین مدت بازی/ }).click()
    await expect(page.locator('.adm-games-table tbody tr')).toHaveCount(8)

    expect(errors).toEqual([])
  })
})
