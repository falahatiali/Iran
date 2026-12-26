/* «ویژهٔ اعضا»: a guest meets the wall at a closed door and nothing at an open one; a member walks through; the admin
 * opens and closes doors in the panel; a member's fal goes into «دفتر فال», a guest has one fal a day. */
import { adminEmail, adminPassword, asNewVisitor, expect, registerAndVerify, signInOrRegister, test, unique } from './accounts'
import { hydrated } from './fixtures'

test.describe.configure({ mode: 'serial' })
test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('a guest sees «دفتر فال» behind the wall and has one fal a day; the wall leads to sign-up and back', async ({ page }) => {
  await page.goto('/library/hafez')
  await hydrated(page)
  const diary = page.getByTestId('fal-diary')
  await expect(diary.getByTestId('member-wall')).toBeVisible()
  await expect(diary.getByTestId('member-wall')).toContainText('دفتر فال حافظ')
  await expect(diary.getByTestId('wall-register')).toHaveAttribute('href', '/account/register?next=%2Flibrary%2Fhafez')
  await expect(diary.getByTestId('wall-login')).toHaveAttribute('href', '/account/login?next=%2Flibrary%2Fhafez')

  // the first fal of the day is free
  await page.getByRole('link', { name: 'فال حافظ' }).first().click()
  await page.getByRole('button', { name: 'نیت کردم؛ فال بگیر' }).click()
  await expect(page).toHaveURL(/\/library\/hafez\/ghazal\/\d+\?fal=1/, { timeout: 15_000 })
  // the second one asks for an account
  await page.goto('/library/hafez')
  await hydrated(page)
  await page.getByRole('link', { name: 'فال حافظ' }).first().click()
  const dialog = page.getByRole('dialog', { name: 'فال حافظ' })
  await expect(dialog.getByTestId('member-wall')).toBeVisible()
  await expect(dialog.getByRole('button', { name: 'نیت کردم؛ فال بگیر' })).toHaveCount(0)
})

test('a member draws as often as they like and finds each fal in the diary', async ({ page }) => {
  await registerAndVerify(page, unique('fal'), 'pasargadae-cypress-58', 'نیلوفر فال‌گیر')
  for (let i = 0; i < 2; i++) {
    await page.goto('/library/hafez')
    await hydrated(page)
    await page.getByRole('link', { name: 'فال حافظ' }).first().click()
    await page.getByRole('button', { name: 'نیت کردم؛ فال بگیر' }).click()
    await expect(page).toHaveURL(/\/library\/hafez\/ghazal\/\d+\?fal=1/, { timeout: 15_000 })
  }
  await page.goto('/library/hafez')
  await hydrated(page)
  const diary = page.getByTestId('fal-diary')
  await expect(diary.getByTestId('member-wall')).toHaveCount(0)
  await expect(diary.locator('.fd-list li')).toHaveCount(2)
  await expect(diary.locator('.fd-list a').first()).toHaveAttribute('href', /\/library\/hafez\/ghazal\/\d+/)
})

test('the admin closes «دفتر من» to guests and opens it again', async ({ page, browser }) => {
  const guest = async (walled: boolean) => {
    const ctx = await browser.newContext({ baseURL: new URL(page.url()).origin })
    const p = await ctx.newPage()
    await p.goto('/notebook')
    await hydrated(p)
    await expect(p.getByRole('heading', { level: 1 })).toBeVisible()
    await expect(p.getByTestId('member-wall')).toHaveCount(walled ? 1 : 0)
    await ctx.close()
  }
  await page.goto('/account/login')
  await guest(false)

  await signInOrRegister(page, adminEmail, adminPassword, 'مدیر آزمایش')
  await page.goto('/admin/gates')
  await hydrated(page)
  const row = page.getByTestId('gate-notebook')
  await expect(row.getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  await row.getByRole('switch').click()
  await expect(row.getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  await expect(page.getByTestId('gate-fal-diary').getByRole('switch')).toHaveAttribute('aria-checked', 'true')
  // the admin, a member, is never stopped
  await page.goto('/notebook')
  await hydrated(page)
  await expect(page.getByTestId('member-wall')).toHaveCount(0)
  await guest(true)

  await page.goto('/admin/gates')
  await hydrated(page)
  await page.getByTestId('gate-notebook').getByRole('switch').click()
  await expect(page.getByTestId('gate-notebook').getByRole('switch')).toHaveAttribute('aria-checked', 'false')
  await guest(false)
})

test('a reader who is not on the panel\'s team cannot reach the switches', async ({ page }) => {
  await registerAndVerify(page, unique('nogate'), 'pasargadae-cypress-58', 'رهگذر')
  await page.goto('/admin/gates')
  await hydrated(page)
  await expect(page.getByRole('switch')).toHaveCount(0)
})
