/* «کارت عضویت»: a new member sees their number and the founder's seal on the panel and on their public profile. */
import { asNewVisitor, expect, openAccountMenu, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('a new member has a numbered card with the founder seal, on the panel and the profile', async ({ page }) => {
  await registerAndVerify(page, unique('member'), 'pasargadae-cypress-58', 'آرش کارت‌دار')
  await page.goto('/me')
  await hydrated(page)
  const card = page.getByTestId('member-card')
  await expect(card).toBeVisible()
  await expect(card).toContainText('آرش کارت‌دار')
  await expect(card.getByTestId('member-no')).toHaveText(/^[۰-۹]+$/)
  await expect(card.getByTestId('founder-seal')).toContainText('بنیان‌گذار')
  const no = await card.getByTestId('member-no').textContent()

  await openAccountMenu(page)
  const username = await page.locator('header [data-testid=account-menu] a[href^="/u/"]').getAttribute('href')
  expect(username).toBeTruthy()
  await page.goto(username!)
  await hydrated(page)
  await expect(page.getByTestId('member-card').getByTestId('member-no')).toHaveText(no!)
  await expect(page.locator('.ih-p-badge', { hasText: 'بنیان‌گذار' })).toBeVisible()
})
