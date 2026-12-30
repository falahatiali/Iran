/* «چهار گوشهٔ من» against the production build: pick towns with the type-ahead (mouse and keyboard), make the page,
 * see its map, lines and town cards, get the card from the server, change the picks, and refuse codes that are not ours. */
import { test, expect, hydrated } from './fixtures'
import { encodeCorners, SAMPLE } from '../src/lib/corners/model'

const FRIEND = encodeCorners(SAMPLE)

test.describe('four corners', () => {
  test('pick towns, make the page, read it, send the card, change the picks', async ({ page }) => {
    await page.goto('/corners')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('پدربزرگ‌ها و مادربزرگ‌هایت')
    await expect(page.getByRole('button', { name: 'نقشهٔ چهار گوشه‌ام را بساز' })).toBeDisabled()

    // the keyboard: type, arrow, Enter
    const slots = page.getByRole('combobox')
    await expect(slots).toHaveCount(4)
    await slots.nth(0).fill('تبریز')
    await expect(page.getByRole('option', { name: /^تبریز/ }).first()).toBeVisible()
    await page.keyboard.press('Enter')
    await expect(page.locator('.cn-picked').first()).toContainText('تبریز')

    // the mouse; then the same town again, and the fourth slot left empty
    await slots.nth(0).fill('شیراز')
    await page.getByRole('option', { name: /^شیراز/ }).first().click()
    await expect(page.locator('.cn-picked').nth(1)).toContainText('شیراز')
    await slots.nth(0).fill('تبریز')
    await page.getByRole('option', { name: /^تبریز/ }).first().click()
    await expect(page.locator('.cn-picked')).toHaveCount(3)
    await expect(page.locator('.cn-hint')).toContainText('سه جا انتخاب شده')

    await page.getByRole('link', { name: 'نقشهٔ چهار گوشه‌ام را بساز' }).click()
    await expect(page).toHaveURL(/\/corners\/r\/a_[0-9a-z]+_[0-9a-z]+_[0-9a-z]+_-$/)
    const url = page.url()

    // the page: the map, the lines the data supports, one card per town (the twice-picked town has two roles)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('چهار گوشهٔ یک خانواده')
    await expect(page.locator('.cn-kicker')).toHaveText('دو جا، یک گره')
    await expect(page.getByRole('img', { name: /نقشهٔ ایران با تبریز، شیراز/ })).toBeVisible()
    await expect(page.locator('.cn-pins .cn-pin')).toHaveCount(2)
    await expect(page.locator('.cn-threads path')).toHaveCount(2)
    await expect(page.locator('.cn-lines')).toContainText('۲ جا در ۲ استان')
    await expect(page.locator('.cn-lines')).toContainText('فاصلهٔ هوایی دورترین دو جا: حدود')
    await expect(page.locator('.cn-lines')).toContainText('کیلومتر')
    const cards = page.locator('.cn-card')
    await expect(cards).toHaveCount(2)
    await expect(cards.first()).toContainText('پدرِ پدر و پدرِ مادر')
    await expect(cards.first().locator('h2')).toHaveText('تبریز')
    await expect(cards.first().getByText('جمعیت')).toBeVisible()
    await expect(cards.nth(1)).toContainText('مادرِ پدر')
    await expect(cards.first().getByRole('link', { name: /صفحهٔ تبریز/ })).toHaveAttribute('href', '/city/tabriz')
    await expect(page.locator('.cn-fine')).toContainText('این تصویر جاهاست، نه سند تبار.')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/card\/corners\/a_[0-9a-z_-]+\/wide$/)

    // the card comes from the server, and the page has no comment thread
    await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole('link', { name: 'ذخیرهٔ تصویر' })).toHaveAttribute('download', 'iiraan-four-corners-story.png')
    await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)

    // change the picks: the slots come back filled
    await page.getByRole('link', { name: 'شهرهای این نقشه را عوض کن' }).click()
    await expect(page).toHaveURL(/\/corners\?c=a_/)
    await expect(page.locator('.cn-picked').first()).toContainText('تبریز')
    await expect(page.locator('.cn-picked')).toHaveCount(3)
    await page.goBack()
    expect(page.url()).toBe(url)
  })

  test('a friend\'s page and the picture in every size', async ({ page, request }) => {
    await page.goto(`/corners/r/${FRIEND}`)
    await hydrated(page)
    await expect(page.locator('.cn-card')).toHaveCount(4)
    await expect(page.locator('.cn-kicker')).toHaveText('چهار جا، یک گره')
    await expect(page.locator('.cn-lines')).toContainText('۴ جا در ۴ استان')
    await page.getByRole('link', { name: 'چهار گوشهٔ خودت را بساز' }).click()
    await expect(page).toHaveURL(/\/corners$/)

    for (const size of ['story', 'post', 'square', 'wide']) {
      const img = await request.get(`/card/corners/${FRIEND}/${size}`)
      expect(img.status(), size).toBe(200)
      expect(img.headers()['content-type']).toBe('image/png')
    }
  })

  test('the picker\'s own link preview is a sample, and what is not ours is refused', async ({ page, request }) => {
    await page.goto('/corners')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/card/corners/${FRIEND}/wide$`))
    expect((await request.get('/card/corners/nonsense/post')).status()).toBe(404)
    expect((await request.get(`/card/corners/${FRIEND}/huge`)).status()).toBe(404)
    expect((await request.get('/card/corners/a_-_-_-_-/post')).status()).toBe(404)
    for (const code of ['nonsense', 'a_-_-_-_-', 'a_zzzzzz_-_-_-', `${FRIEND}x`]) {
      const res = await page.goto(`/corners/r/${code}`)
      expect(res?.status(), code).toBe(404)
    }
  })
})
