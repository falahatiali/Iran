/* «جام جمعه» against the production build. The server's cup clock is a file here (CUP_CLOCK_FILE in
 * playwright.config.ts), so the spec can stand before a cup, open it, and close it. One project only: two projects
 * moving one clock would trip over each other. */
import fs from 'node:fs'
import { test, expect, hydrated, otherVisitor } from './fixtures'

const WEEK = '2026-12-18'
const OPEN = Date.parse('2026-12-18T17:30:00Z')
const clock = (ms: number) => fs.writeFileSync('.e2e/cup-clock', new Date(ms).toISOString())

test.describe.configure({ mode: 'serial' })
test.skip(({ isMobile }) => !!isMobile, 'one project moves the cup clock')

async function playAll(page: import('@playwright/test').Page, which: 'first' | 'last') {
  for (let i = 0; i < 10; i++) {
    await expect(page.locator('.cu-count')).toHaveText(new RegExp(`پرسش ${['۱', '۲', '۳', '۴', '۵', '۶', '۷', '۸', '۹', '۱۰'][i]} از ۱۰`))
    await page.locator('.cu-opt')[which]().click()
  }
}

test('a whole cup: the waiting room, the open doors, two players, the final board, practice', async ({ page, browser, request }) => {
  test.setTimeout(120_000)
  // the day before: a countdown and a calendar file
  clock(OPEN - 26 * 3600_000)
  await page.goto('/cup')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('جام جمعه')
  await expect(page.locator('.cu-root')).toContainText('جام بعدی: جمعه ۲۷ آذر ۱۴۰۵، ساعت ۲۱')
  await expect(page.locator('.cu-count-big')).toContainText('۱ روز و')
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'در تقویمم بگذار' }).click()
  expect((await download).suggestedFilename()).toBe('iiraan-cup.ics')
  expect((await page.goto(`/cup/${WEEK}`))?.status()).toBe(200)
  await hydrated(page)
  await expect(page.getByText('این جام هنوز برگزار نشده است.')).toBeVisible()

  // the doors open
  clock(OPEN + 5_000)
  await page.goto('/cup')
  await hydrated(page)
  await expect(page.locator('.cu-badge')).toHaveText('جام باز است')
  // the time left is the server's (under ten minutes), whatever this machine's clock says
  await expect(page.locator('.cu-count-big')).toHaveText(/^۰۰:۰۹:[۰-۹]{2}$/)
  await page.getByLabel(/نام تو در جدول/).fill('سارا')
  await page.getByRole('button', { name: 'بیا تو' }).click()
  await playAll(page, 'first')
  await expect(page.locator('.cu-big')).toHaveText(/^(۱۰|[۰-۹]) از ۱۰$/, { timeout: 20_000 })
  await expect(page.locator('.cu-sub')).toContainText('فعلاً نفر ۱ از ۱')
  await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
  await page.locator('.cu-review summary').click()
  await expect(page.locator('.cu-review li')).toHaveCount(10)
  await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)

  // a second player, in the same cup; a reload brings a finished player back to the result
  const ctx = await otherVisitor(browser)
  const friend = await ctx.newPage()
  await friend.goto('/cup')
  await hydrated(friend)
  await expect(friend.locator('.cu-live')).toContainText('۱ نفر تا حالا آمده‌اند')
  await friend.getByRole('button', { name: 'بیا تو' }).click()
  await playAll(friend, 'last')
  await expect(friend.locator('.cu-sub')).toContainText('از ۲')
  await expect(friend.locator('.cu-table li')).toHaveCount(2)
  await friend.reload()
  await hydrated(friend)
  await expect(friend.locator('.cu-big')).toBeVisible()
  await expect(friend.getByRole('button', { name: 'بیا تو' })).toHaveCount(0)

  // the doors close: the waiting room shows the podium, the week page the final board and the reader's medal
  clock(OPEN + 11 * 60_000)
  await page.goto('/cup')
  await hydrated(page)
  await expect(page.locator('.cu-root')).toContainText('جام بعدی: جمعه ۴ دی ۱۴۰۵')
  await expect(page.locator('.cu-table li')).toHaveCount(2)
  await page.getByRole('link', { name: 'نتیجه و کارت من' }).click()
  await expect(page).toHaveURL(new RegExp(`/cup/${WEEK}\\?p=[a-z2-9]{10}$`))
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('جمعه ۲۷ آذر ۱۴۰۵')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.getByRole('heading', { name: 'جدول نهایی' })).toBeVisible()
  await expect(page.locator('.cu-sub')).toContainText(/مدال (طلا|نقره)/)
  await expect(page.locator('.cu-table li.is-mine')).toContainText('سارا')
  const pub = new URL(page.url()).searchParams.get('p')!
  for (const size of ['story', 'wide']) {
    const img = await request.get(`/card/cup/${WEEK}/${pub}/${size}`)
    expect(img.status(), size).toBe(200)
    expect(img.headers()['content-type']).toBe('image/png')
  }

  // someone who was not there practises with the same questions
  const late = await (await otherVisitor(browser)).newPage()
  await late.goto(`/cup/${WEEK}?p=${pub}`)
  await hydrated(late)
  await expect(late.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/card/cup/${WEEK}/${pub}/wide`))
  await expect(late.locator('.cu-table li.is-shown')).toContainText('سارا')
  await late.getByRole('button', { name: 'تمرین' }).click()
  await playAll(late, 'first')
  await expect(late.locator('.cu-result')).toContainText('تمرین (در جدول نمی‌آید)')
  await late.goto(`/cup/${WEEK}`)
  await hydrated(late)
  await expect(late.locator('.cu-table li')).toHaveCount(2)
  await ctx.close()
  await late.context().close()
})

test('what is not a cup or a card is refused', async ({ page, request }) => {
  for (const bad of ['/cup/2026-12-17', '/cup/2026-12-11', '/cup/nope']) expect((await page.goto(bad))?.status(), bad).toBe(404)
  for (const bad of [`/card/cup/${WEEK}/zzzzzzzzzz/post`, `/card/cup/${WEEK}/short/post`, '/card/cup/2026-12-17/zzzzzzzzzz/post']) expect((await request.get(bad)).status(), bad).toBe(404)
})
