import type { Page } from '@playwright/test'
import { test, expect, hydrated, progress, tehranIso } from './fixtures'
import { findGuessable } from '../src/lib/chistan/pick'
import { FIGURES, guessable, reveal } from '../src/server/daily/chistan'
import { puzzleNumber } from '../src/lib/chistan/game'

/* The day is fixed, not read from the clock: the page's «today» is this Tehran day for every test, so the answer is
 * the same on every run and no run can straddle midnight. The answer comes from the same function the server uses
 * (`figureFor`), not from playing the game to find it out; it is never typed from a name shown on screen. */
const NOW = Date.UTC(2026, 11, 8, 9, 0)
const TODAY = tehranIso(0, NOW)
const ANSWER = reveal(TODAY)
const LIST = guessable()
const POOL = FIGURES.length
const ANSWER_START = LIST.find((g) => g.id === ANSWER.id)!.start
const rulerName = (id: string) => LIST.find((g) => g.id === id)!.name
/** rulers that are not the answer, with a name that finds each of them (the same name for the answer is never used) */
const WRONG = LIST.filter((g) => g.id !== ANSWER.id && findGuessable(LIST, g.name).some((h) => h.id === g.id)).map((g) => g.id)

test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(NOW) })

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

/** Pick a ruler by typing its name and choosing it from the list by its id (names repeat across dynasties). */
async function guessId(page: Page, id: string) {
  const input = page.locator('#ch-q')
  await expect(input).toBeEnabled()
  const before = await page.locator('.ch-guess').count()
  await input.fill(rulerName(id))
  await page.locator(`#ch-h-${id} button`).click()
  await expect(page.locator('.ch-guess')).toHaveCount(before + 1)
}

test.describe('«چیستان تاریخ» daily game', () => {
  test('a wrong guess opens the next clue, gives a direction hint and survives a reload', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await expect(page.locator('.ch-title')).toHaveText('چیستان تاریخ')
    await expect(page.locator('.ch-clue:not(.is-locked)')).toHaveCount(1)
    await expect(page.locator('.ch-left')).toContainText(`${fa(6)} حدس`)
    await guessId(page, WRONG[0])
    const name = rulerName(WRONG[0])
    const row = page.locator('.ch-guess').first()
    await expect(row.locator('.ch-guess-name')).toHaveText(name)
    await expect(row.locator('.ch-guess-hint')).toContainText(/دودمان/)
    await expect(page.locator('.ch-clue:not(.is-locked)')).toHaveCount(2)
    await expect(page.locator('.ch-left')).toContainText(`${fa(5)} حدس`)
    // every open clue names its source
    await expect(page.locator('.ch-clue:not(.is-locked) details.ch-src li').first()).toBeAttached()
    await page.reload()
    await hydrated(page)
    await expect(page.locator('.ch-guess .ch-guess-name').first()).toHaveText(name)
    const saved = await progress.get(page, 'chistan')
    expect(saved.days[TODAY].guesses).toHaveLength(1)
  })

  test('the same guess cannot be picked twice', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await guessId(page, WRONG[0])
    const name = rulerName(WRONG[0])
    await page.locator('#ch-q').fill(name)
    await expect(page.locator(`#ch-h-${WRONG[0]}`)).toHaveCount(0)
  })

  test('the answer is found by typing the name the game later reveals, brackets and all', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await page.locator('#ch-q').fill(ANSWER.name)
    await expect(page.locator(`#ch-h-${ANSWER.id} button`)).toBeVisible()
    await page.locator('#ch-q').fill(ANSWER.name.replace(/[()«»،]/g, ' '))
    await expect(page.locator(`#ch-h-${ANSWER.id} button`)).toBeVisible()
  })

  test('a win extends the streak, updates the stats and shares a spoiler-free text result', async ({ page }) => {
    await captureShare(page)
    await page.goto('/chistan')
    // two earlier daily wins in a row: today's win makes the streak three
    const win = (id: string) => ({ guesses: [{ id, name: id, correct: true, sameDynasty: true, direction: 'same' }], done: true, won: true })
    await progress.set(page, 'chistan', { v: 1, days: { [tehranIso(-2, NOW)]: win('x'), [tehranIso(-1, NOW)]: win('y') } })
    await page.reload()
    await hydrated(page)
    await guessId(page, ANSWER.id)
    const end = page.locator('.ch-end.is-won')
    await expect(end).toBeVisible()
    await expect(end.locator('.ch-end-kicker')).toHaveText(`آفرین! با ${fa(1)} حدس`)
    await expect(end.locator('.ch-answer a')).toHaveText(ANSWER.name)
    expect(await end.locator('.ch-answer a').getAttribute('href')).toMatch(/^\/king\//)
    await expect(end.locator('.ch-grid .ch-tile')).toHaveCount(1)
    await expect(end.locator('.ch-grid .ch-tile.is-right')).toHaveCount(1)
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
    await expect(page.locator('.ch-whoami')).toHaveText(ANSWER.name)
    await expect(page.locator('.ch-candle.is-lit')).toHaveCount(6)

    await end.getByRole('button', { name: 'هم‌رسانی نتیجه' }).click()
    await expect.poll(() => shared(page)).toContain('چیستان تاریخ #')
    const text = await shared(page)
    expect(text).toContain(`${fa(1)}/${fa(6)} · ⭐ ${fa(720)}`)
    expect(text).toContain('🟩')
    expect(text).toContain(`${'🕯️'.repeat(6)} · 🔥${fa(3)}`)
    expect(text).not.toContain(ANSWER.name)
    expect(text.trim().endsWith('/chistan')).toBe(true)

    await expect(page.locator('.ch-archive a[aria-current="page"]')).toHaveClass(/is-won/)
  })

  test('a missed day breaks the streak', async ({ page }) => {
    await page.goto('/chistan')
    const win = { guesses: [{ id: 'x', name: 'x', correct: true, sameDynasty: true, direction: 'same' }], done: true, won: true }
    await progress.set(page, 'chistan', { v: 1, days: { [tehranIso(-3, NOW)]: win, [tehranIso(-2, NOW)]: win } })
    await page.reload()
    await hydrated(page)
    const stat = (label: string) => page.locator('.ch-stat-grid div', { has: page.locator('dt', { hasText: new RegExp(`^${label}$`) }) }).locator('dd')
    await expect(stat('پیاپی')).toHaveText(fa(0))
    await expect(stat('بیشترین پیاپی')).toHaveText(fa(2))
  })

  test('six misses end the game with an X score', async ({ page }) => {
    await captureShare(page)
    await page.goto('/chistan')
    await hydrated(page)
    for (let i = 0; i < 6; i++) {
      await guessId(page, WRONG[i])
    }
    const end = page.locator('.ch-end.is-lost')
    await expect(end).toBeVisible()
    await expect(end.locator('.ch-answer a')).toHaveText(ANSWER.name)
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
    await expect(page.locator('.ch-step.is-locked')).toHaveCount(5)
    await expect(page.locator('.ch-step.is-now .ch-step-n')).toHaveText(fa(1))
    await expect(page.locator('.ch-leaf.is-open')).toHaveCount(1)
    await expect(page.locator('.ch-prize-n')).toContainText(fa(600))
    await guessId(page, WRONG[0])
    await expect(page.locator('.ch-candle.is-lit')).toHaveCount(5)
    await expect(page.locator('.ch-candle.is-out')).toHaveCount(1)
    await expect(page.locator('.ch-ring path.is-on')).toHaveCount(2)
    await expect(page.locator('.ch-leaf.is-open')).toHaveCount(2)
    await expect(page.locator('.ch-step.is-now .ch-step-n')).toHaveText(fa(2))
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

  test('the last candle makes the stage tense; a loss unveils the answer and its licensed picture', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    for (let i = 0; i < 6; i++) {
      if (i === 5) await expect(page.locator('.ch-wrap.is-tense')).toBeVisible()
      await guessId(page, WRONG[i])
    }
    await expect(page.locator('.ch-wrap.is-tense')).toHaveCount(0)
    await expect(page.locator('.ch-end.is-lost .ch-end-line')).toContainText('رازم این بار پنهان ماند')
    await expect(page.locator('.ch-rank')).toHaveCount(0)
    await expect(page.locator('.ch-whoami')).toHaveText(ANSWER.name)
    const credit = page.locator('.ch-veil .ch-credit a').first()
    if (await credit.count()) {
      expect(await credit.getAttribute('href')).toMatch(/^https:\/\/commons\.wikimedia\.org\//)
      await expect(page.locator('.ch-veil img')).toHaveAttribute('alt', /.+/)
    }
  })

  test('under reduced motion there is no burst and the score shows at once', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/chistan')
    await hydrated(page)
    await guessId(page, ANSWER.id)
    await expect(page.locator('.ch-end.is-won')).toBeVisible()
    await expect(page.locator('.ch-burst')).toHaveCount(0)
    await expect(page.locator('.ch-score-total')).toContainText(fa(600))
  })

  test('with motion allowed a win sets off the burst', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'no-preference' })
    await page.goto('/chistan')
    await hydrated(page)
    await guessId(page, ANSWER.id)
    await expect(page.locator('.ch-burst span').first()).toBeAttached()
  })

  test('the newest clue leads; older ones wait under «سرنخ‌های پیشین»', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await expect(page.locator('.ch-clues.is-older')).toHaveCount(0)
    await guessId(page, WRONG[0])
    await guessId(page, WRONG[1])
    await expect(page.locator('.ch-clues:not(.is-older) .ch-clue')).toHaveCount(1)
    await expect(page.locator('.ch-clues:not(.is-older) .ch-clue.is-now .ch-clue-n')).toHaveText(fa(3))
    await expect(page.getByRole('heading', { name: 'سرنخ‌های پیشین' })).toBeVisible()
    await expect(page.locator('.ch-clues.is-older .ch-clue .ch-clue-n')).toHaveText([fa(2), fa(1)])
  })

  test('the strip of time narrows with the hints, and the name box says which rulers they rule out', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await expect(page.locator('.ch-time')).toHaveCount(0)
    // the oldest and the newest ruler that are not the answer: one hint from each side
    const early = LIST.filter((g) => g.start < ANSWER_START && WRONG.includes(g.id))[5]
    const late = [...LIST].reverse().find((g) => g.start > ANSWER_START && WRONG.includes(g.id))!
    await guessId(page, early.id)
    const strip = page.locator('.ch-time')
    await expect(strip.locator('.ch-time-say')).toContainText(`پس از ${early.name}`)
    const inside = (lo: number, hi: number) => LIST.filter((g) => g.start > lo && g.start < hi).length
    await expect(strip.getByTestId('ch-time-left')).toHaveText(`${fa(inside(early.start, Infinity))} فرمانروا در این بازه`)
    await guessId(page, late.id)
    await expect(strip.locator('.ch-time-say')).toContainText(`میان ${early.name} و ${late.name}`)
    await expect(strip.getByTestId('ch-time-left')).toHaveText(`${fa(inside(early.start, late.start))} فرمانروا در این بازه`)
    await expect(strip.locator('.ch-time-bar i')).toHaveCount(2)
    // a ruler who came to power before the first guess is offered, but marked as ruled out
    const out = LIST.find((g) => g.start < early.start && findGuessable(LIST, g.name).some((h) => h.id === g.id))
    if (out) {
      await page.locator('#ch-q').fill(out.name)
      await expect(page.locator(`#ch-h-${out.id}`)).toHaveClass(/is-out/)
      await expect(page.locator(`#ch-h-${out.id} small`)).toContainText('بیرون از بازهٔ زمانی')
    }
    // the answer itself is never marked
    await page.locator('#ch-q').fill(ANSWER.name)
    await expect(page.locator(`#ch-h-${ANSWER.id}`)).not.toHaveClass(/is-out/)
  })

  test('after a win: the seal, the figure with doors to the dossier and the dynasty, the record and the hall', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await guessId(page, WRONG[0])
    await guessId(page, ANSWER.id)
    const end = page.locator('.ch-end.is-won')
    await expect(end.locator('.ch-stamp')).toHaveText('گشوده شد')
    await expect(end.locator('.ch-grid .ch-tile')).toHaveCount(2)
    await expect(end.locator('.ch-candles-left')).toHaveText(`${fa(5)} شمع از ${fa(6)} روشن ماند`)
    await expect(page.locator('.ch-leaf.is-open')).toHaveCount(6)
    const dossier = end.locator('.ch-dossier')
    await expect(dossier.getByRole('link', { name: 'خواندن پرونده' })).toHaveAttribute('href', ANSWER.href)
    await expect(dossier.getByRole('link', { name: ANSWER.dynasty, exact: true })).toHaveAttribute('href', ANSWER.dynastyHref!)
    if (ANSWER.about) await expect(dossier.locator('.ch-about')).toHaveText(ANSWER.about)
    await expect(dossier.locator('.ch-onward a[href="/quiz"]')).toBeVisible()
    // an earlier puzzle is still open: the newest one is offered
    await expect(dossier.locator('.ch-onward a').first()).toHaveAttribute('href', new RegExp(`/chistan\\?d=${tehranIso(-1, NOW)}`))
    // every clue is shown again, in order, and nothing waits to be typed
    await expect(page.locator('.ch-clue .ch-clue-n')).toHaveText([1, 2, 3, 4, 5, 6].map(fa))
    await expect(page.locator('.ch-time')).toHaveCount(0)

    // the record: today's lamp is lit, the treasury holds the points and names the way to the next title
    await expect(page.locator('.ch-week li.is-today')).toHaveClass(/is-won/)
    await expect(page.locator('.ch-treasury b')).toContainText(fa(500))
    await expect(page.locator('.ch-title-now b')).toHaveText('نوآموز')
    await expect(page.locator('.ch-ladder-note')).toHaveText(`تا «راوی» ${fa(100)} امتیاز مانده`)
    await expect(page.getByTestId('ch-keep')).toContainText('روی همین دستگاه')
    // the hall: one golden seal, opening the figure's page
    const hall = page.locator('.ch-hall')
    await expect(hall.locator('.ch-hall-count')).toContainText(`${fa(1)} از ${fa(POOL)}`)
    await expect(hall.locator('.ch-seal-coin')).toHaveCount(1)
    await expect(hall.locator('.ch-seal-coin.is-gold')).toHaveAttribute('href', ANSWER.href)
    await expect(hall.locator('.ch-seal-metal')).toContainText('زرین')
  })

  test('an empty hall says how seals are earned', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await expect(page.locator('.ch-hall .ch-seal-coin')).toHaveCount(0)
    await expect(page.locator('.ch-hall .ch-note')).toContainText('مُهرش اینجا می‌نشیند')
  })

  test('the picture card is saved as a PNG named after the puzzle', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await guessId(page, ANSWER.id)
    const [file] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'کارت تصویری' }).click()])
    expect(file.suggestedFilename()).toBe(`chistan-${puzzleNumber(TODAY)}.png`)
  })

  test('a loss is stamped «در پرده ماند» and still opens the doors onward', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    for (let i = 0; i < 6; i++) await guessId(page, WRONG[i])
    const end = page.locator('.ch-end.is-lost')
    await expect(end.locator('.ch-stamp')).toHaveText('در پرده ماند')
    await expect(end.locator('.ch-grid .ch-tile.is-right')).toHaveCount(0)
    await expect(end.locator('.ch-grid .ch-tile')).toHaveCount(6)
    await expect(end.getByRole('link', { name: 'خواندن پرونده' })).toHaveAttribute('href', ANSWER.href)
    await expect(page.locator('.ch-week li.is-today')).toHaveClass(/is-lost/)
    await expect(page.locator('.ch-hall .ch-seal-coin')).toHaveCount(0)
  })

  test('nothing on the page is drawn with emoji', async ({ page }) => {
    await page.goto('/chistan')
    await hydrated(page)
    await guessId(page, WRONG[0])
    await guessId(page, ANSWER.id)
    await expect(page.locator('.ch-end.is-won')).toBeVisible()
    const text = await page.locator('.ch-wrap').innerText()
    expect(text).not.toMatch(/\p{Extended_Pictographic}/u)
  })
})
