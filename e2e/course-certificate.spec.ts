/* «هفت روز با ایران»: with all seven days marked a guest sees the certificate behind the wall, and a member gets
 * it with their name; the badge appears on the profile. */
import { asNewVisitor, expect, openAccountMenu, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('seven days marked: the wall for a guest, a named certificate and the badge for a member', async ({ page }) => {
  await page.goto('/course')
  await hydrated(page)
  await expect(page.getByTestId('certificate-section')).toHaveCount(0)
  const buttons = page.getByRole('button', { name: 'خواندم', exact: true })
  for (let i = 0; i < 7; i++) await buttons.first().click()
  await expect(page.getByTestId('certificate-section').getByTestId('member-wall')).toContainText('گواهی «هفت روز با ایران»')
  await expect(page.getByTestId('certificate-print')).toHaveCount(0)

  await registerAndVerify(page, unique('course'), 'pasargadae-cypress-58', 'نگار دانش‌آموخته')
  await page.goto('/course')
  await hydrated(page)
  await expect(page.getByTestId('certificate-name')).toHaveText('نگار دانش‌آموخته')
  await expect(page.getByTestId('certificate-date')).not.toBeEmpty()
  await expect(page.getByTestId('certificate-print')).toBeVisible()

  await openAccountMenu(page)
  const profile = await page.locator('header [data-testid=account-menu] a[href^="/u/"]').first().getAttribute('href')
  await page.goto(profile!)
  await hydrated(page)
  await expect(page.getByText('دانش‌آموخته').first()).toBeVisible()
})
