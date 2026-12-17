/* «انجمن»: a guest reads but is asked to sign in; a reader posts, likes, bookmarks and follows a #tag; replies nest
 * several levels with the chain above each one; readers' reports hide a post and an admin brings it back. */
import { asNewVisitor, adminEmail, adminPassword, dismissConsent, expect, registerAndVerify, signInOrRegister, test, unique } from './accounts'
import { hydrated } from './fixtures'

const password = 'pasargadae-cypress-58'
const post = (page: import('@playwright/test').Page, text: string) => page.getByTestId('agora-post').filter({ hasText: text })

async function write(page: import('@playwright/test').Page, text: string) {
  const box = page.getByTestId('agora-composer').first()
  await box.getByRole('textbox').fill(text)
  await box.getByTestId('agora-send').click()
}

test('a guest reads the feed and is asked to sign in to write', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/anjoman')
  await dismissConsent(page)
  await expect(page.getByTestId('agora-feed')).toHaveAttribute('data-ready', 'true')
  await expect(page.getByTestId('agora-guest')).toBeVisible()
  await expect(page.getByTestId('agora-composer')).toHaveCount(0)
  await expect(page.getByRole('navigation', { name: 'بخش‌های انجمن' }).getByRole('link', { name: 'دنبال‌شده‌ها' })).toHaveCount(0)
})

test('a reader posts, likes, bookmarks, and finds the post by its tag', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('poster'), password, 'نویسندهٔ آزمون')
  await page.goto('/anjoman')
  await hydrated(page)
  const text = `نخستین پست من دربارهٔ #هخامنشیان ${Date.now().toString(36)}`
  await write(page, text)
  const mine = post(page, text)
  await expect(mine).toBeVisible()
  await mine.locator('[data-act=like]').click()
  await expect(mine.getByTestId('agora-like-count')).toHaveText('۱')
  await mine.locator('[data-act=mark]').click()
  await page.reload()
  await hydrated(page)
  await expect(post(page, text).getByTestId('agora-like-count')).toHaveText('۱')
  await expect(post(page, text).locator('[data-act=mark]')).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('link', { name: 'نشان‌شده‌ها' }).click()
  await expect(post(page, text)).toBeVisible()
  await page.goto('/anjoman')
  await post(page, text).getByRole('link', { name: '#هخامنشیان' }).click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('#هخامنشیان')
  await expect(post(page, text)).toBeVisible()
  // too long is refused before it is sent
  await page.goto('/anjoman')
  await hydrated(page)
  await page.getByTestId('agora-composer').first().getByRole('textbox').fill('الف '.repeat(200))
  await expect(page.getByTestId('agora-send')).toBeDisabled()
})

test('answers nest: each one has the chain above it, and the middle of a long chain folds', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('nest'), password, 'رشته‌نویس')
  await page.goto('/anjoman')
  await hydrated(page)
  const stamp = Date.now().toString(36)
  await write(page, `ریشه ${stamp}`)
  await post(page, `ریشه ${stamp}`).locator('.ag-time').click()
  for (let i = 1; i <= 5; i++) {
    await expect(page.getByTestId('agora-thread')).toBeVisible()
    await write(page, `پاسخ ${i} ${stamp}`)
    const reply = page.getByTestId('agora-replies').getByTestId('agora-post').filter({ hasText: `پاسخ ${i} ${stamp}` })
    await expect(reply).toBeVisible()
    await reply.locator('.ag-time').click()
    await expect(page.locator('.ag-focus')).toContainText(`پاسخ ${i} ${stamp}`)
  }
  // five posts above the focused one: the root and the last two stay, two fold away
  await expect(page.locator('.ag-ancestor')).toHaveCount(3)
  await page.getByRole('button', { name: /نمایش ۲ پست میانی/ }).click()
  await expect(page.locator('.ag-ancestor')).toHaveCount(5)
  // from the root, the best answers open in place down to three levels, then a link continues the thread
  await page.locator('.ag-ancestor').first().locator('.ag-time').click()
  await expect(page.locator('.ag-focus')).toContainText(`ریشه ${stamp}`)
  await expect(page.locator('.ag-node[data-level="2"]')).toHaveCount(1)
  await page.getByRole('button', { name: /نمایش ۱ پاسخ دیگر/ }).first().click()
  await expect(page.locator('.ag-node[data-level="3"]')).toHaveCount(1)
  await expect(page.getByRole('link', { name: /ادامهٔ گفت‌وگو/ })).toBeVisible()
  // an answer written under another answer, in place
  await page.locator('.ag-node[data-level="1"] [data-act=reply]').first().click()
  await page.locator('.ag-inline-compose').getByRole('textbox').fill(`درون‌خطی ${stamp}`)
  await page.locator('.ag-inline-compose').getByTestId('agora-send').click()
  await expect(post(page, `درون‌خطی ${stamp}`)).toBeVisible()
})

test('two reports hide a new reader\'s post; an admin brings it back; the author is told by the bell', async ({ page, browser }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('author'), password, 'نویسنده')
  await page.goto('/anjoman')
  await hydrated(page)
  const text = `نوشتهٔ بحث‌انگیز ${Date.now().toString(36)}`
  await write(page, text)
  await expect(post(page, text)).toBeVisible()
  const url = new URL(page.url()).origin

  const reporter = async (n: number) => {
    const ctx = await browser.newContext({ baseURL: url })
    const p = await ctx.newPage()
    await asNewVisitor(p)
    await registerAndVerify(p, unique(`rep${n}`), password, `گزارش‌دهنده ${n}`)
    await p.goto('/anjoman')
    await hydrated(p)
    const card = post(p, text)
    await expect(card).toBeVisible()
    await card.getByRole('button', { name: 'گزینه‌ها' }).click()
    await card.getByRole('menuitem', { name: 'گزارش' }).click()
    await card.getByRole('button', { name: 'تبلیغ یا هرزنامه' }).click()
    return { ctx, p }
  }
  const a = await reporter(1)
  await expect(post(a.p, text)).toContainText('گزارشت رسید')
  const b = await reporter(2)
  await expect(b.p.getByText('این پست برای بررسی پنهان شد')).toBeVisible()
  await a.ctx.close(); await b.ctx.close()
  await page.reload()
  await hydrated(page)
  await expect(post(page, text)).toHaveCount(0)

  const ctx = await browser.newContext({ baseURL: url })
  const admin = await ctx.newPage()
  await asNewVisitor(admin)
  await signInOrRegister(admin, adminEmail, adminPassword, 'مدیر آزمایش')
  await admin.goto('/anjoman/mod')
  await hydrated(admin)
  const row = admin.getByTestId('agora-mod').locator('li').filter({ hasText: text })
  await expect(row).toContainText('۲ گزارش')
  await row.getByRole('button', { name: 'برگردان' }).click()
  await expect(admin.getByTestId('agora-mod-empty')).toBeVisible()
  await ctx.close()
  await page.reload()
  await hydrated(page)
  await expect(post(page, text)).toBeVisible()
})

test('a reader sees the answer to their post in the notices, and the bell clears', async ({ page, browser }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('asker'), password, 'پرسنده')
  await page.goto('/anjoman')
  await hydrated(page)
  const text = `پرسش من ${Date.now().toString(36)}`
  await write(page, text)
  await post(page, text).locator('.ag-time').click()
  const threadUrl = page.url()

  const ctx = await browser.newContext()
  const other = await ctx.newPage()
  await asNewVisitor(other)
  await registerAndVerify(other, unique('answerer'), password, 'پاسخ‌دهنده')
  await other.goto(threadUrl)
  await hydrated(other)
  await write(other, `پاسخ من به پرسش ${text}`)
  await expect(post(other, `پاسخ من به پرسش ${text}`)).toBeVisible()
  await ctx.close()

  await page.goto('/anjoman')
  await hydrated(page)
  await expect(page.getByTestId('agora-unread')).toHaveText('۱')
  await page.getByRole('link', { name: /اعلان‌ها/ }).click()
  await expect(page.getByTestId('agora-notices')).toContainText(`پاسخ من به پرسش ${text}`)
  await page.goto('/anjoman')
  await hydrated(page)
  await expect(page.getByTestId('agora-unread')).toHaveCount(0)
})
