/* «تو کدام چهرهٔ تاریخی؟» against the production build: answer the twelve questions, see the figure with reasons
 * taken from its page and its references, get the card, come back to the same result, open a shared result, and
 * refuse codes that are not results. */
import { test, expect, hydrated } from './fixtures'
import { encodeAnswers, resultOf } from '../src/lib/whoami/model'

const ANSWERS = [2, 2, 1, 3, 1, 0, 0, 1, 2, 2, 2, 1]
const CODE = encodeAnswers(ANSWERS)
const FIGURE = resultOf(ANSWERS).best.figure

test.describe('which figure of history are you', () => {
  test('twelve answers lead to a figure with sourced reasons, a card, and the same result on the next visit', async ({ page }) => {
    await page.goto('/whoami')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('تو کدام چهرهٔ تاریخ ایرانی؟')
    await expect(page.locator('.wh-count')).toHaveText('پرسش ۱ از ۱۲')

    // going back keeps the answer already given
    await page.locator('.wh-opt').nth(ANSWERS[0]).click()
    await expect(page.locator('.wh-count')).toHaveText('پرسش ۲ از ۱۲')
    await page.getByRole('button', { name: /پرسش پیش/ }).click()
    await expect(page.locator('.wh-opt.is-on')).toHaveCount(1)
    for (const a of ANSWERS) await page.locator('.wh-opt').nth(a).click()

    const result = page.locator('.wh-result')
    await expect(result.getByRole('heading', { level: 2 })).toHaveText(FIGURE.name)
    await expect(result.locator('.wh-line')).toHaveText(FIGURE.line)
    // every reason is a sentence of the figure's own page
    const quotes = await result.locator('.wh-reasons q').allTextContents()
    expect(quotes.length).toBeGreaterThan(0)
    for (const q of quotes) expect(FIGURE.corpus).toContain(q)
    await expect(result.locator('.wh-refs')).toContainText('منبع‌ها')
    await expect(result.getByRole('link', { name: `بیشتر دربارهٔ ${FIGURE.name}` })).toHaveAttribute('href', FIGURE.href)
    await expect(page.getByText('این یک سرگرمی است، نه داوری تاریخ.')).toBeVisible()
    await expect(page.locator('.wh-near li')).toHaveCount(2)

    const drawn = page.waitForResponse((r) => r.url().includes(`/card/whoami/${CODE}/story`) && r.url().includes('n='))
    await page.getByLabel(/نام تو/).fill('سارا ۷')
    const res = await drawn
    expect(res.status()).toBe(200)
    expect(res.headers()['content-type']).toBe('image/png')
    expect(decodeURIComponent(res.url())).toMatch(/n=سارا$/)
    await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
    await expect(page.getByRole('link', { name: 'ذخیرهٔ تصویر' })).toHaveAttribute('download', `iiraan-whoami-${FIGURE.id}-story.png`)
    await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)

    await page.reload()
    await hydrated(page)
    await expect(page.locator('.wh-result').getByRole('heading', { level: 2 })).toHaveText(FIGURE.name)

    // a friend's result says where this reader stands
    await page.goto(`/whoami/r/aAAAA`)
    await hydrated(page)
    await expect(page.getByTestId('whoami-mine')).toContainText(FIGURE.name)

    await page.goto('/whoami')
    await hydrated(page)
    await page.getByRole('button', { name: 'دوباره از اول' }).click()
    await expect(page.locator('.wh-count')).toHaveText('پرسش ۱ از ۱۲')
  })

  test('a shared result: the figure, the reasons with their source, and a way to take the test', async ({ page, request }) => {
    await page.goto(`/whoami/r/${CODE}?n=${encodeURIComponent('نیما')}`)
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(`نیما به ${FIGURE.name} نزدیک‌تر است`)
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/card/whoami/${CODE}/wide\\?n=`))
    await expect(page.locator('.wh-shared-img')).toBeVisible()
    await expect(page.locator('.wh-reasons q').first()).toBeVisible()
    await expect(page.getByTestId('whoami-mine')).toHaveCount(0)
    await page.getByRole('link', { name: /آزمون بده/ }).click()
    await expect(page).toHaveURL(/\/whoami$/)

    for (const size of ['story', 'post', 'square', 'wide']) {
      const img = await request.get(`/card/whoami/${CODE}/${size}`)
      expect(img.status(), size).toBe(200)
      expect(img.headers()['content-type']).toBe('image/png')
    }
  })

  test('what is not a result is refused', async ({ page, request }) => {
    expect((await request.get('/card/whoami/nonsense/post')).status()).toBe(404)
    expect((await request.get(`/card/whoami/${CODE}/huge`)).status()).toBe(404)
    const res = await page.goto('/whoami/r/zzzzz')
    expect(res?.status()).toBe(404)
  })
})
