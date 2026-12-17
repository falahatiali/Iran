/* «کجای ایران؟» against the production build: today's outline, misses with distance and direction and hints, a win,
 * the record, the card, a friend's link, and an earlier day. */
import { test, expect, hydrated } from './fixtures'
import { isoDate, tehranToday } from '../src/lib/daily/calendar'
import { PROVINCE_ORDER } from '../src/lib/seen/model'
import { distanceKm, guessesOf, resultCode, WHERE_FIRST, whereAnswer, whereDay, whereImagePath, whereProvince } from '../src/lib/where/model'

const now = isoDate(tehranToday())
const today = now < WHERE_FIRST ? WHERE_FIRST : now
const answer = whereAnswer(whereDay(today)!.n)
const far = [...PROVINCE_ORDER].filter((s) => s !== answer).sort((a, b) => distanceKm(b, answer) - distanceKm(a, answer))
const chip = (page: import('@playwright/test').Page, slug: string) => page.getByRole('button', { name: whereProvince(slug).name, exact: true })

test('today: two misses give distance, direction and hints; the right guess ends it and can be shared', async ({ page, request }) => {
  await page.goto('/where')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('کجای ایران؟')
  await expect(page.locator('.wh-outline')).toBeVisible()
  await expect(page.locator('.wh-row.is-empty')).toHaveCount(5)
  await expect(page.locator('.wh-chip')).toHaveCount(31)
  // the page does not name the answer before the end
  await expect(page.locator('.wh-play')).not.toContainText(whereProvince(answer).name)

  await chip(page, far[0]).click()
  await expect(page.locator('.wh-row[data-tone]')).toHaveCount(1)
  await expect(page.locator('.wh-row[data-tone]').first()).toContainText('کیلومتر')
  await expect(page.locator('.wh-hints div')).toHaveCount(1)
  await expect(chip(page, far[0])).toBeDisabled()
  // the filter narrows the list, by province or by its centre
  await page.getByPlaceholder(/نام استان/).fill(whereProvince(far[1]).capital)
  await expect(chip(page, far[1])).toBeVisible()
  await chip(page, far[1]).click()
  await expect(page.locator('.wh-hints div')).toHaveCount(2)
  await expect(page.locator('.wh-status')).toContainText('۳ حدس مانده')

  // a reload keeps the game
  await page.reload()
  await hydrated(page)
  await expect(page.locator('.wh-row[data-tone]')).toHaveCount(2)

  await chip(page, answer).click()
  await expect(page.locator('.wh-status')).toContainText(`آفرین! ${whereProvince(answer).name} بود. ۳ از ۵`)
  await expect(page.locator('.wh-pick')).toHaveCount(0)
  await expect(page.locator('.wh-map path[data-tone="answer"]')).toHaveCount(1)
  await expect(page.locator('.wh-after a.wh-btn')).toHaveAttribute('href', `/province/${answer}`)
  await expect(page.locator('.wh-next')).toBeVisible()
  await expect(page.locator('.wh-stats dd').first()).toHaveText('۱')
  await expect(page.locator('.wh-spread li.is-now')).toHaveCount(1)
  await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
  const code = resultCode(guessesOf(today, [far[0], far[1], answer]))
  expect(code).toMatch(/^[yor]{2}g$/)
  const img = await request.get(whereImagePath(today, code, 'story'))
  expect(img.status()).toBe(200)
  expect(img.headers()['content-type']).toBe('image/png')
  await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)
})

test('a friend opens a shared result: the same day, the squares, and no answer', async ({ page }) => {
  await page.goto(`/where/${today}?r=rog`)
  await hydrated(page)
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', new RegExp(`/card/where/${today}/rog/wide$`))
  await expect(page.locator('.wh-invite')).toContainText('در ۳ حدس پیدا کرد')
  await expect(page.locator('.wh-root')).not.toContainText(`${whereProvince(answer).name} بود`)
  // five misses: the game ends and says what it was
  for (const s of far.slice(0, 5)) await chip(page, s).click()
  await expect(page.locator('.wh-status')).toContainText(`این بار نشد. ${whereProvince(answer).name} بود.`)
  await expect(page.locator('.wh-hints div')).toHaveCount(4)
})

test('what is not a day or a card is refused', async ({ page, request }) => {
  expect((await page.goto('/where/2020-01-01'))?.status()).toBe(404)
  expect((await page.goto('/where/nope'))?.status()).toBe(404)
  for (const bad of [`/card/where/${today}/gg/post`, `/card/where/${today}/rog/huge`, '/card/where/2020-01-01/g/post', '/card/where/2099-01-01/new/post'])
    expect((await request.get(bad)).status(), bad).toBe(404)
  expect((await request.get(`/card/where/${today}/new/wide`)).status()).toBe(200)
  // a day that has not come shows no puzzle
  await page.goto('/where/2099-01-01')
  await hydrated(page)
  await expect(page.getByText('این معما هنوز نیامده است.')).toBeVisible()
  await expect(page.locator('.wh-outline')).toHaveCount(0)
})
