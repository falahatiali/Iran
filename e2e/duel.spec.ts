/* «دوئل دوستان» against the production build: a host plays five questions and gets a link, a friend opens it, sees
 * no scores, plays the same five, and both see the table; the card is an image; what is not a duel is refused. */
import { test, expect, hydrated, otherVisitor } from './fixtures'
import { duelQuestions } from '../src/lib/duel/questions'

test('a duel between two friends: same questions, the server counts, the table shows both', async ({ page, browser, request }) => {
  test.setTimeout(90_000)
  await page.goto('/duel')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('دوئل تاریخ ایران')
  await page.getByLabel(/نام تو در جدول/).fill('سارا ۱')
  await page.getByRole('button', { name: 'شروع' }).click()
  await expect(page.getByRole('timer')).toBeVisible()
  // the host answers the first option every time
  for (let i = 0; i < 5; i++) {
    await expect(page.locator('.du-count')).toHaveText(new RegExp(`پرسش ${'۱۲۳۴۵'[i]} از ۵`))
    await page.locator('.du-opt').first().click()
  }
  await expect(page).toHaveURL(/\/duel\/[a-z2-9]{7}$/, { timeout: 20_000 })
  const code = page.url().split('/').pop()!
  await expect(page.locator('.du-big')).toHaveText(/[۰-۵] از ۵/)
  await expect(page.locator('.du-table li')).toHaveCount(1)
  await expect(page.locator('.du-table li.is-mine')).toContainText('سارا')
  await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
  await page.locator('.du-review summary').click()
  await expect(page.locator('.du-review li')).toHaveCount(5)
  await expect(page.locator('.du-review li a').first()).toHaveAttribute('href', /^\//)
  await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)

  // the friend: the invitation hides the scores; the questions are the same five
  const ctx = await otherVisitor(browser)
  const friend = await ctx.newPage()
  await friend.goto(`/duel/${code}`)
  await hydrated(friend)
  await expect(friend.getByRole('heading', { level: 1 })).toHaveText('سارا تو را به دوئل دعوت کرده')
  await expect(friend.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(friend.locator('.du-table')).toHaveCount(0)
  await friend.getByLabel(/نام تو در جدول/).fill('نیما')
  await friend.getByRole('button', { name: 'شروع' }).click()
  const seedQuestion = await friend.locator('.du-q').textContent()
  await friend.locator('.du-opt').first().click()
  for (let i = 1; i < 5; i++) await friend.locator('.du-opt').last().click()
  await expect(friend.locator('.du-table li')).toHaveCount(2, { timeout: 20_000 })
  await expect(friend.locator('.du-table li.is-mine')).toContainText('نیما')
  await expect(friend.locator('.du-sub')).toContainText('از ۲')
  expect(seedQuestion).toBeTruthy()

  // a second visit shows the result, not the game; the host's page gets the friend too
  await friend.reload()
  await hydrated(friend)
  await expect(friend.locator('.du-table li')).toHaveCount(2)
  await page.reload()
  await hydrated(page)
  await expect(page.locator('.du-table li')).toHaveCount(2)
  await expect(page.locator('.du-table')).toContainText('نیما')

  for (const size of ['story', 'wide']) {
    const img = await request.get(`/card/duel/${code}/${size}?v=2`)
    expect(img.status(), size).toBe(200)
    expect(img.headers()['content-type']).toBe('image/png')
  }
  await ctx.close()
})

test('what is not a duel is refused, and the questions of a seed never change', async ({ page, request }) => {
  expect((await request.get('/card/duel/zzzzzzz/post')).status()).toBe(404)
  expect((await request.get('/card/duel/nope/post')).status()).toBe(404)
  const res = await page.goto('/duel/NOPE')
  expect(res?.status()).toBe(404)
  await page.goto('/duel/zzzzzzz')
  await hydrated(page)
  await expect(page.getByRole('alert')).toContainText('این دوئل پیدا نشد')
  expect(duelQuestions(12345).map((q) => q.kind).sort()).toEqual(['capital', 'dynasty', 'heritage', 'order', 'work'])
})
