/* «چند درصد ایران را دیده‌ای؟» against the production build: mark provinces on the map and in the list, tick World
 * Heritage, get the card from the server, come back to the same map, open a shared map and compare, and refuse
 * codes that are not maps. */
import { test, expect, hydrated } from './fixtures'
import { encodeSeen } from '../src/lib/seen/model'

const FRIEND = encodeSeen({ provinces: { tehran: 2, fars: 1, gilan: 1 }, heritage: ['persepolis'] })

test.describe('how much of Iran have you seen', () => {
  test('marking provinces and heritage counts them, draws the card, and is kept for the next visit', async ({ page }) => {
    await page.goto('/seen')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('چند درصد ایران را دیده‌ای؟')
    await expect(page.locator('.sn-pct')).toHaveText('۰٪')
    await expect(page.locator('.sc-card')).toHaveCount(0)

    // the map: one tap «رفته‌ام», a second «زندگی کرده‌ام», a third clears
    const fars = page.locator('[data-province="fars"]')
    await fars.dispatchEvent('click')
    await expect(fars).toHaveAttribute('aria-label', 'فارس: رفته‌ام')
    await expect(page.locator('.sn-pct')).toHaveText('۳٪')
    await fars.dispatchEvent('click')
    await expect(fars).toHaveAttribute('data-mark', '2')
    await fars.dispatchEvent('click')
    await expect(page.locator('.sn-pct')).toHaveText('۰٪')

    // the list does the same, and the keyboard reaches the map
    for (const s of ['tehran', 'gilan', 'kerman']) await page.locator(`[data-chip="${s}"]`).click()
    await page.locator('[data-chip="tehran"]').click()
    await page.locator('[data-province="yazd"]').focus()
    await page.keyboard.press('Enter')
    await expect(page.locator('.sn-pct')).toHaveText('۱۳٪')
    await expect(page.locator('.sn-title')).toHaveText('تازه‌سفر')
    await page.getByLabel('تخت‌جمشید', { exact: true }).check()
    await expect(page.locator('.sn-facts')).toContainText('۴ از ۳۱ استان')
    await expect(page.locator('.sn-facts')).toContainText('۱ از ۳۰ میراث جهانی')

    // the card comes from the server with the name's letters only
    const drawn = page.waitForResponse((r) => r.url().includes('/card/seen/') && r.url().includes('/story') && r.url().includes('n='))
    await page.getByLabel(/نام تو/).fill('سارا ۱۲')
    const res = await drawn
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toBe('image/png')
    expect(decodeURIComponent(res.url())).toMatch(/n=سارا$/)
    await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole('link', { name: 'ذخیرهٔ تصویر' })).toHaveAttribute('download', 'iiraan-my-iran-story.png')
    await expect(page.getByRole('heading', { name: 'سفر بعدی کجا؟' })).toBeVisible()
    await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)

    // the same map on the next visit
    await page.reload()
    await hydrated(page)
    await expect(page.locator('.sn-pct')).toHaveText('۱۳٪')
    await expect(page.locator('[data-chip="tehran"]')).toHaveAttribute('data-mark', '2')
    await expect(page.getByLabel('تخت‌جمشید', { exact: true })).toBeChecked()

    // a friend's map says what the two share
    await page.goto(`/seen/map/${FRIEND}?n=${encodeURIComponent('نیما')}`)
    await hydrated(page)
    await expect(page.getByTestId('seen-both')).toContainText('۲ استان را هر دو دیده‌اید')

    await page.goto('/seen')
    await hydrated(page)
    await page.getByRole('button', { name: 'پاک کردن همه' }).click()
    await expect(page.locator('.sn-pct')).toHaveText('۰٪')
  })

  test('a shared map: its page shows the map, the provinces and a way to make your own', async ({ page, request }) => {
    await page.goto(`/seen/map/${FRIEND}?n=${encodeURIComponent('نیما')}`)
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('نیما ۱۰٪ ایران را دیده است')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/card/seen/${FRIEND}/wide\\?n=`))
    await expect(page.locator('.sn-shared-img')).toBeVisible()
    await expect(page.getByRole('link', { name: 'فارس', exact: true })).toHaveAttribute('href', '/province/fars')
    await expect(page.getByTestId('seen-both')).toHaveCount(0)
    await page.getByRole('link', { name: /نقشهٔ خودت را بساز/ }).click()
    await expect(page).toHaveURL(/\/seen$/)

    for (const size of ['story', 'post', 'square', 'wide']) {
      const img = await request.get(`/card/seen/${FRIEND}/${size}`)
      expect(img.status(), size).toBe(200)
      expect(img.headers()['content-type']).toBe('image/png')
    }
  })

  test('what is not a map is refused', async ({ page, request }) => {
    expect((await request.get('/card/seen/nonsense/post')).status()).toBe(404)
    expect((await request.get(`/card/seen/${FRIEND}/huge`)).status()).toBe(404)
    const res = await page.goto('/seen/map/nonsense')
    expect(res?.status()).toBe(404)
  })
})
