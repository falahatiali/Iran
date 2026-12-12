/* «نشان‌های دودمانی» with an account: stamps become medals, each unlock is shown once, grades rise with reading,
 * the account keeps them, and signing out leaves nothing behind. */
import path from 'node:path'
import { createClient } from '@libsql/client'
import { asNewVisitor, expect, registerAndVerify, siteDir, signOutViaMenu, test, unique } from './accounts'
import { hydrated, progress } from './fixtures'

const T = Date.UTC(2026, 11, 1)
const password = 'pasargadae-cypress-58'
const name = 'مهرانه نشان‌دار'

async function awards(email: string) {
  const db = createClient({ url: `file:${path.join(siteDir(), 'comments.db')}` })
  try {
    const r = await db.execute({ sql: 'SELECT m.medal_id, m.grade, m.seen_at FROM medal_awards m JOIN users u ON u.id = m.user_id WHERE u.email = ? ORDER BY m.medal_id', args: [email] })
    return r.rows.map((x) => ({ id: String(x.medal_id), grade: Number(x.grade), seen: x.seen_at !== null }))
  } finally { db.close() }
}

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('signing up with reading behind you opens the medals, one unlock at a time, each shown once', async ({ page }) => {
  const email = unique('medals')
  await page.goto('/')
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:elam': T, 'dynasty:medes': T + 1 } })
  await registerAndVerify(page, email, password, name)
  const cer = page.getByTestId('medal-ceremony')
  await expect(cer).toBeVisible()
  await expect(cer.getByRole('heading')).toHaveText('نشان چغازنبیل')
  await expect(cer).toContainText('درجهٔ مفرغ')
  await expect(cer).toContainText('و ۱ نشان دیگر')
  // it does not cover the page: the account menu can be used while it is up
  await expect(page.locator('header [data-testid=account-menu] > button')).toBeEnabled()
  await cer.getByRole('button', { name: 'نشان بعدی' }).click()
  await expect(cer.getByRole('heading')).toHaveText('نشان هگمتانه')
  await cer.getByRole('button', { name: 'باشه' }).click()
  await expect(cer).toHaveCount(0)
  await expect.poll(() => awards(email)).toEqual([{ id: 'elam', grade: 1, seen: true }, { id: 'medes', grade: 1, seen: true }])

  // shown once: not again after a reload, and the hall shows them as the account's
  await page.goto('/medals')
  await hydrated(page)
  await expect(page.locator('.mh-card[data-medal="elam"]')).toHaveAttribute('data-grade', '1')
  await expect(page.locator('.mh-card[data-medal="medes"]')).toContainText('درجهٔ مفرغ')
  await expect(page.getByTestId('medals-panel')).toContainText('۲نشان از ۴۹')
  await expect(page.getByTestId('medal-ceremony')).toHaveCount(0)
})

test('reading more raises the grade and shows the new one', async ({ page }) => {
  const email = unique('grades')
  await page.goto('/')
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:medes': T } })
  await registerAndVerify(page, email, password, name)
  await page.getByTestId('medal-ceremony').getByRole('button', { name: 'باشه' }).click()
  await expect.poll(() => awards(email)).toEqual([{ id: 'medes', grade: 1, seen: true }])

  // two of the four rulers of the Medes: silver (half of them)
  await page.goto('/medals')
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:medes': T, 'figure:deioces': T + 1, 'figure:cyaxares': T + 2 } })
  await page.goto('/medals/medes')
  await hydrated(page)
  await expect(page.getByTestId('medal-page')).toHaveAttribute('data-grade', '2')
  await page.reload()
  await hydrated(page)
  const cer = page.getByTestId('medal-ceremony')
  await expect(cer).toContainText('درجهٔ سیم', { timeout: 15_000 })
  await cer.getByRole('button', { name: 'باشه' }).click()
  await expect(cer).toHaveCount(0)
  await expect.poll(() => awards(email)).toEqual([{ id: 'medes', grade: 2, seen: true }])

  // all four: gold
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:medes': T, 'figure:deioces': T + 1, 'figure:cyaxares': T + 2, 'figure:phraortes': T + 3, 'figure:astyages': T + 4 } })
  await page.reload()
  await hydrated(page)
  await expect(page.getByTestId('medal-ceremony')).toContainText('درجهٔ زر', { timeout: 15_000 })
  await page.getByTestId('medal-ceremony').getByRole('link', { name: 'ببینش' }).click()
  await expect(page).toHaveURL(/\/medals\/medes$/)
  await expect(page.getByTestId('medal-page')).toHaveAttribute('data-grade', '3')
  await expect.poll(() => awards(email)).toEqual([{ id: 'medes', grade: 3, seen: true }])
})

test('signing out leaves no medal on the screen, and the account keeps them', async ({ page }) => {
  const email = unique('signout')
  await page.goto('/')
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:elam': T } })
  await registerAndVerify(page, email, password, name)
  await page.getByTestId('medal-ceremony').getByRole('button', { name: 'باشه' }).click()
  await signOutViaMenu(page)
  await page.goto('/medals')
  await hydrated(page)
  await expect(page.locator('.mh-card[data-medal="elam"]')).toHaveAttribute('data-grade', '0')
  await expect(page.getByTestId('medals-panel')).toContainText('نشان فقط به خوانندگان ثبت‌نام‌کرده می‌رسد')
  expect(await awards(email)).toEqual([{ id: 'elam', grade: 1, seen: true }])
})
