/* Email reminders, end to end on the accounts server (MAIL_TRANSPORT=console, RETENTION_NOTIFICATIONS=on): an
 * anonymous reader asks, gets a confirm link (nothing stored before it), confirms, and unsubscribes in one click.
 * No account, no sign-in at any step. */
import { test, expect, asNewVisitor, dismissConsent, mails, origin, unique } from './accounts'
import { hydrated } from './fixtures'

const linkIn = (to: string, kind: 'confirm' | 'stop') => {
  const re = new RegExp(`${origin().replace(/[.:/]/g, '\\$&')}/remind/${kind}\\?t=[A-Za-z0-9_.-]+`)
  return mails().filter((m) => m.to === to).map((m) => re.exec(m.text)?.[0]).filter(Boolean).at(-1) ?? null
}

test.describe('email reminders, anonymous', () => {
  test('double opt-in for the daily digest, then a one-click unsubscribe', async ({ page, context }) => {
    await asNewVisitor(page)
    const email = unique('daily')
    await page.goto('/today')
    await dismissConsent(page)
    await hydrated(page)
    const card = page.getByTestId('reminder-daily')
    await card.locator('input[type=email]').fill(email)
    await card.getByRole('button', { name: 'با ایمیل' }).click()
    await expect(card.getByRole('status')).toContainText('نامهٔ تأیید را')

    let confirm: string | null = null
    await expect.poll(() => (confirm = linkIn(email, 'confirm')), { timeout: 10_000 }).not.toBeNull()
    await page.goto(confirm!)
    await hydrated(page)
    const done = page.getByTestId('reminder-link')
    await expect(done.getByRole('heading')).toContainText('روشن شد')
    await done.getByRole('link', { name: 'لغو' }).click()
    await hydrated(page)
    await expect(page.getByTestId('reminder-link').getByRole('heading')).toContainText('لغو شد')
    await expect(page.getByTestId('reminder-link')).toContainText('نشانی‌ات پاک شد')
    expect((await context.cookies()).map((c) => c.name).filter((n) => /session/.test(n))).toEqual([])
  })

  test('the birthday reminder names the day in its confirm mail; a bad address is refused', async ({ page }) => {
    await asNewVisitor(page)
    await page.goto('/birthday/05-17')
    await dismissConsent(page)
    await hydrated(page)
    const card = page.getByTestId('reminder-birthday')
    await card.locator('input[type=email]').fill('not-an-email')
    await card.getByRole('button', { name: 'با ایمیل' }).click()
    await expect(card.getByRole('alert')).toContainText('درست به نظر نمی‌رسد')
    const email = unique('bday')
    await card.locator('input[type=email]').fill(email)
    await card.getByRole('button', { name: 'با ایمیل' }).click()
    await expect(card.getByRole('status')).toBeVisible()
    await expect.poll(() => mails().find((m) => m.to === email)?.text ?? '', { timeout: 10_000 }).toContain('۱۷ امرداد')
  })
})
