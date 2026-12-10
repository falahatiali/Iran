/* The passport with an account: stamps earned before signing up go to the account; another browser's stamps join
 * them on sign-in (a union, nothing lost, nothing doubled); stamps earned while signed in follow a few seconds later;
 * signing out clears this browser's copy, and the account still has every stamp. */
import path from 'node:path'
import { createClient } from '@libsql/client'
import type { Page } from '@playwright/test'
import { asNewVisitor, expect, loginWithPassword, registerAndVerify, siteDir, signOutViaMenu, test, unique, accountTrigger } from './accounts'
import { hydrated, otherVisitor, progress } from './fixtures'

const T = Date.UTC(2026, 11, 1)
const password = 'pasargadae-cypress-58'
const name = 'سارا مُهرگان'
const local = async (page: Page) => Object.keys((await progress.get(page, 'passport'))?.stamps ?? {}).sort()

async function inAccount(email: string): Promise<string[]> {
  const db = createClient({ url: `file:${path.join(siteDir(), 'comments.db')}` })
  try {
    const r = await db.execute({ sql: 'SELECT p.stamp_id FROM passport_stamps p JOIN users u ON u.id = p.user_id WHERE u.email = ? ORDER BY p.stamp_id', args: [email] })
    return r.rows.map((row) => String(row.stamp_id))
  } finally { db.close() }
}

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('stamps follow the reader into the account and back, merged as a union; signing out clears this browser', async ({ page, browser }) => {
  const email = unique('passport')
  // an anonymous reader with two stamps signs up: both reach the new account
  await page.goto('/')
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:elam': T, 'figure:cyrus-ii': T + 1 } })
  await registerAndVerify(page, email, password, name)
  await expect.poll(() => inAccount(email)).toEqual(['dynasty:elam', 'figure:cyrus-ii'])

  // another browser, with a stamp of its own (and one in common), signs in: it gets the union
  const other = await otherVisitor(browser)
  const p2 = await other.newPage()
  await asNewVisitor(p2)
  await p2.goto('/')
  await progress.set(p2, 'passport', { v: 1, stamps: { 'dynasty:medes': T + 2, 'dynasty:elam': T + 5 } })
  await loginWithPassword(p2, email, password)
  await expect(accountTrigger(p2)).toContainText(name)
  await expect.poll(() => inAccount(email)).toEqual(['dynasty:elam', 'dynasty:medes', 'figure:cyrus-ii'])
  await p2.goto('/passport')
  await hydrated(p2)
  await expect.poll(() => local(p2)).toEqual(['dynasty:elam', 'dynasty:medes', 'figure:cyrus-ii'])
  await expect(p2.locator('.pp-slot[data-stamp="dynasty:medes"]')).toHaveAttribute('data-filled', 'true')
  // the earliest time wins: elam keeps the first browser's date
  expect((await progress.get(p2, 'passport')).stamps['dynasty:elam']).toBe(T)

  // a stamp earned while signed in reaches the account a few seconds later
  await p2.clock.install()
  await p2.goto('/today')
  await hydrated(p2)
  await p2.clock.runFor(12_000)
  await expect.poll(() => local(p2)).toContain('today')
  await expect.poll(() => inAccount(email)).toContain('today')

  // signing out leaves nothing of this reader's passport in the browser; the account keeps it all
  await signOutViaMenu(p2)
  await expect.poll(() => local(p2)).toEqual([])
  expect(await inAccount(email)).toEqual(['dynasty:elam', 'dynasty:medes', 'figure:cyrus-ii', 'today'])
  await other.close()
})

test('an anonymous reader never calls the passport sync', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/_serverFn/')) calls.push(r.postData() ?? '') })
  await page.goto('/')
  await progress.set(page, 'passport', { v: 1, stamps: { 'dynasty:elam': T } })
  await page.goto('/passport')
  await hydrated(page)
  await expect(page.locator('.pp-slot[data-stamp="dynasty:elam"]')).toHaveAttribute('data-filled', 'true')
  expect(calls.filter((body) => body.includes('dynasty:elam'))).toEqual([])
})
