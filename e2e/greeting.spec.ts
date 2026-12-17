/* «کارت تبریک یلدا و نوروز» against the production build: make a card (verse, design, greeting line, names, size),
 * get its image from the server, open the page a shared link leads to, answer it, and refuse cards that cannot exist. */
import { test, expect, hydrated } from './fixtures'

test.describe('greeting cards', () => {
  test('the Yalda studio: pick a verse and a design, write the names, and the card is drawn with them', async ({ page }) => {
    await page.goto('/greeting/yalda')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('کارت تبریک شب یلدا')
    const card = page.locator('.gr-card')
    await expect(card).toBeVisible({ timeout: 20_000 })

    await page.getByRole('radio', { name: /رسید مژده که/ }).click()
    await page.getByRole('radio', { name: 'شب چله', exact: true }).click()
    await page.getByRole('radio', { name: 'شب یلدا مبارک', exact: true }).click()
    await page.getByRole('radio', { name: 'پست', exact: true }).click()
    const drawn = page.waitForResponse((r) => r.url().includes('/card/greeting/yalda/hafez-179-1/shab/post') && r.url().includes('to=') && r.url().includes('n='))
    await page.getByLabel('برای', { exact: true }).fill('مامان')
    await page.getByLabel('از طرف').fill('سارا ۱۲۳')
    const res = await drawn
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toBe('image/png')
    // digits never reach the card: only the letters of the name are in its link
    expect(decodeURIComponent(res.url())).toMatch(/n=سارا$/)
    await expect(card).toBeVisible()
    await expect(page.getByRole('link', { name: 'ذخیرهٔ تصویر' })).toHaveAttribute('download', /iiraan-yalda-\d{4}-post\.png/)
    // no page comments under a card
    await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)
  })

  test('the Nowruz studio offers its own verses, Khayyam among them, and a random verse', async ({ page }) => {
    await page.goto('/greeting/nowruz')
    await hydrated(page)
    await expect(page.getByRole('radio', { name: 'خیام', exact: true })).toBeVisible()
    await page.getByRole('radio', { name: 'خیام', exact: true }).click()
    await expect(page.locator('.gr-verse')).toHaveCount(1)
    await expect(page.locator('.gr-verse')).toContainText('گل نسیم نوروز خوش است')
    const before = await page.locator('.gr-verse.is-on').count()
    await page.getByRole('button', { name: 'بیت تصادفی' }).click()
    await expect(page.locator('.gr-verse.is-on')).toHaveCount(1)
    expect(before).toBeLessThanOrEqual(1)
  })

  test('a shared card: its page shows the card, the verse with its source, and a way to answer', async ({ page }) => {
    await page.goto(`/greeting/card/yalda/hafez-166-4/anar?y=1405&to=${encodeURIComponent('مامان')}&n=${encodeURIComponent('سارا')}`)
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('مامان جان، یلدا مبارک')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/card\/greeting\/yalda\/hafez-166-4\/anar\/wide\?/)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('.gr-quote')).toContainText('حافظ، غزل ۱۶۶')
    await expect(page.locator('.gr-quote a').first()).toHaveAttribute('href', '/library/hafez/ghazal/166')
    await page.getByRole('link', { name: 'با یک کارت به سارا جواب بده' }).click()
    await expect(page).toHaveURL(/\/greeting\/yalda\?to=/)
    await expect(page.getByLabel('برای', { exact: true })).toHaveValue('سارا')
  })

  test('cards that cannot exist are refused; every size of a real one is an image', async ({ request }) => {
    for (const bad of ['/card/greeting/yalda/hafez-1-1/anar/story', '/card/greeting/yalda/hafez-166-4/rose/story', '/card/greeting/eid/hafez-166-4/anar/story', '/card/greeting/yalda/hafez-166-4/anar/huge']) {
      expect((await request.get(bad)).status(), bad).toBe(404)
    }
    expect((await request.get('/greeting/card/yalda/hafez-1-1/anar')).status()).toBe(404)
    const sizes: Record<string, [number, number]> = { story: [1080, 1920], post: [1080, 1350], square: [1080, 1080], wide: [1200, 630] }
    for (const [size, [w, h]] of Object.entries(sizes)) {
      const r = await request.get(`/card/greeting/nowruz/khayyam-19/sabzeh/${size}?g=3`)
      expect(r.status(), size).toBe(200)
      const png = await r.body()
      expect(png.subarray(1, 4).toString()).toBe('PNG')
      expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([w, h])
    }
  })

  test('the landing leads to both studios, and the Yalda page of the festivals leads to the card', async ({ page }) => {
    await page.goto('/greeting')
    await hydrated(page)
    await expect(page.getByRole('link', { name: /کارت شب یلدا/ })).toHaveAttribute('href', '/greeting/yalda')
    await expect(page.getByRole('link', { name: /کارت نوروز/ })).toHaveAttribute('href', '/greeting/nowruz')
    await page.goto('/festivals/yalda')
    await expect(page.getByRole('link', { name: /کارت تبریک یلدا بساز/ })).toHaveAttribute('href', '/greeting/yalda')
  })
})
