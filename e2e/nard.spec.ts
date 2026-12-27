/* «تخته‌نرد»: the story and the standings are open to all; a table asks for an account; a game against the computer
 * can be played and given up; a link opens the same table for a friend, who takes the second seat while a third
 * visitor only watches. */
import type { Page } from '@playwright/test'
import { asNewVisitor, dismissConsent, expect, registerAndVerify, test, unique } from './accounts'
import { hydrated, otherVisitor } from './fixtures'

const password = 'bozorgmehr-dice-91-board'

/** play whatever turn is on offer: throw if it is time to, else take the first allowed step from the keyboard list */
async function playOne(page: Page): Promise<boolean> {
  const roll = page.locator('.nd-controls .is-pulse')
  if (await roll.isVisible().catch(() => false)) { await roll.click(); return true }
  const step = page.locator('.nd-sr button').first()
  if (await step.count()) { await step.focus(); await page.keyboard.press('Enter'); return true }
  return false
}

test('the landing page tells the story, shows the standings, and asks a guest to sign in before playing', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games/nard')
  await dismissConsent(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('تخته‌نرد آنلاین')
  await expect(page.getByRole('heading', { name: 'بازیِ بزرگمهر' })).toBeVisible()
  await expect(page.getByText('خوانش این سایت')).toBeVisible()
  await expect(page.getByRole('link', { name: 'Antonio Panaino، دانشنامهٔ ایرانیکا' }).first()).toBeVisible()
  await expect(page.getByText('هنوز کسی بازی نکرده. نخستین باش.').first()).toBeVisible()
  await expect(page.locator('.nd-modes')).toHaveCount(0)
  await expect(page.locator('.nd-door input[type=email]')).toBeVisible()
})

test('a table link asks a guest to sign in and says what it is', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games/nard/abcdefgh')
  await hydrated(page)
  await expect(page.getByRole('heading', { name: 'به میز نرد دعوت شده‌ای' })).toBeVisible()
  await expect(page.locator('.nd-board')).toHaveCount(0)
})

test('a new table first decides who starts: each player throws a die, the board is the standard layout, then the game begins', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('nardopen'), password, 'بازیکن آزمون')
  await page.goto('/games/nard')
  await hydrated(page)
  await page.locator('.nd-modes .nd-card').nth(2).getByRole('button', { name: 'شروع' }).click()
  await expect(page).toHaveURL(/\/games\/nard\/[a-z0-9]{6,12}$/)
  // the heading and the two dice, one for each player
  await expect(page.locator('.nd-open h2')).toHaveText('تعیین بازیکن اول')
  await expect(page.locator('.nd-status')).toContainText('تعیین بازیکن اول')
  await expect(page.locator('.nd-open-one')).toHaveCount(2)
  // nothing has been played yet: both sides at 167 pips, 15 checkers each, no move to take
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
  await expect(page.locator('.nd-strip-n b').filter({ hasText: '۱۶۷' })).toHaveCount(2)
  await expect(page.locator('.nd-sr')).toHaveCount(0)
  // then the opening is over and the game begins
  await expect(page.locator('.nd-open')).toHaveCount(0, { timeout: 20_000 })
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
})

test('«غلط کردم» puts the last checker back exactly where it stood', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('nardundo'), password, 'بازیکن آزمون')
  await page.goto('/games/nard')
  await hydrated(page)
  await page.locator('.nd-modes .nd-card').nth(2).getByRole('button', { name: 'شروع' }).click()
  await expect(page.locator('.nd-board')).toBeVisible()
  const layout = () => page.locator('.nd-board .nd-chk').evaluateAll((els) => els.map((e) => (e as SVGElement).style.transform).sort().join('|'))
  // wait for the opening, then for our turn
  await expect(page.locator('.nd-open')).toHaveCount(0, { timeout: 25_000 })
  await expect.poll(async () => {
    if (await page.locator('.nd-undo').isEnabled().catch(() => false)) return true
    await playOne(page)
    return page.locator('.nd-undo').isEnabled().catch(() => false)
  }, { timeout: 25_000, intervals: [200, 350, 500] }).toBe(true)
  const after = await layout()
  await page.locator('.nd-undo').click()
  await expect.poll(layout, { timeout: 10_000 }).not.toBe(after)
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
  // what the page shows after the step back is what a fresh look at the server's board shows: nothing scrambled
  const settled = await layout()
  await page.reload()
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
  // (a look in the table's first turns shows the opening again, so give its moves time to be played)
  await expect.poll(layout, { timeout: 40_000 }).toBe(settled)
})

test('a reader plays the computer, moves from the keyboard list, and gives the game up', async ({ page }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('nard'), password, 'بازیکن آزمون')
  await page.goto('/games/nard')
  await hydrated(page)
  await expect(page.locator('.nd-modes')).toBeVisible()
  await page.locator('.nd-levels label', { hasText: 'تازه‌کار' }).click()
  await page.locator('.nd-modes .nd-card').nth(2).getByRole('button', { name: 'شروع' }).click()
  await expect(page).toHaveURL(/\/games\/nard\/[a-z0-9]{6,12}$/)
  await expect(page.locator('.nd-board')).toBeVisible()
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
  // a few turns: the page throws, the reader moves, the computer answers
  let played = 0
  await expect.poll(async () => {
    if (await playOne(page)) played++
    return played
  }, { timeout: 25_000, intervals: [200, 350, 450] }).toBeGreaterThanOrEqual(4)
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
  // a second look at the same address is the same table
  const url = page.url()
  await page.reload()
  await expect(page.locator('.nd-open')).toHaveCount(0, { timeout: 20_000 })
  await expect(page.locator('.nd-board .nd-chk')).toHaveCount(30)
  expect(page.url()).toBe(url)
  // giving up needs a second tap, and ends the game with a result
  await page.getByRole('button', { name: 'واگذار می‌کنم' }).click()
  await page.getByRole('button', { name: 'بله، واگذار' }).click()
  await expect(page.locator('.nd-result')).toBeVisible()
  await expect(page.getByRole('link', { name: 'بازی تازه' })).toBeVisible()
})

test('a link opens the same table for a friend; a third visitor only watches', async ({ page, browser }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('nard-a'), password, 'آرش')
  await page.goto('/games/nard')
  await hydrated(page)
  await page.getByRole('button', { name: 'نشانی بساز' }).click()
  await expect(page).toHaveURL(/\/games\/nard\/[a-z0-9]{6,12}$/)
  await expect(page.getByText('منتظر دوستت هستیم')).toBeVisible()
  const link = await page.locator('.nd-share input').first().inputValue()

  const friend = await otherVisitor(browser)
  const pb = await friend.newPage()
  await asNewVisitor(pb)
  await registerAndVerify(pb, unique('nard-b'), password, 'بهار')
  await pb.goto(link)
  await expect(pb.locator('.nd-board')).toBeVisible()
  await expect(pb.getByText('منتظر دوستت هستیم')).toHaveCount(0)
  // the creator's page notices on its own, without a reload
  await expect(page.getByText('منتظر دوستت هستیم')).toHaveCount(0, { timeout: 15_000 })
  await expect(page.locator('.nd-strip').first()).toContainText('بهار')
  await expect(pb.locator('.nd-strip').first()).toContainText('آرش')

  const watcher = await otherVisitor(browser)
  const pc = await watcher.newPage()
  await asNewVisitor(pc)
  await registerAndVerify(pc, unique('nard-c'), password, 'کاوه')
  await pc.goto(link)
  await expect(pc.getByText('تو این بازی را تماشا می‌کنی.')).toBeVisible()
  await expect(pc.locator('.nd-sr button')).toHaveCount(0)
  await friend.close(); await watcher.close()
})

/** play dice from the keyboard list until every die that can be played is played (the turn is not handed over) */
async function playDice(page: Page): Promise<void> {
  const end = page.getByRole('button', { name: /اتمام حرکت/ })
  await expect.poll(async () => {
    if (await end.isEnabled()) return true
    const step = page.locator('.nd-sr button').first()
    if (await step.count()) { await step.focus(); await page.keyboard.press('Enter') }
    return end.isEnabled()
  }, { timeout: 15_000, intervals: [200, 350, 450] }).toBe(true)
}

test('a turn is the player\'s until «اتمام حرکت»: «غلط کردم» takes a step back, and then the other is told it is their turn', async ({ page, browser }) => {
  await asNewVisitor(page)
  await registerAndVerify(page, unique('nard-d'), password, 'علی')
  await page.goto('/games/nard')
  await hydrated(page)
  await page.getByRole('button', { name: 'نشانی بساز' }).click()
  await expect(page.getByText('منتظر دوستت هستیم')).toBeVisible()
  const link = await page.locator('.nd-share input').first().inputValue()
  const friend = await otherVisitor(browser)
  const pb = await friend.newPage()
  await asNewVisitor(pb)
  await registerAndVerify(pb, unique('nard-e'), password, 'سعید')
  await pb.goto(link)
  await expect(pb.locator('.nd-board')).toBeVisible()

  // wait for the opening die roll to settle before checking whose turn it is
  for (const p of [page, pb]) {
    await expect(p.locator('.nd-open')).toHaveCount(0, { timeout: 25_000 })
    await expect(p.locator('.nd-strip[data-seat="0"]')).toContainText('علی')
    await expect(p.locator('.nd-strip[data-seat="0"]')).toContainText('مهرهٔ سفید')
    await expect(p.locator('.nd-strip[data-seat="1"]')).toContainText('سعید')
    await expect(p.locator('.nd-strip[data-seat="1"]')).toContainText('مهرهٔ قرمز')
    await expect(p.locator('.nd-strip.is-turn')).toContainText('دستِ اول')
    await expect(p.getByTestId('nard-turn')).toHaveCount(1)
  }
  const first = (await page.getByTestId('nard-turn').textContent()) === 'نوبت توئه'
  const [cur, oth] = first ? [page, pb] : [pb, page]
  await expect(cur.getByTestId('nard-turn')).toHaveText('نوبت توئه')
  await expect(oth.getByTestId('nard-turn')).toHaveText('نوبت حریفه')
  const undo = cur.getByRole('button', { name: /غلط کردم/ })
  const end = cur.getByRole('button', { name: /اتمام حرکت/ })
  await expect(undo).toBeDisabled()
  await expect(end).toBeDisabled()

  // both dice played: the turn is still theirs, and the other player cannot throw
  await playDice(cur)
  await expect(undo).toBeEnabled()
  await expect(oth.getByTestId('nard-turn')).toHaveText('نوبت حریفه')
  await expect(oth.getByRole('button', { name: 'تاس بریز' })).toHaveCount(0)
  // a step back: the die is in the hand again, so the turn cannot be ended, and nothing is played for them
  const undone = cur.waitForResponse((r) => r.request().method() === 'POST' && r.url().includes('/_serverFn/'))
  await undo.click()
  await undone
  await expect(end).toBeDisabled()
  await expect(cur.locator('.nd-sr button').first()).toBeAttached()
  await expect(oth.getByTestId('nard-turn')).toHaveText('نوبت حریفه')
  // played again and ended: now the other is told
  await playDice(cur)
  await end.click()
  await expect(oth.getByTestId('nard-turn')).toHaveText('نوبت توئه', { timeout: 15_000 })
  await expect(oth.locator('.nd-status')).toContainText('سعید ← نوبت توئه'.replace('سعید', first ? 'سعید' : 'علی'))
  await expect(oth.getByRole('button', { name: 'تاس بریز' })).toBeEnabled()
  await expect(oth.locator('.nd-strip.is-turn')).toContainText('دستِ اول')
  await expect(cur.getByTestId('nard-turn')).toHaveText('نوبت حریفه')
  await expect(undo).toBeDisabled()
  await expect(cur.locator('.nd-board .nd-chk')).toHaveCount(30)
  await friend.close()
})

test('the home page shows «بازی‌های باستان» and leads to the game', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/')
  await dismissConsent(page)
  const card = page.getByTestId('games-teaser')
  await expect(card).toBeVisible()
  await expect(card.getByRole('heading', { level: 2 })).toHaveText('تخته‌نرد')
  await expect(card.getByRole('link', { name: 'گنج‌نامه' })).toHaveAttribute('href', '/ganjnameh')
  await card.locator('.gmt-main').click()
  await expect(page).toHaveURL(/\/games\/nard$/)
})

test('the games hub lists every game and the Sasanian page leads to nard', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games')
  await dismissConsent(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('بازی‌های باستان')
  await expect(page.getByRole('link', { name: /گنج‌نامه/ }).first()).toHaveAttribute('href', '/ganjnameh')
  await expect(page.getByRole('heading', { level: 2, name: 'تخته‌نرد' })).toBeVisible()
  await page.goto('/dynasty/sasanians')
  const door = page.getByTestId('nard-door')
  await expect(door).toBeVisible()
  await door.locator('.gmt-main').click()
  await expect(page).toHaveURL(/\/games\/nard$/)
})
