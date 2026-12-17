/* «مشاعرهٔ زنده»: instant solo play vs bot with suggestions, online invite link with two browsers, and PNG share card. */
import { asNewVisitor, dismissConsent, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated, otherVisitor } from './fixtures'

const password = 'hafez-shahnameh-30-verses'

test('moshaereh landing lets a guest start solo vs bot and exchange verses using suggestions', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games/moshaereh')
  await dismissConsent(page)
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('مشاعرهٔ زنده')

  await page.getByRole('button', { name: 'شروع مشاعره با ربات' }).click()
  await expect(page.getByTestId('required-letter')).toBeVisible({ timeout: 10_000 })
  await expect(page.locator('.ms-verse-card')).toHaveCount(1)

  // Ask for 3 suggestions from the authentic corpus and pick the first one
  await page.getByRole('button', { name: '۳ پیشنهاد از گنجینه' }).click()
  const sug = page.locator('.ms-sug-btn').first()
  await expect(sug).toBeVisible({ timeout: 10_000 })
  await sug.click()

  // Player verse + bot reply = 3 verse cards total (opening + player + bot)
  await expect(page.locator('.ms-verse-card')).toHaveCount(3, { timeout: 10_000 })
})

test('moshaereh online invite link syncs two players and renders the PNG share card', async ({ page, browser }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('mosh-a'), password, 'سعدی')
  await page.goto('/games/moshaereh')
  await hydrated(page)
  await page.getByRole('button', { name: 'ساخت میز و لینک دعوت' }).click()
  await expect(page).toHaveURL(/\/games\/moshaereh\/[a-z0-9]{6,12}$/)
  const link = (await page.locator('.ms-invite-url').textContent())?.trim() ?? ''
  const code = link.split('/').pop() ?? ''
  expect(code.length).toBeGreaterThanOrEqual(6)

  const friend = await otherVisitor(browser)
  const pb = await friend.newPage()
  await asNewVisitor(pb)
  await registerAndVerify(pb, unique('mosh-b'), password, 'حافظ')
  await pb.goto(link)
  await hydrated(pb)
  await expect(page.locator('.ms-invite')).toHaveCount(0, { timeout: 15_000 })

  // Creator plays a suggested verse; friend sees it live
  await page.getByRole('button', { name: '۳ پیشنهاد از گنجینه' }).click()
  await expect(page.locator('.ms-sug-btn').first()).toBeVisible({ timeout: 10_000 })
  await page.locator('.ms-sug-btn').first().click()
  await expect(pb.locator('.ms-verse-card')).toHaveCount(2, { timeout: 10_000 })

  // Resign to reveal share card and verify the PNG endpoint responds 200 image/png
  await pb.getByRole('button', { name: 'واگذاری' }).click()
  await expect(page.locator('.ms-share-card')).toBeVisible({ timeout: 10_000 })
  const cardRes = await page.request.get(`/card/moshaereh/${code}/post`)
  expect(cardRes.status()).toBe(200)
  expect(cardRes.headers()['content-type']).toContain('image/png')

  await friend.close()
})

test('games hub links to moshaereh', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games')
  await dismissConsent(page)
  await expect(page.getByRole('link', { name: /مشاعرهٔ زنده/ }).first()).toHaveAttribute('href', '/games/moshaereh')
})
