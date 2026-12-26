/* The caravan beside the reader on the pages themselves: the strip under the header on a stop of the reader's path,
 * the seal earned half-way down, the arrival at the end of the page with the next stop, the fire lit by reading (not
 * only by opening the home page), the road pointed to from other pages, and the invitation for a reader with no path. */
import { expect, hydrated, progress, test } from './fixtures'

const KEY = 'iiraan-caravan'
const day = (offset = 0) => { const d = new Date(Date.now() + offset * 86_400_000); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}` }
const journey = (o: object) => ({ v: 1, path: null, pathAt: 0, startedOn: null, firstStop: null, fire: { v: 1, days: [] }, lastVisit: null, opened: [], camp: 0, ...o })
const local = (page: import('@playwright/test').Page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? 'null'), KEY)

async function asTraveller(page: import('@playwright/test').Page) {
  await page.goto('/about')
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [KEY, JSON.stringify(journey({ path: 'kings', pathAt: 1, startedOn: day(-1), firstStop: { answeredOn: day(-1), correct: true, path: 'kings' }, fire: { v: 1, days: [day(-1)] }, camp: 1 }))] as const)
}

test('on a stop of the path: the strip, the seal half-way down, the arrival with the next stop, and the fire lit by reading', async ({ page }) => {
  await asTraveller(page)
  await page.goto('/king/darius-i')
  await hydrated(page)
  const strip = page.getByTestId('caravan-strip')
  await expect(strip).toContainText('منزل ۲ از ۹')
  await expect(strip).toContainText('راه شاهان و نبردها')
  await expect(strip).not.toHaveAttribute('data-sealed', 'true')
  await expect(strip.getByRole('link', { name: /نبرد حران/ })).toHaveAttribute('href', '/battle/carrhae')
  // reading on: the seal is earned half-way down the page, and it is an arrival
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  await expect(strip).toHaveAttribute('data-sealed', 'true')
  const end = page.getByTestId('caravan-end')
  await expect(end).toHaveAttribute('data-arrived', 'true')
  await expect(end.getByRole('heading')).toHaveText('به منزل ۲ رسیدی')
  await expect(end).toContainText('۲ منزل از ۹ منزل')
  await expect(end.getByTestId('caravan-next')).toHaveAttribute('href', '/battle/carrhae')
  // the fire: yesterday and today, lit here and not on the home page
  await expect.poll(async () => (await local(page)).fire.days).toEqual([day(-1), day()])
  await expect(end).toContainText('۲ روز پیوسته در کاروان')
  await expect.poll(async () => (await progress.get(page, 'reading'))?.seen?.['/king/darius-i']?.pct ?? 0).toBeGreaterThanOrEqual(0.5)
  // the home page agrees: a new caravanserai, and the next stop
  await page.goto('/')
  await hydrated(page)
  await expect(page.getByTestId('camp-inn').getByRole('link')).toHaveText('داریوش بزرگ')
  await expect(page.getByTestId('fire')).toHaveAttribute('data-streak', '2')
  // coming back to the stop is no longer an arrival; the strip can be put away for this sitting
  await page.goto('/king/darius-i')
  await hydrated(page)
  await expect(page.getByTestId('caravan-strip')).toHaveAttribute('data-sealed', 'true')
  await expect(page.getByTestId('caravan-end')).not.toHaveAttribute('data-arrived', 'true')
  await page.getByRole('button', { name: 'بستن نوار کاروان' }).click()
  await expect(page.getByTestId('caravan-strip')).toHaveCount(0)
})

test('another reading page points back to the road; a reader with no path is invited on a stop and can set out there', async ({ page }) => {
  await asTraveller(page)
  await page.goto('/king/xerxes-i')
  await hydrated(page)
  await expect(page.getByTestId('caravan-strip')).toContainText('کاروان تو')
  const aside = page.getByTestId('caravan-end')
  await expect(aside).toHaveAttribute('data-kind', 'aside')
  await expect(aside.getByTestId('caravan-next')).toHaveAttribute('href', '/king/darius-i')
  // no caravan at all: nothing on an ordinary page, an invitation on a page that is a stop
  await page.evaluate((k) => localStorage.removeItem(k), KEY)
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
  const c = await local(page)
  expect(c.path).toBe('kings')
  expect(c.fire.days).toEqual([day()])
})
