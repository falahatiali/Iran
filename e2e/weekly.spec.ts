/* «پروندهٔ هفته»: a piece in its first week shows a guest the lead and the wall, never its words; a member reads
 * it; an older piece is open to everyone, words in the server's page. (Test pieces: server/weekly/pieces.ts.) */
import { asNewVisitor, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

const WORDS = 'هرودوت می‌گوید کوروش در جنگ با ماساگت‌ها'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('a guest meets the wall on this week\'s piece and reads an older one; a member reads both', async ({ page, request }) => {
  await page.goto('/weekly')
  await hydrated(page)
  await expect(page.getByTestId('weekly-card')).toHaveCount(2)
  await expect(page.getByTestId('weekly-card').first()).toContainText('این هفته، ویژهٔ اعضا')

  // this week's piece: the words are not in the page a guest is sent
  const html = await (await request.get('/weekly/e2e-early')).text()
  expect(html).toContain('کوروش چگونه مرد')
  expect(html).not.toContain(WORDS)
  expect(html).toContain('noindex')
  await page.getByTestId('weekly-card').first().click()
  await hydrated(page)
  await expect(page.getByTestId('member-wall')).toBeVisible()
  await expect(page.getByTestId('weekly-days')).toContainText('برای همه باز می‌شود')
  await expect(page.getByTestId('weekly-body')).toHaveCount(0)
  await expect(page.getByTestId('wall-register')).toHaveAttribute('href', '/account/register?next=%2Fweekly%2Fe2e-early')

  // an older piece: open, and its words are in the server's page for search engines
  const open = await (await request.get('/weekly/e2e-public')).text()
  expect(open).toContain(WORDS)
  expect(open).not.toContain('noindex')
  await page.goto('/weekly/e2e-public')
  await hydrated(page)
  await expect(page.getByTestId('weekly-body')).toContainText(WORDS)
  await expect(page.getByTestId('member-wall')).toHaveCount(0)

  // a member reads this week's piece
  await registerAndVerify(page, unique('weekly'), 'pasargadae-cypress-58', 'پرونده‌خوان')
  await page.goto('/weekly/e2e-early')
  await hydrated(page)
  await expect(page.getByTestId('weekly-body')).toContainText(WORDS)
  await expect(page.getByTestId('member-wall')).toHaveCount(0)
})

test('a piece that does not exist is a 404', async ({ request }) => {
  expect((await request.get('/weekly/no-such-piece')).status()).toBe(404)
})

test('the poll: a guest sees the count and is asked for an account; a member votes and changes the vote', async ({ page }) => {
  await page.goto('/weekly')
  await hydrated(page)
  const poll = page.getByTestId('weekly-poll')
  await expect(poll).toContainText('پروندهٔ بعدی دربارهٔ چه باشد؟')
  await expect(poll.getByTestId('poll-valerian')).toBeDisabled()
  await expect(poll.getByTestId('poll-register')).toHaveAttribute('href', '/account/register?next=%2Fweekly')

  await registerAndVerify(page, unique('voter'), 'pasargadae-cypress-58', 'رأی‌دهنده')
  await page.goto('/weekly')
  await hydrated(page)
  const before = await poll.getByTestId('poll-count-valerian').textContent()
  await poll.getByTestId('poll-valerian').click()
  await expect(poll.getByTestId('poll-note')).toContainText('رأی تو ثبت شد')
  await expect(poll.getByTestId('poll-valerian')).toHaveAttribute('aria-pressed', 'true')
  await expect(poll.getByTestId('poll-count-valerian')).not.toHaveText(before!)
  // changing the vote moves it; it is still there after a reload
  await poll.getByTestId('poll-amir-kabir').click()
  await expect(poll.getByTestId('poll-amir-kabir')).toHaveAttribute('aria-pressed', 'true')
  await expect(poll.getByTestId('poll-count-valerian')).toHaveText(before!)
  await page.reload()
  await hydrated(page)
  await expect(poll.getByTestId('poll-amir-kabir')).toHaveAttribute('aria-pressed', 'true')
})
