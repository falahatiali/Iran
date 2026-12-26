/* The caravan beside the reader on the pages themselves: the strip under the header on a stop of the reader's path;
 * a seal earned by reading (the end of the text, after a fair time), never by scrolling; the arrival with the next
 * stop and the reason for it; the fire lit by reading (not only by opening the home page); a stop left half-read
 * offered before a new one, and the place the reader left; the invitation for a reader with no path. */
import type { Page } from '@playwright/test'
import { expect, hydrated, progress, test } from './fixtures'

const KEY = 'iiraan-caravan'
// the reader's own calendar day (the browser's zone, which is not the test runner's), `offset` days from today
const dayIn = (page: Page, offset = 0) => page.evaluate((o) => { const d = new Date(Date.now() + o * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }, offset)
const journey = (o: object) => ({ v: 1, path: null, pathAt: 0, startedOn: null, firstStop: null, fire: { v: 1, days: [] }, lastVisit: null, opened: [], camp: 0, sealed: [], ...o })
const local = (page: Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY)

async function asTraveller(page: Page, path: 'kings' | 'roots') {
  await page.goto('/about')
  const [today, yesterday] = [await dayIn(page), await dayIn(page, -1)]
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(journey({ path, pathAt: 1, startedOn: yesterday, firstStop: { answeredOn: yesterday, correct: true, path }, fire: { v: 1, days: [yesterday] }, camp: 1 }))] as const)
  return { today, yesterday }
}

test('on a stop of the path: scrolling to the end earns nothing; reading does, and it is an arrival with the next stop and its reason', async ({ page }) => {
  test.setTimeout(150_000)
  const { today, yesterday } = await asTraveller(page, 'roots')
  await page.goto('/province/isfahan')
  await hydrated(page)
  const strip = page.getByTestId('caravan-strip')
  await expect(strip).toContainText('منزل ۶ از ۷')
  await expect(strip).toContainText('راه شهر و ریشه‌های من')
  await expect(strip.getByRole('link', { name: /تهران/ })).toHaveAttribute('href', '/province/tehran')
  // straight to the end of the page: that is not reading, and no seal is given
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const end = page.getByTestId('caravan-end')
  await expect(end).toHaveAttribute('data-hurried', 'true')
  await expect(end.getByRole('heading')).toHaveText('منزل ۶ از ۷')
  await expect(end).toContainText('مُهر این منزل با خواندن می‌آید')
  await expect(strip).not.toHaveAttribute('data-sealed', 'true')
  expect((await local(page)).sealed).toEqual([])
  // the fire is lit by being here to read: yesterday and today
  await expect.poll(async () => (await local(page)).fire.days).toEqual([yesterday, today])
  // staying with the page for the time its length asks: the seal, and an arrival
  await expect(end).toHaveAttribute('data-arrived', 'true', { timeout: 90_000 })
  await expect(strip).toHaveAttribute('data-sealed', 'true')
  await expect(end.getByRole('heading')).toHaveText('به منزل ۶ رسیدی')
  await expect(end).toContainText('۲ منزل از ۷ منزل')
  await expect(end.getByTestId('caravan-next')).toHaveAttribute('href', '/province/tehran')
  await expect(end.getByTestId('caravan-why')).toContainText('پایتخت امروز')
  await expect(end).toContainText('۲ روز پیوسته در کاروان')
  expect((await local(page)).sealed).toEqual(['/province/isfahan'])
  // the home page agrees: the caravan rests at the new caravanserai
  await page.goto('/')
  await hydrated(page)
  await expect(page.getByTestId('camp-inn').getByRole('link')).toHaveText('اصفهان')
  await expect(page.getByTestId('fire')).toHaveAttribute('data-streak', '2')
  // coming back to the stop is no longer an arrival; the strip can be put away for this sitting
  await page.goto('/province/isfahan')
  await hydrated(page)
  await expect(page.getByTestId('caravan-strip')).toHaveAttribute('data-sealed', 'true')
  await expect(page.getByTestId('caravan-end')).not.toHaveAttribute('data-arrived', 'true')
  await page.getByRole('button', { name: 'بستن نوار کاروان' }).click()
  await expect(page.getByTestId('caravan-strip')).toHaveCount(0)
})

test('a stop left half-read comes first, with the place it was left; a reader with no path is invited on a stop and can set out there', async ({ page }) => {
  await asTraveller(page, 'kings')
  await progress.set(page, 'reading', { v: 1, recent: [], seen: { '/king/shapur-i': { at: Date.now(), pct: 0.3, title: 'شاپور یکم' } } })
  await page.goto('/king/xerxes-i')
  await hydrated(page)
  await expect(page.getByTestId('caravan-strip')).toContainText('کاروان تو')
  const aside = page.getByTestId('caravan-end')
  await expect(aside).toHaveAttribute('data-kind', 'aside')
  await expect(aside.getByRole('heading')).toHaveText('یک منزل نیمه‌خوانده داری')
  await expect(aside.getByTestId('caravan-next')).toHaveAttribute('href', '/king/shapur-i')
  await expect(aside.getByTestId('caravan-next')).toContainText('۳۰٪')
  await expect(aside.getByTestId('caravan-why')).toContainText('اول همین را تمام کن')
  // on the half-read page: one tap goes back to where the reader left it
  await page.goto('/king/shapur-i')
  await hydrated(page)
  await page.getByTestId('caravan-left').click()
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(300)
  await expect(page.getByTestId('caravan-left')).toHaveCount(0)
  // no caravan at all: nothing on an ordinary page, an invitation on a page that is a stop
  await page.goto('/about')
  await page.evaluate((k) => { localStorage.removeItem(k); localStorage.removeItem('iiraan-progress:reading') }, KEY)
  await page.goto('/king/xerxes-i')
  await hydrated(page)
  await expect(page.getByTestId('caravan-end')).toHaveCount(0)
  await page.goto('/king/darius-i')
  await hydrated(page)
  await expect(page.getByTestId('caravan-strip')).toHaveCount(0)
  const invite = page.getByTestId('caravan-end')
  await expect(invite.getByRole('heading')).toHaveText('این صفحه منزل ۲ راه «شاهان و نبردها» است')
  await invite.getByTestId('caravan-join').click()
  await expect(page.getByTestId('caravan-strip')).toContainText('منزل ۲ از ۹')
  await expect(invite.getByTestId('caravan-why')).toContainText('سپاه سورنا')
  const c = await local(page)
  expect(c.path).toBe('kings')
  expect(c.fire.days).toEqual([await dayIn(page)])
})
