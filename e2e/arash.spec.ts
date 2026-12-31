/* «آرش کمانگیر»: the page tells a guest to sign in; a player opens the first stage, shoots, and a lost run is judged
 * by the server and shown; nothing is counted for a run that was left. */
import { asNewVisitor, dismissConsent, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

const password = 'arash-bow-of-damavand-77'
const shots = process.env.E2E_SHOTS

test('a guest sees the road of twelve stages and is asked to sign in', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games/arash')
  await dismissConsent(page)
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('آرش کمانگیر')
  await expect(page.getByText('روایتِ بازی:')).toBeVisible()
  await expect(page.locator('.ar-node')).toHaveCount(12)
  await expect(page.locator('.ar-node.is-soon')).toHaveCount(7)
  await expect(page.locator('.ar-gate input[type=email]')).toBeVisible()
  await expect(page.locator('.ar-node button:enabled')).toHaveCount(0)
})

test('a player starts the first stage, shoots, falls in the field, and the server judges the run', async ({ page }) => {
  test.setTimeout(150_000)
  await asNewVisitor(page)
  await registerAndVerify(page, unique('arash'), password, 'کماندار آزمون')
  await page.goto('/games/arash')
  await hydrated(page)
  await expect(page.locator('.ar-me')).toContainText('نوکمان')
  await expect(page.locator('.ar-node button:enabled')).toHaveCount(1)
  if (shots) await page.screenshot({ path: `${shots}/arash-page.png`, fullPage: true })
  await page.locator('.ar-node button:enabled').click()
  await expect(page.getByRole('dialog')).toContainText('دیوارِ آمل')
  await page.getByRole('button', { name: 'آغاز' }).click()
  const canvas = page.locator('.ar-canvas')
  await expect(canvas).toBeVisible()
  await expect(page.locator('.ar-wait')).toHaveCount(0)

  // pull the string back and let go, a few times
  const box = (await canvas.boundingBox())!
  for (let i = 0; i < 3; i++) {
    await page.mouse.move(box.x + box.width * 0.5, box.y + box.height * 0.5)
    await page.mouse.down()
    await page.mouse.move(box.x + box.width * 0.36, box.y + box.height * 0.56, { steps: 4 })
    await page.waitForTimeout(700)
    await page.mouse.up()
    await page.waitForTimeout(500)
  }
  if (shots) await page.screenshot({ path: `${shots}/arash-play.png` })

  // the pause stops the run and says how to play
  await page.keyboard.press('Escape')
  await expect(page.getByRole('heading', { name: 'ایست' })).toBeVisible()
  await page.getByRole('button', { name: 'ادامه' }).click()

  // walk off the wall into the field and stand there until the soldiers win
  await page.keyboard.down('KeyD')
  await page.waitForTimeout(2500)
  await page.keyboard.up('KeyD')
  await expect(page.getByRole('heading', { name: 'این بار نشد' })).toBeVisible({ timeout: 120_000 })
  if (shots) await page.screenshot({ path: `${shots}/arash-result.png` })
  await page.getByRole('button', { name: 'نقشه' }).click()
  await expect(page.locator('.ar-me')).toContainText('۰ از ۱۵')
  // lost: the second stage stays closed
  await expect(page.locator('.ar-node button:enabled')).toHaveCount(1)
})
