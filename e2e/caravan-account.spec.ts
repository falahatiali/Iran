/* The caravan's journey with an account: a journey begun without an account goes to the new account as it is;
 * another browser's journey joins it on sign-in (nothing of either is lost, the path chosen later stands); what
 * happens while signed in follows a few seconds later; signing out clears this browser's copy, and the account keeps
 * everything. An anonymous reader never touches the server (the home page tests cover that the journey works there). */
import path from 'node:path'
import { createClient } from '@libsql/client'
import type { Page } from '@playwright/test'
import { accountTrigger, asNewVisitor, expect, loginWithPassword, registerAndVerify, signOutViaMenu, siteDir, test, unique } from './accounts'
import { hydrated, otherVisitor } from './fixtures'

const KEY = 'iiraan-caravan'
const password = 'pasargadae-cypress-58'
const name = 'سارا کاروانی'
const journey = (o: object) => ({ v: 1, path: null, pathAt: 0, startedOn: null, firstStop: null, fire: { v: 1, days: [] }, lastVisit: null, opened: [], camp: 0, ...o })
const local = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY)
const seed = (page: Page, value: object) => page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(value)] as const)

async function inAccount(email: string): Promise<{ path: string | null; fire: { days: string[] }; opened: string[]; camp: number; startedOn: string | null } | null> {
  const db = createClient({ url: `file:${path.join(siteDir(), 'comments.db')}` })
  try {
    const r = await db.execute({ sql: 'SELECT c.state FROM caravan_journeys c JOIN users u ON u.id = c.user_id WHERE u.email = ?', args: [email] })
    return r.rows.length ? JSON.parse(String(r.rows[0].state)) : null
  } finally { db.close() }
}

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('the journey follows the reader into the account and back, merged without loss; signing out clears this browser', async ({ page, browser }) => {
  const email = unique('caravan')
  // a reader without an account, two days into the kings' path, signs up: the journey reaches the new account as it is
  await page.goto('/about')
  await seed(page, journey({ path: 'kings', pathAt: 1000, startedOn: '2026-11-01', firstStop: { answeredOn: '2026-11-01', correct: true }, fire: { v: 1, days: ['2026-11-01', '2026-11-02'] }, opened: ['/king/darius-i'], camp: 2 }))
  await registerAndVerify(page, email, password, name)
  await expect.poll(async () => (await inAccount(email))?.fire.days).toEqual(['2026-11-01', '2026-11-02'])
  expect((await inAccount(email))!.path).toBe('kings')

  // another browser, with a journey of its own on another path chosen later, signs in: both journeys become one
  const other = await otherVisitor(browser)
  const p2 = await other.newPage()
  await asNewVisitor(p2)
  await p2.goto('/about')
  await seed(p2, journey({ path: 'roots', pathAt: 2000, startedOn: '2026-11-05', firstStop: { answeredOn: '2026-11-05', correct: false }, fire: { v: 1, days: ['2026-11-02', '2026-11-05'] }, opened: ['/province/fars'], camp: 1 }))
  await loginWithPassword(p2, email, password)
  await expect(accountTrigger(p2)).toContainText(name)
  await expect.poll(async () => (await inAccount(email))?.fire.days).toEqual(['2026-11-01', '2026-11-02', '2026-11-05'])
  await expect.poll(async () => (await local(p2))?.fire.days).toEqual(['2026-11-01', '2026-11-02', '2026-11-05'])
  const merged = await local(p2)
  expect(merged.path).toBe('roots')
  expect(merged.startedOn).toBe('2026-11-01')
  expect(merged.firstStop).toEqual({ answeredOn: '2026-11-01', correct: true })
  expect([...merged.opened].sort()).toEqual(['/king/darius-i', '/province/fars'])

  // a visit to the camp while signed in lights today, and the account has it a few seconds later
  await p2.goto('/')
  await hydrated(p2)
  await expect(p2.getByTestId('home-returning')).toBeVisible()
  await expect(p2.getByTestId('camp-kept')).toContainText('در حساب تو می‌ماند')
  const today = await p2.evaluate(() => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` })
  await expect.poll(async () => (await inAccount(email))?.fire.days.at(-1), { timeout: 15_000 }).toBe(today)

  // signing out leaves nothing of this reader's journey in the browser; the account keeps it all
  await signOutViaMenu(p2)
  await expect.poll(() => local(p2)).toBeNull()
  const kept = (await inAccount(email))!
  expect(kept.fire.days).toEqual(['2026-11-01', '2026-11-02', '2026-11-05', today])
  expect(kept.path).toBe('roots')
  await other.close()
})

test('a reader without an account never sends the journey anywhere: it stays in this browser', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/_serverFn/')) calls.push(r.postData() ?? '') })
  await page.goto('/about')
  await seed(page, journey({ path: 'kings', pathAt: 1000, startedOn: '2026-11-01', firstStop: { answeredOn: '2026-11-01', correct: true }, fire: { v: 1, days: ['2026-11-01'] } }))
  await page.clock.install()
  await page.goto('/')
  await hydrated(page)
  await expect(page.getByTestId('home-returning')).toBeVisible()
  await expect(page.getByTestId('camp-kept')).toContainText('سفرت در همین مرورگر نگه داشته می‌شود')
  await page.clock.runFor(12_000)
  expect((await local(page)).fire.days.length).toBe(2)
  expect(calls.filter((body) => body.includes('2026-11-01') || body.includes('pathAt'))).toEqual([])
})
