/* «مُهرت را نگه دار»: a guest who has just earned a stamp is offered to keep it on an account, once, after the
 * stamp's own notice. Closing it is remembered; the offer leads to sign-up and back to the same page. */
import type { Page } from '@playwright/test'
import { test, expect, hydrated } from './fixtures'

async function read(page: Page, path: string) {
  await page.clock.install()
  await page.goto(path)
  await hydrated(page)
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await page.clock.runFor(21_000)
}

test('a guest who earns a stamp is offered an account; closing the offer is remembered', async ({ page }) => {
  await read(page, '/dynasty/medes')
  const prompt = page.getByTestId('join-prompt')
  await expect(page.getByTestId('passport-toasts').locator('.pp-toast').first()).toBeVisible()
  await expect(prompt).toHaveCount(0)
  await page.clock.runFor(5_000)
  await expect(prompt).toBeVisible()
  await expect(page.getByTestId('join-head')).toContainText('ماد')
  await expect(page.getByTestId('join-email')).toHaveAttribute('href', '/account/register?next=%2Fdynasty%2Fmedes')
  // Google is not configured on this server: its button is not drawn
  await expect(page.getByTestId('join-google')).toHaveCount(0)
  await prompt.getByRole('button', { name: 'بستن' }).click()
  await expect(prompt).toHaveCount(0)
  const memory = await page.evaluate(() => JSON.parse(localStorage.getItem('ih.join.v1') ?? 'null'))
  expect(memory.closedAt).toBeGreaterThan(0)

  // the next stamp, the same day: no second offer
  await read(page, '/dynasty/elam')
  await page.clock.runFor(6_000)
  await expect.poll(() => page.evaluate(() => Object.keys(JSON.parse(localStorage.getItem('iiraan-progress:passport') ?? '{}').stamps ?? {}).length)).toBe(2)
  await expect(prompt).toHaveCount(0)
})

test('the offer takes the guest to sign-up, which knows the page to come back to', async ({ page }) => {
  await read(page, '/dynasty/medes')
  await page.clock.runFor(5_000)
  await page.getByTestId('join-email').click()
  await expect(page).toHaveURL(/\/account\/register\?next=%2Fdynasty%2Fmedes$/)
  const pending = await page.evaluate(() => JSON.parse(localStorage.getItem('ih.join.pending') ?? 'null'))
  expect(pending).toMatchObject({ why: 'stamp', how: 'email' })
})
