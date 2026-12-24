/* «گنج‌نامه»: the landing page is open to all, the road asks for an account, a wrong answer locks the stage,
 * and the admin's view of the game shows nothing to other readers. */
import { asNewVisitor, dismissConsent, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

const password = 'alvand-lantern-73-stone'

test('the landing page invites, and the road asks a guest to sign in', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/ganjnameh')
  await hydrated(page)
  await dismissConsent(page)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('گنج‌نامه')
  await page.getByRole('link', { name: 'کوله را بردار' }).first().click()
  await expect(page).toHaveURL(/\/ganjnameh\/rah$/)
  await expect(page.locator('.gj-board')).toHaveCount(0)
  await expect(page.locator('.gj input[type=email]')).toBeVisible()
})

test('the home page shows the game in plain sight and leaves the caravan scene alone', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/')
  await hydrated(page)
  await dismissConsent(page)
  const card = page.getByTestId('ganj-teaser')
  await expect(card).toBeVisible()
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('گنج‌نامه')
  // the whole banner is the link, and it sits right under the calendar block
  await expect(card).toHaveAttribute('href', '/ganjnameh')
  await card.click()
  await expect(page).toHaveURL(/\/ganjnameh$/)
  await expect(page.getByText('هر هفت خان باز است')).toBeVisible()
})

test('a traveller takes the pack, sees the first puzzle, and a wrong answer locks it for a minute', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('traveller'), password, 'مسافر آزمون')
  await page.goto('/ganjnameh/rah')
  await hydrated(page)
  // three roads to pick from, the middle one picked; the first stop of the first khan says how easy it is
  await expect(page.locator('.gj-modes input')).toHaveCount(3)
  await expect(page.locator('.gj-modes input:checked')).toHaveValue('1')
  await page.getByRole('button', { name: 'کوله را بردار' }).click()
  await expect(page.locator('.gj-board')).toBeVisible()
  await expect(page.locator('.gj-level')).toContainText('خیلی ساده')
  await expect(page.locator('.gj-how')).toContainText('نمونه')
  await expect(page.locator('.gj-score')).toContainText('نوسفر')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('نامهٔ پدربزرگ')
  // what the clipboard gets is not the letter on the page but its twin
  const letter = (await page.locator('.gj-letter').textContent())!
  const taken = await page.evaluate(() => {
    const e = new ClipboardEvent('copy', { bubbles: true, cancelable: true, clipboardData: new DataTransfer() })
    document.querySelector('.gj-letter')!.dispatchEvent(e)
    return { text: e.clipboardData!.getData('text/plain'), stopped: e.defaultPrevented }
  })
  expect(taken.stopped).toBe(true)
  expect(taken.text.length).toBeGreaterThan(80)
  expect(taken.text).not.toContain(letter)
  // nothing the page received holds the answer: the letter is still in cipher
  await page.locator('#gj-cipher').fill('این پاسخ درست نیست')
  await page.getByRole('button', { name: 'پاسخ را بفرست' }).click()
  await expect(page.locator('.gj-locked')).toBeVisible()
  await expect(page.locator('#gj-cipher')).toBeDisabled()
  // the lock is the server's: it is still there after a reload
  await page.reload()
  await hydrated(page)
  await expect(page.locator('.gj-locked')).toBeVisible()
})

test('the admin tab of the game shows nothing to a reader who is not the admin', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('curious'), password, 'کنجکاو')
  await page.goto('/admin/ganjnameh')
  await hydrated(page)
  await expect(page.getByText('مسافران')).toHaveCount(0)
  await expect(page.getByTestId('admin-ganj')).toHaveCount(0)
})
