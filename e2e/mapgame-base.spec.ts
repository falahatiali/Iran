/* «نقشه‌بازی», the base package: the end of a round, the make-up round, «ایرانِ من», the line about a place,
 * the ten questions of the day and a round shared with a friend. Runs on a phone and a desktop. */
import type { Page } from '@playwright/test'
import { provinces } from '../src/data/provinces'
import { asNewVisitor, dismissConsent, expect, test } from './accounts'
import { hydrated } from './fixtures'

async function open(page: Page, path = '/mapgame') {
  await asNewVisitor(page)
  await page.goto(path)
  await dismissConsent(page)
  await hydrated(page)
}
const slugOf = (name: string) => provinces.find((p) => p.name === name)!.slug
const asked = (page: Page) => page.locator('.pl-target b').innerText()
const faN = (n: number) => n.toLocaleString('fa-IR')

async function solve(page: Page): Promise<string> {
  const name = await asked(page)
  const text = await page.locator('.pl-target').innerText()
  if (/^استان/.test(text)) await page.locator(`.mg-land[data-province="${slugOf(name)}"]`).press('Enter')
  else await page.locator(`.mg-dot[aria-label="${name}"]`).first().press('Enter')
  return name
}
/** plays the open round to its end without a mistake; returns the names asked */
async function finish(page: Page, from = 1, of = 10): Promise<string[]> {
  const names: string[] = []
  for (let i = from; i <= of; i++) {
    await expect(page.locator('.mg-count')).toContainText(`پرسش ${faN(i)} از`)
    names.push(await solve(page))
    await expect(page.locator('.mg-say')).toHaveText('درست بود!')
  }
  return names
}
/** the bodies of the calls that report a finished round as practice */
function practiceCalls(page: Page) {
  const sent: string[] = []
  page.on('request', (r) => { if (r.method() === 'POST' && /practice/.test(r.postData() ?? '') && /completed/.test(r.postData() ?? '')) sent.push(r.postData()!) })
  return sent
}
function expectNoScore(body: string) {
  const call = (JSON.parse(body) as { t: { p: { v: { p: { k: string[]; v: unknown[] } }[] } } }).t.p.v[0].p
  expect(call.v[call.k.indexOf('score')]).toEqual(call.v[call.k.indexOf('endReason')])
}

test('the end of a round lists what was missed, and the make-up round asks it again without counting', async ({ page }) => {
  const sent = practiceCalls(page)
  await open(page)
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  await expect(page.locator('.pl-target')).toContainText('استان')
  const missed = await asked(page)
  const others = provinces.map((p) => p.slug).filter((s) => s !== slugOf(missed))
  await page.locator(`.mg-land[data-province="${others[0]}"]`).press('Enter')
  await page.locator(`.mg-land[data-province="${others[1]}"]`).press('Enter')
  await finish(page, 2)
  const end = page.getByTestId('mg-round-end')
  await expect(end).toContainText('۹ از ۱۰')
  await expect(end.locator('.mg-missed li')).toHaveText([missed])
  await expect(page.getByTestId('mg-record')).toContainText('رکورد تازه! رکورد تو در این حالت: ۹')
  await expect(page.getByTestId('mg-goal')).toContainText('استان تا کامل شدن')
  // every place of the round has its page
  await expect(end.locator('.mg-pages a')).toHaveCount(10)
  await expect(end.locator(`.mg-pages a[href="/province/${slugOf(missed)}"]`)).toHaveText(missed)
  expect(sent).toHaveLength(0)

  await end.getByRole('button', { name: 'اشتباه‌هایم را جبران کنم' }).click()
  await expect(page.locator('.mg-count')).toContainText('دور جبرانی')
  const names = await finish(page)
  expect(names).toContain(missed)
  await expect(end).toContainText('دور تمرینی بود و در تالار حساب نمی‌شود')
  await expect(page.getByTestId('mg-record')).toHaveCount(0)
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toContain('makeup')
  expectNoScore(sent[0])
  // «دوباره» goes back to the kind the reader was playing
  await end.getByRole('button', { name: 'دوباره' }).click()
  await expect(page.getByRole('button', { name: 'استان‌ها', exact: true })).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.mg-count')).toContainText('پرسش ۱ از')
})

test('«ایرانِ من» colours what was found at the first tap, shows a province, and starts a strengthening round', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  // the first question is missed once: found at the second tap, so it earns the point but no colour
  const first = await asked(page)
  await page.locator(`.mg-land[data-province="${provinces.map((p) => p.slug).find((s) => s !== slugOf(first))}"]`).press('Enter')
  await expect(page.locator('.mg-say')).toContainText('یک بار دیگر بزن')
  const names = [first, ...(await (async () => { await solve(page); return finish(page, 2) })())]
  await expect(page.getByTestId('mg-round-end')).toBeVisible()
  // a line about a place came with the answers
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('ih_mapgame_mine_v1')!) as { p: Record<string, number> })
  expect(Object.keys(stored.p).sort()).toEqual(names.slice(1).map(slugOf).sort())

  await page.getByRole('button', { name: 'ایرانِ من' }).click()
  await expect(page.getByTestId('mg-mine-count')).toContainText('۹ از ۳۱ استان')
  await expect(page.getByTestId('mg-mine-count')).toContainText(/از [۰-۹]+ شهرستان/)
  await expect(page.locator('.mg-map .mg-land[data-tint="1"]')).toHaveCount(9)
  await expect(page.locator(`.mg-land[data-province="${slugOf(first)}"]`)).not.toHaveAttribute('data-tint')
  await page.locator(`.mg-land[data-province="${slugOf(names[1])}"]`).press('Enter')
  await expect(page.locator('.mg-card')).toContainText(names[1])
  await expect(page.locator('.mg-card')).toContainText('استان: مفرغ')
  await page.getByRole('button', { name: 'این بخش را قوی کن' }).click()
  await expect(page.locator('.mg-count')).toContainText('دور تقویتی')
  // the weakest come first: none of the ten is one of the nine already coloured… except to fill the round
  const text = await page.locator('.pl-target').innerText()
  expect(text).toMatch(/^استان/)
  expect(names.slice(1)).not.toContain(await asked(page))
})

test('after an answer the game tells one line about the place', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  await solve(page)
  await expect(page.locator('.mg-count')).toContainText('پرسش ۲ از')
  await solve(page)
  await expect(page.getByTestId('mg-fact')).toBeVisible()
  expect((await page.getByTestId('mg-fact').innerText()).length).toBeGreaterThan(15)
})

test('«ده پرسش امروز» is the same for everyone, keeps the first result of the day, and shares it without names', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
  const sent = practiceCalls(page)
  await open(page, '/mapgame?m=daily')
  await expect(page.locator('.mg-count')).toContainText('ده پرسش امروز')
  const first = await asked(page)
  await page.reload()
  await hydrated(page)
  expect(await asked(page)).toBe(first)
  const names = await finish(page)
  const end = page.getByTestId('mg-round-end')
  await expect(end).toContainText('۱۰ از ۱۰')
  await expect(end).toContainText('در تالار حساب نمی‌شود')
  expect(await page.evaluate(() => localStorage.getItem('ih_mapgame_daily'))).toMatch(/^\d+:1{10}$/)
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toContain('daily')
  expectNoScore(sent[0])
  // the share text holds the squares and the score, never a name that was asked
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }) })
  await end.getByRole('button', { name: 'فرستادن نتیجه' }).click()
  await expect(end.getByRole('button', { name: 'رونوشت شد ✓' })).toBeVisible()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  expect(text).toContain('🟩🟩🟩🟩🟩🟩🟩🟩🟩🟩')
  expect(text).toContain('/mapgame?m=daily')
  for (const n of names) expect(text).not.toContain(n)
  // a second go on the same day is practice, and says so
  await end.getByRole('button', { name: 'دوباره' }).click()
  await expect(page.locator('.mg-optnote').filter({ hasText: 'امروز را بازی کرده‌ای' })).toContainText('۱۰ از ۱۰')
  expect(await asked(page)).toBe(first)
})

test('a round sent to a friend asks the same ten questions and compares the two results', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {})
  await open(page)
  // the mixed round is the one that opens; its end offers the invitation
  const mine = await finish(page)
  const end = page.getByTestId('mg-round-end')
  await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: undefined, configurable: true }) })
  await end.getByRole('button', { name: 'دوستت را به همین ده پرسش دعوت کن' }).click()
  await expect(end.getByRole('button', { name: 'پیوند رونوشت شد ✓' })).toBeVisible()
  const text = await page.evaluate(() => navigator.clipboard.readText())
  const link = /\/mapgame\?c=(\d+)&r=(1{10})/.exec(text)
  expect(link).not.toBeNull()

  // the friend opens it, with a result of five written into the link
  const sent = practiceCalls(page)
  await page.goto(`/mapgame?c=${link![1]}&r=1111100000`)
  await hydrated(page)
  await expect(page.locator('.mg-count')).toContainText('دور دوستانه')
  await expect(page.locator('.mg-optnote').filter({ hasText: 'دوستت در همین ده پرسش' })).toContainText('۵ از ۱۰')
  const theirs = await finish(page)
  expect(theirs).toEqual(mine)
  await expect(page.getByTestId('mg-versus')).toContainText('تو ۱۰، دوستت ۵. این بار تو بردی!')
  await expect.poll(() => sent.length).toBe(1)
  expect(sent[0]).toContain('friend')
  expectNoScore(sent[0])
})

test('a broken friend link falls back to the usual game', async ({ page }) => {
  await open(page, '/mapgame?c=abc&r=12')
  await expect(page.locator('.mg-count')).toContainText('پرسش ۱ از')
  await expect(page.locator('.mg-count')).not.toContainText('دور دوستانه')
})
