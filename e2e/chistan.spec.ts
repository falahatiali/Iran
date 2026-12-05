import type { Page } from '@playwright/test'
import { test, expect, escapeRe, hydrated, otherVisitor, progress, tehranIso } from './fixtures'

const FA = '۰۱۲۳۴۵۶۷۸۹'
const fa = (n: number) => String(n).replace(/\d/g, (d) => FA[+d])

/** Capture whatever the share button hands to the Web Share API or the clipboard. */
async function captureShare(page: Page) {
  await page.addInitScript(() => {
    const w = window as unknown as { __shared?: string }
    Object.defineProperty(navigator, 'share', { configurable: true, value: async (d: { text?: string }) => { w.__shared = d.text } })
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async (t: string) => { w.__shared = t }, readText: async () => w.__shared ?? '' } })
  })
}
const shared = (page: Page) => page.evaluate(() => (window as unknown as { __shared?: string }).__shared ?? '')

async function guessFirstHit(page: Page, query: string) {
  const input = page.locator('#ch-q')
  await expect(input).toBeEnabled()
  await input.fill(query)
  const hit = page.locator('#ch-hits [role="option"] button').first()
  await expect(hit).toBeVisible()
  const name = (await hit.locator('span').innerText()).trim()
  const before = await page.locator('.ch-guess').count()
  await hit.click()
  await expect(page.locator('.ch-guess')).toHaveCount(before + 1)
  return name
}

async function guessExact(page: Page, name: string) {
  const input = page.locator('#ch-q')
  await input.fill(name)
  const hit = page.locator('#ch-hits [role="option"] button').filter({ has: page.locator('span', { hasText: new RegExp(`^${escapeRe(name)}$`) }) }).first()
  await hit.click()
}

/** Play today's puzzle to the end with whatever names come up, and return the revealed answer. */
async function learnAnswer(page: Page): Promise<string> {
  await page.goto('/chistan')
  await hydrated(page)
  for (let i = 0; i < 6; i++) {
    if (await page.locator('.ch-end').isVisible()) break
    await guessFirstHit(page, 'ا')
  }
  const a = page.locator('.ch-answer a')
  await expect(a).toBeVisible()
  return (await a.innerText()).trim()
}

test.describe('«چیستان تاریخ» daily game', () => {
  test('a wrong guess opens the next clue, gives a direction hint and survives a reload', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await expect(page.locator('.ch-title')).toHaveText('چیستان تاریخ')
    await expect(page.locator('.ch-clue:not(.is-locked)')).toHaveCount(1)
    await expect(page.locator('.ch-left')).toContainText(`${fa(6)} حدس`)
    const name = await guessFirstHit(page, 'ا')
    const row = page.locator('.ch-guess').first()
    await expect(row.locator('.ch-guess-name')).toHaveText(name)
    if (await row.evaluate((el) => el.classList.contains('is-right'))) return // a lucky first guess ends the game
    await expect(row.locator('.ch-guess-hint')).toContainText(/دودمان/)
    await expect(page.locator('.ch-clue:not(.is-locked)')).toHaveCount(2)
    await expect(page.locator('.ch-left')).toContainText(`${fa(5)} حدس`)
    // every open clue names its source
    await expect(page.locator('.ch-clue:not(.is-locked) details.ch-src li').first()).toBeAttached()
    await page.reload()
    await hydrated(page)
    await expect(page.locator('.ch-guess .ch-guess-name').first()).toHaveText(name)
    const saved = await progress.get(page, 'chistan')
    expect(saved.days[tehranIso()].guesses).toHaveLength(1)
  })

  test('the same guess cannot be picked twice', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    const name = await guessFirstHit(page, 'ا')
    if (await page.locator('.ch-end').isVisible()) return
    await page.locator('#ch-q').fill(name)
    await expect(page.locator('#ch-hits [role="option"] span', { hasText: new RegExp(`^${escapeRe(name)}$`) })).toHaveCount(0)
  })

  test('a win extends the streak, updates the stats and shares an emoji grid', async ({ page, browser }) => {
    const scout = await otherVisitor(browser)
    const sp = await scout.newPage()
    const answer = await learnAnswer(sp)
    await scout.close()

    await captureShare(page)
    await page.goto('/chistan')
    // two earlier daily wins in a row: today's win makes the streak three
    const win = (id: string) => ({ guesses: [{ id, name: id, correct: true, sameDynasty: true, direction: 'same' }], done: true, won: true })
    await progress.set(page, 'chistan', { v: 1, days: { [tehranIso(-2)]: win('x'), [tehranIso(-1)]: win('y') } })
    await page.reload()
    await hydrated(page)
    await guessExact(page, answer)
    const end = page.locator('.ch-end.is-won')
    await expect(end).toBeVisible()
    await expect(end.locator('.ch-end-kicker')).toHaveText(`آفرین! با ${fa(1)} حدس`)
    await expect(end.locator('.ch-answer a')).toHaveText(answer)
    expect(await end.locator('.ch-answer a').getAttribute('href')).toMatch(/^\/king\//)
    await expect(end.locator('.ch-grid')).toHaveText('🟩')
    await expect(page.locator('.ch-next .ch-count')).toHaveText(/^[۰-۹]{2}:[۰-۹]{2}:[۰-۹]{2}$/)

    const stat = (label: string) => page.locator('.ch-stat-grid div', { has: page.locator('dt', { hasText: new RegExp(`^${label}$`) }) }).locator('dd')
    await expect(stat('بازی')).toHaveText(fa(3))
    await expect(stat('درصد برد')).toHaveText(fa(100))
    await expect(stat('پیاپی')).toHaveText(fa(3))
    await expect(stat('بیشترین پیاپی')).toHaveText(fa(3))

    // a first-guess win on the third day of a run: the top title, 600 points × 1.2
    await expect(end.locator('.ch-rank b')).toHaveText('پیشگوی دربار')
    await expect(end.locator('.ch-score-total [data-value]')).toHaveAttribute('data-value', '720')
    await expect(end.locator('.ch-score-total')).toContainText(fa(720))
    await expect(end.locator('.ch-score-calc')).toContainText(`${fa(3)} روز پیاپی`)
    // the stage names the answer and every candle still burns
    await expect(page.locator('.ch-whoami')).toHaveText(answer)
    await expect(page.locator('.ch-candle.is-lit')).toHaveCount(6)

    await end.getByRole('button', { name: 'هم‌رسانی نتیجه' }).click()
    await expect.poll(() => shared(page)).toContain('چیستان تاریخ #')
    const text = await shared(page)
    expect(text).toContain(`${fa(1)}/${fa(6)} · ⭐ ${fa(720)}`)
    expect(text).toContain('🟩')
    expect(text).toContain(`${'🕯️'.repeat(6)} · 🔥${fa(3)}`)
    expect(text).not.toContain(answer)
    expect(text.trim().endsWith('/chistan')).toBe(true)

    await expect(page.locator('.ch-archive a[aria-current="page"]')).toHaveClass(/is-won/)
  })

  test('a missed day breaks the streak', async ({ page }) => {
    await page.goto('/chistan')
    const win = { guesses: [{ id: 'x', name: 'x', correct: true, sameDynasty: true, direction: 'same' }], done: true, won: true }
    await progress.set(page, 'chistan', { v: 1, days: { [tehranIso(-3)]: win, [tehranIso(-2)]: win } })
    await page.reload()
    await hydrated(page)
    const stat = (label: string) => page.locator('.ch-stat-grid div', { has: page.locator('dt', { hasText: new RegExp(`^${label}$`) }) }).locator('dd')
    await expect(stat('پیاپی')).toHaveText(fa(0))
    await expect(stat('بیشترین پیاپی')).toHaveText(fa(2))
  })

  test('six misses end the game with an X score', async ({ page, browser }) => {
    const scout = await otherVisitor(browser)
    const answer = await learnAnswer(await scout.newPage())
    await scout.close()

    await captureShare(page)
    await page.goto('/chistan')
    await hydrated(page)
    for (let i = 0; i < 6; i++) {
      const input = page.locator('#ch-q')
      await input.fill('ا')
      const hit = page.locator('#ch-hits [role="option"] button').filter({ hasNot: page.locator('span', { hasText: new RegExp(`^${escapeRe(answer)}$`) }) }).first()
      const before = await page.locator('.ch-guess').count()
      await hit.click()
      await expect(page.locator('.ch-guess')).toHaveCount(before + 1)
    }
    const end = page.locator('.ch-end.is-lost')
    await expect(end).toBeVisible()
    await expect(end.locator('.ch-answer a')).toHaveText(answer)
    await expect(page.locator('#ch-q')).toHaveCount(0)
    await end.getByRole('button', { name: 'هم‌رسانی نتیجه' }).click()
    await expect.poll(() => shared(page)).toContain(`X/${fa(6)}`)
  })

  test('the stage: a veiled medallion, six candles, a riddle voice on each clue, and a prize that shrinks with a miss', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await expect(page.locator('.ch-whoami')).toHaveText('من کیستم؟')
    await expect(page.locator('.ch-candle.is-lit')).toHaveCount(6)
    await expect(page.locator('.ch-ring path.is-on')).toHaveCount(1)
    await expect(page.locator('.ch-veil img')).toHaveCount(0) // no picture while the riddle is open: it would give the answer away
    await expect(page.locator('.ch-clue.is-open .ch-clue-lead')).toHaveCount(1)
    await expect(page.locator('.ch-clue.is-open .ch-level')).toHaveText('بسیار دشوار')
    await expect(page.locator('.ch-clue.is-locked')).toHaveCount(5)
    await expect(page.locator('.ch-prize-n')).toContainText(fa(600))
    await guessFirstHit(page, 'ا')
    if (await page.locator('.ch-end').isVisible()) return // a lucky first guess
    await expect(page.locator('.ch-candle.is-lit')).toHaveCount(5)
    await expect(page.locator('.ch-candle.is-out')).toHaveCount(1)
    await expect(page.locator('.ch-ring path.is-on')).toHaveCount(2)
    await expect(page.locator('.ch-clue.is-fresh')).toHaveCount(1)
    await expect(page.locator('.ch-clue.is-fresh .ch-level')).toHaveText('دشوار')
    await expect(page.locator('.ch-prize-n')).toContainText(fa(500))
    const row = page.locator('.ch-guess').first()
    await expect(row.locator('.ch-heat')).toHaveAttribute('aria-label', /نزدیکی در زمان: (داغ|گرم|خنک|سرد)/)
    await expect(row.locator('.ch-guess-hint')).toContainText(/به قدرت رسیدیم|به قدرت رسیدم/)
    await expect(page.getByText(/سرنخ ۲ گشوده شد/)).toBeAttached()
  })

  test('sound is off until the reader turns it on, and the choice is remembered', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    const btn = page.locator('.ch-sound')
    await expect(btn).toHaveAttribute('aria-pressed', 'false')
    await btn.click()
    await expect(btn).toHaveAttribute('aria-pressed', 'true')
    await expect(btn).toContainText('صدا روشن')
    await page.reload()
    await hydrated(page)
    await expect(page.locator('.ch-sound')).toHaveAttribute('aria-pressed', 'true')
  })

  test('the last candle makes the stage tense; a loss unveils the answer and its licensed picture', async ({ page, browser }) => {
    const scout = await otherVisitor(browser)
    const answer = await learnAnswer(await scout.newPage())
    await scout.close()
    await page.goto('/chistan')
    await hydrated(page)
    for (let i = 0; i < 6; i++) {
      if (i === 5) await expect(page.locator('.ch-wrap.is-tense')).toBeVisible()
      await page.locator('#ch-q').fill('ا')
      const hit = page.locator('#ch-hits [role="option"] button').filter({ hasNot: page.locator('span', { hasText: new RegExp(`^${escapeRe(answer)}$`) }) }).first()
      const before = await page.locator('.ch-guess').count()
      await hit.click()
      await expect(page.locator('.ch-guess')).toHaveCount(before + 1)
    }
    await expect(page.locator('.ch-wrap.is-tense')).toHaveCount(0)
    await expect(page.locator('.ch-end.is-lost .ch-end-line')).toContainText('رازم این بار پنهان ماند')
    await expect(page.locator('.ch-rank')).toHaveCount(0)
    await expect(page.locator('.ch-whoami')).toHaveText(answer)
    const credit = page.locator('.ch-veil .ch-credit a').first()
    if (await credit.count()) {
      expect(await credit.getAttribute('href')).toMatch(/^https:\/\/commons\.wikimedia\.org\//)
      await expect(page.locator('.ch-veil img')).toHaveAttribute('alt', /.+/)
    }
  })

  test('under reduced motion there is no burst and the score shows at once', async ({ page, browser }) => {
    const scout = await otherVisitor(browser)
    const answer = await learnAnswer(await scout.newPage())
    await scout.close()
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/chistan')
    await hydrated(page)
    await guessExact(page, answer)
    await expect(page.locator('.ch-end.is-won')).toBeVisible()
    await expect(page.locator('.ch-burst')).toHaveCount(0)
    await expect(page.locator('.ch-score-total')).toContainText(fa(600))
  })

  test('with motion allowed a win sets off the burst', async ({ page, browser }) => {
    const scout = await otherVisitor(browser)
    const answer = await learnAnswer(await scout.newPage())
    await scout.close()
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/chistan')
    await hydrated(page)
    await guessExact(page, answer)
    await expect(page.locator('.ch-burst span').first()).toBeAttached()
  })
})
