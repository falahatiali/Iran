/* «دعوت دوستان»: a member's panel holds their link; a friend who opens it and makes an account is counted for the
 * member; the member who opens their own kind of page is not asked to sign up. */
import { asNewVisitor, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated, otherVisitor } from './fixtures'

const password = 'pasargadae-cypress-58'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('a friend who comes by a member\'s link and signs up is counted for that member', async ({ page, browser }) => {
  const hostEmail = unique('host')
  await registerAndVerify(page, hostEmail, password, 'میزبان آزمایش')
  await page.goto('/me')
  await hydrated(page)
  const card = page.getByTestId('invite-card')
  await expect(card.getByTestId('invite-count')).toContainText('هنوز کسی با دعوت تو نیامده')
  const link = (await card.getByTestId('invite-link').textContent())!.trim()
  expect(link).toMatch(/\/invite\/\d+$/)
  const path = new URL(link).pathname

  // the friend, in another browser: the invitation, a look around, then an account
  const other = await otherVisitor(browser)
  const friend = await other.newPage()
  await asNewVisitor(friend)
  const html = await (await friend.request.get(path)).text()
  expect(html).toContain('noindex')
  await friend.goto(path)
  await hydrated(friend)
  await expect(friend.getByTestId('invite-page')).toContainText('تو را به «تاریخ ایران» دعوت کرده است')
  await expect(friend.getByTestId('invite-register')).toHaveAttribute('href', '/account/register?next=%2F')
  await friend.getByTestId('invite-look').click()
  await expect(friend).toHaveURL(/\/$/)
  await registerAndVerify(friend, unique('guest'), password, 'مهمان آزمایش')
  await friend.goto('/')
  await hydrated(friend)
  await expect.poll(() => friend.evaluate(() => localStorage.getItem('ih.invite')), { timeout: 15_000 }).toBeNull()
  // the friend, now a member, is not asked to sign up on an invitation
  await friend.goto(path)
  await hydrated(friend)
  await expect(friend.getByTestId('invite-member')).toBeVisible()
  await other.close()

  await page.goto('/me')
  await hydrated(page)
  await expect(page.getByTestId('invite-count')).toContainText('۱ دوست با دعوت تو آمده')
})

test('a link with no member behind it is a 404', async ({ request }) => {
  expect((await request.get('/invite/99999999')).status()).toBe(404)
  expect((await request.get('/invite/abc')).status()).toBe(404)
})
