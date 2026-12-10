/* «دنبال‌شده‌ها» with an account (accounts server: mail on, RETENTION_NOTIFICATIONS=on, the sender off): what was
 * followed signed out joins the account on sign-in, the list follows the reader across sign-outs, and the
 * anniversary reminder switches on and off. */
import { test, expect, asNewVisitor, dismissConsent, loginWithPassword, registerAndVerify, signOutViaMenu, unique } from './accounts'
import { hydrated } from './fixtures'

const local = (page: import('@playwright/test').Page) => page.evaluate(() => JSON.parse(localStorage.getItem('iiraan-progress:follows') ?? '[]') as string[])
const mine = (page: import('@playwright/test').Page) => page.getByTestId('following-list').locator('section[aria-labelledby=fw-mine] .fw-entry')

test('followed signed out, kept in the account after sign-in, and back after signing out and in again', async ({ page }) => {
  await asNewVisitor(page)
  const email = unique('follow')
  const password = 'cypress-of-kashmar'
  await page.goto('/king/reza-shah')
  await dismissConsent(page)
  await hydrated(page)
  await page.getByTestId('follow-button').first().getByRole('button').click()
  expect(await local(page)).toEqual(['king:reza-shah'])

  await registerAndVerify(page, email, password, 'آرش')
  await page.goto('/dynasty/qajars')
  await hydrated(page)
  const button = page.getByTestId('follow-button').first()
  await button.getByRole('button').click()
  await expect(button.getByRole('status')).toContainText('در حسابتان')
  await expect.poll(() => local(page)).toEqual(['dynasty:qajars', 'king:reza-shah'])

  await signOutViaMenu(page)
  await expect.poll(() => local(page), { message: 'signing out clears this browser’s copy' }).toEqual([])
  await page.goto('/following')
  await hydrated(page)
  await expect(page.getByTestId('following-empty')).toBeVisible()

  await loginWithPassword(page, email, password)
  await page.waitForURL(/\/me$/)
  await expect.poll(() => local(page)).toEqual(['dynasty:qajars', 'king:reza-shah'])
  await page.goto('/following')
  await hydrated(page)
  await expect(mine(page)).toHaveCount(2)
})

test('the anniversary reminder: an invitation to sign in when signed out, on and off when signed in', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/event/mashruteh')
  await dismissConsent(page)
  await hydrated(page)
  await page.getByTestId('follow-button').first().getByRole('button').click()
  await page.goto('/following')
  await hydrated(page)
  const card = page.getByTestId('anniversary-reminder')
  await expect(card.getByRole('link', { name: 'ورود' })).toHaveAttribute('href', '/account/login?next=%2Ffollowing')

  await registerAndVerify(page, unique('remind'), 'cypress-of-kashmar', 'آرش')
  await page.goto('/following')
  await hydrated(page)
  const toggle = card.getByTestId('anniversary-reminder-toggle')
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await expect(card).toContainText('روشن است')
  await page.reload()
  await hydrated(page)
  await expect(toggle).toHaveAttribute('aria-pressed', 'true')
  await toggle.click()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
})
