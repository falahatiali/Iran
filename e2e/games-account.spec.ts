/* The daily games with an account: days played before signing up go to the account; another browser's days join them
 * on sign-in (the fuller game of each day wins, nothing is lost); a game played while signed in follows a few seconds
 * later; signing out clears this browser's copy, and the account still has every day. */
import path from 'node:path'
import { createClient } from '@libsql/client'
import type { Page } from '@playwright/test'
import { asNewVisitor, expect, loginWithPassword, registerAndVerify, siteDir, signOutViaMenu, test, unique, accountTrigger } from './accounts'
import { hydrated, otherVisitor, progress, tehranIso } from './fixtures'
import { guessable, reveal } from '../src/server/daily/chistan'

const password = 'pasargadae-cypress-58'
const name = 'سارا چیستان‌گشا'
const TODAY = tehranIso(0), YESTERDAY = tehranIso(-1), BEFORE = tehranIso(-2)
const LIST = guessable()
const [A, B] = LIST.filter((g) => g.id !== reveal(TODAY).id && g.id !== reveal(YESTERDAY).id)
const miss = (g: { id: string; name: string }) => ({ id: g.id, name: g.name, correct: false, sameDynasty: false, direction: 'later', gap: 30 })
const hit = (id: string) => ({ id, name: LIST.find((g) => g.id === id)!.name, correct: true, sameDynasty: true, direction: 'same', gap: 0 })
const half = { guesses: [miss(A)], done: false, won: false }
const won = (day: string) => ({ guesses: [miss(A), hit(reveal(day).id)], done: true, won: true })

const chistanDays = async (page: Page) => (await progress.get(page, 'chistan'))?.days ?? {}
const quizDays = (page: Page) => page.evaluate(() => (JSON.parse(localStorage.getItem('ih_quiz_v1') ?? '{"days":{}}') as { days: Record<string, unknown> }).days)
const setQuiz = (page: Page, days: Record<string, { choice: number; correct: boolean }>) => page.evaluate((d) => localStorage.setItem('ih_quiz_v1', JSON.stringify({ days: d })), days)

async function inAccount(email: string): Promise<string[]> {
  const db = createClient({ url: `file:${path.join(siteDir(), 'comments.db')}` })
  try {
    const r = await db.execute({ sql: 'SELECT g.game, g.day, g.progress, g.done FROM game_days g JOIN users u ON u.id = g.user_id WHERE u.email = ? ORDER BY g.game, g.day', args: [email] })
    return r.rows.map((row) => `${String(row.game)} ${String(row.day)} ${Number(row.progress)} ${Number(row.done)}`)
  } finally { db.close() }
}

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('game days follow the reader into the account and back; the fuller game wins; signing out clears this browser', async ({ page, browser }) => {
  const email = unique('games')
  // an anonymous reader with an unfinished riddle, a won one and a quiz answer signs up: all reach the new account
  await page.goto('/')
  await progress.set(page, 'chistan', { v: 1, days: { [TODAY]: half, [YESTERDAY]: won(YESTERDAY) } })
  await setQuiz(page, { [YESTERDAY]: { choice: 1200, correct: false } })
  await registerAndVerify(page, email, password, name)
  await expect.poll(() => inAccount(email)).toEqual([`chistan ${YESTERDAY} 2 1`, `chistan ${TODAY} 1 0`, `quiz ${YESTERDAY} 1 1`])

  // another browser went further in today's riddle, holds an older day, and answered yesterday's quiz differently
  const other = await otherVisitor(browser)
  const p2 = await other.newPage()
  await asNewVisitor(p2)
  await p2.goto('/')
  await progress.set(p2, 'chistan', { v: 1, days: { [TODAY]: { guesses: [miss(A), miss(B)], done: false, won: false }, [BEFORE]: half } })
  await setQuiz(p2, { [YESTERDAY]: { choice: 1300, correct: true }, [BEFORE]: { choice: 5, correct: true } })
  await loginWithPassword(p2, email, password)
  await expect(accountTrigger(p2)).toContainText(name)
  await expect.poll(() => inAccount(email)).toEqual([`chistan ${BEFORE} 1 0`, `chistan ${YESTERDAY} 2 1`, `chistan ${TODAY} 2 0`, `quiz ${BEFORE} 1 1`, `quiz ${YESTERDAY} 1 1`])
  await expect.poll(async () => Object.keys(await chistanDays(p2)).sort()).toEqual([BEFORE, YESTERDAY, TODAY])
  expect((await chistanDays(p2))[TODAY].guesses).toHaveLength(2)
  expect((await chistanDays(p2))[YESTERDAY].won).toBe(true)
  // the quiz answer the account held first stays
  await expect.poll(async () => (await quizDays(p2))[YESTERDAY]).toEqual({ choice: 1200, correct: false })

  // the game page shows the merged record and says where it is kept
  await p2.goto('/chistan')
  await hydrated(p2)
  await expect(p2.locator('.ch-guess')).toHaveCount(2)
  await expect(p2.getByTestId('ch-keep')).toContainText('در حسابتان نگه داشته می‌شود')
  await expect(p2.locator('.ch-hall .ch-seal-coin')).toHaveCount(1)

  // finishing today's riddle while signed in reaches the account a few seconds later
  const answer = LIST.find((g) => g.id === reveal(TODAY).id)!
  await p2.locator('#ch-q').fill(answer.name)
  await p2.locator(`#ch-h-${answer.id} button`).click()
  await expect(p2.locator('.ch-end.is-won')).toBeVisible()
  await expect.poll(() => inAccount(email), { timeout: 15_000 }).toContain(`chistan ${TODAY} 3 1`)

  // signing out leaves nothing of this reader's games in the browser; the account keeps it all
  await signOutViaMenu(p2)
  await expect.poll(async () => Object.keys(await chistanDays(p2))).toEqual([])
  await expect.poll(async () => Object.keys(await quizDays(p2))).toEqual([])
  expect(await inAccount(email)).toHaveLength(5)
  await other.close()
})

test('an anonymous reader never calls the games sync', async ({ page }) => {
  const calls: string[] = []
  page.on('request', (r) => { if (r.method() === 'POST' && r.url().includes('/_serverFn/')) calls.push(r.postData() ?? '') })
  await page.goto('/')
  await progress.set(page, 'chistan', { v: 1, days: { [YESTERDAY]: won(YESTERDAY) } })
  await page.clock.install()
  await page.goto('/chistan')
  await hydrated(page)
  await expect(page.locator('.ch-hall .ch-seal-coin')).toHaveCount(1)
  await page.clock.runFor(4000)
  expect(calls.filter((body) => body.includes('guesses'))).toEqual([])
})
