/* «دوز دوازده‌سنگه»: instant solo play vs bot (with undo), online invite link with two browsers, and games hub listing. */
import { asNewVisitor, dismissConsent, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated, otherVisitor } from './fixtures'

const password = 'persepolis-dooz-12-stones'

test('dooz landing lets a guest play solo vs bot immediately and undo a move', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games/dooz')
  await dismissConsent(page)
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('دوز دوازده‌سنگه')
  await expect(page.locator('.mr-svg')).toBeVisible()

  // Place stone on point 0; bot replies automatically
  await page.locator('[data-point="0"] .mr-hit').click()
  await expect(page.locator('.mr-stone')).toHaveCount(2, { timeout: 5_000 })

  // Undo returns to 0 stones
  await page.getByRole('button', { name: 'برگشت حرکت' }).click()
  await expect(page.locator('.mr-stone')).toHaveCount(0)
})

test('dooz online invite link seats a friend and syncs moves live between two browsers', async ({ page, browser }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('dooz-a'), password, 'کیان')
  await page.goto('/games/dooz')
  await hydrated(page)
  await page.getByRole('button', { name: 'ساخت میز و لینک دعوت' }).click()
  await expect(page).toHaveURL(/\/games\/dooz\/[a-z0-9]{6,12}$/)
  await expect(page.getByText('لینک دعوت برای دوستت')).toBeVisible()
  const link = (await page.locator('.mr-invite-url').textContent())?.trim() ?? ''
  expect(link).toContain('/games/dooz/')

  const friend = await otherVisitor(browser)
  const pb = await friend.newPage()
  await asNewVisitor(pb)
  await registerAndVerify(pb, unique('dooz-b'), password, 'مینا')
  await pb.goto(link)
  await hydrated(pb)
  await expect(pb.locator('.mr-svg')).toBeVisible()
  await expect(page.getByText('لینک دعوت برای دوستت')).toHaveCount(0, { timeout: 15_000 })

  // Creator places on point 8; friend sees the stone and plays point 10
  await page.locator('[data-point="8"] .mr-hit').click()
  await expect(pb.locator('.mr-stone')).toHaveCount(1, { timeout: 10_000 })
  await pb.locator('[data-point="10"] .mr-hit').click()
  await expect(page.locator('.mr-stone')).toHaveCount(2, { timeout: 10_000 })

  await friend.close()
})

test('games hub links to dooz', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games')
  await dismissConsent(page)
  await expect(page.getByRole('link', { name: /دوز دوازده‌سنگه/ }).first()).toHaveAttribute('href', '/games/dooz')
})
