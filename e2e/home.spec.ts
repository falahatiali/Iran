/* The home page in both modes: a first visit (hero → three ways in → first stop → answer → stamp → fire → the road) and a
 * returning traveller («امروز در کاروان»: greeting, fire, continue, riddle, what is new, seals), plus the fallbacks
 * (no storage, reduced motion, 360px), the test panel and the weight budget. Days are the browser's local days. */
import { PATHS } from '../src/lib/home/caravanPaths'
import { expect, hydrated, progress, test } from './fixtures'
import type { Page } from '@playwright/test'

const CARAVAN = 'iiraan-caravan'
const isPhone = (testInfo: { project: { name: string } }) => testInfo.project.name === 'mobile'

/** the browser's local day, `offset` days from today, as YYYY-MM-DD */
const localIso = (page: Page, offset = 0) => page.evaluate((o) => {
  const d = new Date(); d.setDate(d.getDate() + o)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}, offset)

/** a returning traveller on the kings path whose fire has `run` days ending `endOffset` days from today */
async function seedReturning(page: Page, run: number, endOffset: number) {
  await page.goto('/about')
  const today = await localIso(page)
  const days: string[] = []
  for (let i = run - 1; i >= 0; i--) days.push(await localIso(page, endOffset - i))
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [CARAVAN, JSON.stringify({ v: 1, path: 'kings', startedOn: days[0] ?? today, firstStop: { answeredOn: days[0] ?? today, correct: true }, fire: { v: 1, days }, lastVisit: null, opened: [] })] as const)
}

test('first visit: hero, three ways in, a first stop told and answered, the first stamp, the fire lit', async ({ page }, testInfo) => {
  await page.goto('/')
  await hydrated(page)
  const hero = page.locator('.hm-hero')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('پنج هزار سال تاریخ ایران، روزی پنج دقیقه')
  await expect(hero.getByRole('link', { name: 'سفرت را آغاز کن' })).toHaveAttribute('href', '#hm-choose')
  await expect(hero).toContainText('مسافر کاروانی شو که از شوش راه افتاده است. هر روز یک منزل، یک داستان، یک مُهر.')
  // the photo behind the words is credited on the hero itself, and the cuneiform line says what it is
  await expect(hero.locator('.hm-hero-photo img')).toHaveAttribute('src', '/media/home/apadana-1200.webp')
  await expect(hero.locator('.hm-hero-credit')).toContainText('پلکان آپادانا')
  await expect(hero.locator('.hm-hero-credit')).toContainText('CC BY-SA 3.0')
  await expect(hero).toContainText('کتیبهٔ CMa، پاسارگاد')
  if (isPhone(testInfo)) {
    // the hero fills the first screen: the choice starts below the fold
    const vp = page.viewportSize()!
    const hb = (await hero.boundingBox())!
    expect(hb.y + hb.height).toBeGreaterThanOrEqual(vp.height - 64 - 60)
  }
  await expect(page.getByRole('heading', { name: 'سفرت را از کجا آغاز کنیم؟' })).toBeVisible()
  const cards = page.locator('.hm-path')
  await expect(cards.locator('.hm-path-title')).toHaveText(['شاهان و نبردها', 'شاهنامه و شعر', 'شهر و ریشه‌های من'])
  await expect(cards.locator('.hm-path-tag')).toHaveText(['از کوروش تا نادر', 'از فردوسی تا حافظ', 'تاریخ زادگاهت را ببین'])
  for (const c of await cards.all()) expect((await c.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  const [a, b] = [(await cards.nth(0).boundingBox())!, (await cards.nth(1).boundingBox())!]
  if (isPhone(testInfo)) expect(b.y).toBeGreaterThan(a.y + a.height - 1) // stacked
  else expect(Math.abs(a.y - b.y)).toBeLessThan(2) // side by side

  await cards.nth(0).click()
  await expect(cards.nth(0)).toHaveAttribute('aria-pressed', 'true')
  await expect.poll(() => cards.nth(1).evaluate((el) => +getComputedStyle(el).opacity)).toBeLessThan(0.6)
  const stop = page.getByTestId('first-stop')
  await expect(stop.getByText('نخستین منزل تو')).toBeVisible()
  await expect(stop.locator('.hm-story p')).toHaveCount(PATHS.kings.first.story.length)
  await expect(stop.getByRole('img', { name: 'دروازهٔ شهر بابل' })).toBeVisible()
  await stop.getByText('منابع این منزل').click()
  await expect(stop.locator('.hm-sources li')).toHaveCount(PATHS.kings.first.sources.length)
  // a half-way choice is remembered, but the reader is not "returning" yet
  expect((await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), CARAVAN)).path).toBe('kings')

  // a wrong answer: told kindly, with the right one
  const q = PATHS.kings.first.question
  const wrong = q.options.findIndex((_, i) => i !== q.answer)
  await stop.getByRole('button', { name: q.options[wrong], exact: true }).click()
  const done = page.getByTestId('first-stop-done')
  // the caravan comes to its first caravanserai, named after the stop
  await expect(page.getByTestId('first-arrival')).toContainText('کاروان تو به نخستین کاروانسرا رسید')
  await expect(page.getByTestId('first-arrival')).toContainText(PATHS.kings.first.title)
  await expect(done.locator('.hm-verdict')).toContainText(`پاسخ درست «${q.options[q.answer]}» است`)
  await expect(done.getByText('نخستین مُهر تو')).toBeVisible()
  await expect(done.getByRole('img', { name: /مُهر طلایی/ })).toBeVisible()
  await expect(done.getByRole('img', { name: /آتشدان/ })).toBeVisible()
  await expect(done).toContainText('آتش سفرت روشن شد. فردا برگرد تا شعله‌اش بزرگ‌تر شود.')
  // the caravan's next stop waits for tomorrow, but the reader is never left at a locked door
  await expect(done).toContainText('منزل بعدی این راه فردا باز می‌شود.')
  await expect(done.getByRole('link', { name: 'حالا راه شاهی را ببین' })).toHaveAttribute('href', '#road')
  // the answer cannot be changed
  await expect(stop.getByRole('button', { name: q.options[q.answer], exact: true })).toBeDisabled()

  const saved = await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!), CARAVAN)
  const today = await localIso(page)
  expect(saved.firstStop).toEqual({ answeredOn: today, correct: false, path: 'kings', byReading: true })
  expect(saved.fire.days).toEqual([today])
  // a real passport stamp, announced at the bottom, one toast at a time
  await expect.poll(async () => Object.keys((await progress.get(page, 'passport'))?.stamps ?? {})).toContain('caravan')
  const toast = page.getByTestId('passport-toasts').locator('.pp-toast')
  await expect(toast.first()).toBeVisible()
  await expect(toast).toHaveCount(1)
  const tb = (await toast.first().boundingBox())!
  const vp = page.viewportSize()!
  expect(tb.y).toBeGreaterThan(vp.height / 2)
  if (isPhone(testInfo)) expect(tb.y + tb.height).toBeLessThanOrEqual((await page.locator('.ih-bottom').boundingBox())!.y)

  // the next visit is a returning one
  await page.reload()
  await hydrated(page)
  await expect(page.getByTestId('home-returning')).toBeVisible()
  await expect(page.getByTestId('home-new')).toHaveCount(0)
})

test('first visit: a right answer is praised', async ({ page }) => {
  await page.goto('/')
  await hydrated(page)
  await page.locator('.hm-path[data-path="roots"]').click()
  const q = PATHS.roots.first.question
  await page.getByTestId('first-stop').getByRole('button', { name: q.options[q.answer], exact: true }).click()
  await expect(page.getByTestId('first-stop-done').locator('.hm-verdict')).toContainText('آفرین!')
})

test('returning: greeting by the hour, the fire grown by one, continue, riddle, what is new, the seals', async ({ page }) => {
  await seedReturning(page, 4, -1)
  await page.goto('/', { waitUntil: 'domcontentloaded' })
  // marked before the first paint, so the welcome never flashes
  expect(await page.evaluate(() => document.documentElement.dataset.visitor)).toBe('returning')
  await hydrated(page)
  const ret = page.getByTestId('home-returning')
  // the hero is the same for every reader; only its first button now leads to «امروز در کاروان»
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('پنج هزار سال تاریخ ایران، روزی پنج دقیقه')
  await expect(page.locator('.hm-hero .hm-hero-photo img')).toBeVisible()
  await expect(page.locator('.hm-hero').getByRole('link', { name: 'سفرت را ادامه بده' })).toHaveAttribute('href', '#hm-today')
  await expect(page.locator('#hm-today')).toBeVisible()
  await expect(ret.getByRole('heading', { level: 2, name: /مسافر$/ })).toHaveText(/^(صبح|عصر|شب) بخیر، مسافر$/)
  const hour = await page.evaluate(() => new Date().getHours())
  await expect(ret.getByRole('heading', { level: 2, name: /مسافر$/ })).toHaveText(hour >= 4 && hour < 12 ? 'صبح بخیر، مسافر' : hour >= 12 && hour < 19 ? 'عصر بخیر، مسافر' : 'شب بخیر، مسافر')
  const fire = page.getByTestId('fire')
  await expect(fire).toHaveAttribute('data-streak', '5')
  await expect(fire).toContainText('۵ روز پیوسته در کاروان')
  await expect(fire.locator('svg')).toHaveAttribute('data-change', 'grew')
  await expect(fire).not.toContainText('کم‌سو')
  // the camp: the caravanserai where the caravan rests (a first arrival is announced), the week's lamps, the next flame
  const inn = page.getByTestId('camp-inn')
  await expect(inn).toContainText('به کاروانسرای تازه رسیدی')
  await expect(inn.getByRole('link', { name: 'کوروش بزرگ' })).toHaveAttribute('href', '/king/cyrus-ii')
  await expect(ret).toHaveAttribute('data-arrived', 'true')
  const week = page.getByTestId('camp-week').locator('li')
  await expect(week).toHaveCount(7)
  // four days before today and today itself are lit; the last lamp is today's
  await expect(page.getByTestId('camp-week').locator('li[data-lit]')).toHaveCount(5)
  await expect(week.last()).toHaveAttribute('data-today', 'true')
  await expect(week.last()).toHaveAttribute('aria-label', 'امروز: در کاروان بودی')
  await expect(page.getByTestId('next-flame')).toHaveText('۳ روز دیگر بیا تا شعله‌ات یک پله بلندتر شود.')
  // the scene is decoration: hidden from assistive technology, and it never widens the page
  await expect(ret.locator('.cv-scene')).toHaveAttribute('aria-hidden', 'true')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  // «راه تو»: the next stop and the path on one board; then two rooms, the riddle's invitation and what is new
  const cont = page.getByTestId('continue-card')
  await expect(cont.locator('.hm-kicker').first()).toHaveText('از همان‌جا ادامه بده')
  await expect(cont).toContainText(`منزل ۲ از ${'۹'} در مسیر شاهان و نبردها`)
  await expect(cont.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '1')
  await expect(cont.getByRole('link', { name: /ادامه بده: داریوش بزرگ/ })).toHaveAttribute('href', '/king/darius-i')
  await expect(cont.locator('.hm-stamp')).toHaveCount(PATHS.kings.stops.length)
  await expect(ret.locator('.cv-rooms > article .hm-kicker')).toHaveText([/^چیستان امروز/, 'تازه از آخرین بازدید تو'])
  // the riddle is an invitation here, not the game: the first clue and one door to /chistan
  const ch = page.getByTestId('home-chistan')
  await expect(ch).toContainText('من کیستم؟')
  await expect(ch.locator('.cv-clue')).not.toBeEmpty()
  await expect(ch.getByRole('button')).toHaveCount(0)
  await expect(ch.getByRole('link', { name: 'حدس بزن' })).toHaveAttribute('href', '/chistan')
  await page.reload()
  await hydrated(page)
  // a second visit the same day changes nothing: the same fire, and the same caravanserai is no longer an arrival
  await expect(page.getByTestId('fire')).toHaveAttribute('data-streak', '5')
  await expect(page.getByTestId('camp-inn')).toContainText(`اتراق در منزل ۱ از ${'۹'}`)
  await expect(page.getByTestId('home-returning')).not.toHaveAttribute('data-arrived', 'true')
  await expect(page.getByTestId('fresh-card').locator('li').first()).toBeVisible()
  // the seals: the first gold, the rest dashed; a tap names the stop
  const stamps = page.locator('.hm-stamp')
  await expect(stamps).toHaveCount(PATHS.kings.stops.length)
  await expect(stamps.first()).toHaveClass(/is-on/)
  await expect(stamps.nth(1)).not.toHaveClass(/is-on/)
  await stamps.nth(2).click()
  await expect(page.locator('.hm-strip-name')).toContainText('نبرد حران')
  // the camel waits at the next stop, and only there
  await expect(page.locator('.hm-strip-row li[data-next]')).toHaveCount(1)
  await expect(page.locator('.hm-strip-row li[data-next] .hm-stamp')).toHaveAccessibleName(/^منزل ۲: داریوش بزرگ/)
  // told plainly where the journey is kept; an account is offered, never required
  const kept = page.getByTestId('camp-kept')
  await expect(kept).toContainText('سفرت در همین مرورگر نگه داشته می‌شود و حسابی لازم ندارد.')
  await expect(kept.getByRole('link', { name: 'وارد حساب شو' })).toHaveAttribute('href', '/account/login')
  await expect(page.getByTestId('today-leaf')).toBeVisible()
})

test('a step forward: a stop read since the last visit brings the caravan to a new caravanserai, announced once', async ({ page }) => {
  await seedReturning(page, 2, 0)
  await page.goto('/')
  await hydrated(page)
  // the first visit settles the caravan at the first stop
  await expect(page.getByTestId('camp-inn').getByRole('link')).toHaveText('کوروش بزرگ')
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).camp, CARAVAN)).toBe(1)
  // the reader goes on and reads the next two stops of the path
  await progress.set(page, 'reading', { v: 1, recent: [], seen: { '/king/darius-i': { at: 1, pct: 0.9 }, '/battle/carrhae': { at: 2, pct: 0.5 } } })
  await page.reload()
  await hydrated(page)
  const inn = page.getByTestId('camp-inn')
  await expect(inn).toContainText('به کاروانسرای تازه رسیدی')
  await expect(inn.getByRole('link', { name: 'نبرد حران' })).toHaveAttribute('href', '/battle/carrhae')
  await expect(page.getByTestId('home-returning')).toHaveAttribute('data-arrived', 'true')
  await expect(page.locator('.hm-stamp.is-on')).toHaveCount(3)
  await expect(page.locator('.cv-niche[data-lit]')).toHaveCount(3)
  await expect(page.getByTestId('continue-card').getByRole('link', { name: /ادامه بده: شاپور یکم/ })).toHaveAttribute('href', '/king/shapur-i')
  // coming back to the same place is a rest, not an arrival
  await page.reload()
  await hydrated(page)
  await expect(page.getByTestId('camp-inn')).toContainText(`اتراق در منزل ۳ از ${'۹'}`)
  await expect(page.getByTestId('home-returning')).not.toHaveAttribute('data-arrived', 'true')
})

test('the end of a path: the last caravanserai, and the next path is chosen there and begins at its own first stop', async ({ page }) => {
  await page.goto('/about')
  const today = await localIso(page)
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [CARAVAN, JSON.stringify({ v: 1, path: 'kings', pathAt: 1, startedOn: today, firstStop: { answeredOn: today, correct: true, path: 'kings' }, fire: { v: 1, days: [today] }, lastVisit: null, opened: [], camp: 0 })] as const)
  await progress.set(page, 'reading', { v: 1, recent: [], seen: Object.fromEntries(PATHS.kings.stops.slice(1).map((s, i) => [s.href, { at: i + 1, pct: 0.9 }])) })
  await page.goto('/')
  await hydrated(page)
  await expect(page.locator('.hm-stamp.is-on')).toHaveCount(PATHS.kings.stops.length)
  await expect(page.locator('.hm-strip-row li[data-next]')).toHaveCount(0)
  await expect(page.locator('.cv-niche[data-lit]')).toHaveCount(8)
  await expect(page.getByTestId('camp-inn').getByRole('link')).toHaveText('نادرشاه')
  const done = page.getByTestId('path-done')
  await expect(done).toContainText('کاروان به آخرین کاروانسرا رسیده است')
  await expect(done.getByRole('button')).toHaveText(['شاهنامه و شعر', 'شهر و ریشه‌های من'])
  await done.getByRole('button', { name: 'شاهنامه و شعر' }).click()
  // the new path starts from its own first stop: nothing of it is sealed yet
  await expect(page.getByTestId('continue-card')).toContainText(`منزل ۱ از ${'۹'} در مسیر شاهنامه و شعر`)
  await expect(page.getByTestId('continue-card').getByRole('link', { name: /ادامه بده: شاهنامهٔ فردوسی/ })).toHaveAttribute('href', '/shahnameh')
  await expect(page.locator('.hm-stamp.is-on')).toHaveCount(0)
  expect(await page.evaluate((k) => JSON.parse(localStorage.getItem(k)!).path, CARAVAN)).toBe('shahnameh')
})

test('returning after a missed day: the fire is dimmed, never out, and the reader is welcomed back', async ({ page }) => {
  await seedReturning(page, 6, -3)
  await page.goto('/')
  await hydrated(page)
  const fire = page.getByTestId('fire')
  await expect(fire).toHaveAttribute('data-streak', '1')
  await expect(fire).toHaveAttribute('data-dimmed', 'true')
  await expect(fire).toContainText('آتشت کم‌سو شده بود؛ خوش برگشتی.')
  await expect(fire.getByRole('img', { name: /کم‌سو/ })).toBeVisible()
  await expect(page.getByTestId('fresh-card')).toContainText('چیستان تازه از آخرین سفرت')
})

test('no storage at all (blocked): the new-visitor page works end to end and nothing throws', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('blocked', 'SecurityError') } })
  })
  await page.goto('/')
  await hydrated(page)
  await expect(page.getByTestId('home-new')).toBeVisible()
  await page.locator('.hm-path').nth(1).click()
  const q = PATHS.shahnameh.first.question
  await page.getByTestId('first-stop').getByRole('button', { name: q.options[q.answer], exact: true }).click()
  await expect(page.getByTestId('first-stop-done')).toContainText('آتش سفرت روشن شد')
  await page.reload()
  await hydrated(page)
  await expect(page.getByTestId('home-new')).toBeVisible()
})

test('test mode: hidden without ?test=1; toggles the modes, sets the streak, fakes a missed day, resets', async ({ page }) => {
  await page.goto('/')
  await hydrated(page)
  await expect(page.getByTestId('test-panel')).toHaveCount(0)
  await page.goto('/?test=1')
  await hydrated(page)
  const panel = page.getByTestId('test-panel')
  await panel.getByRole('button', { name: 'حالت آزمایش' }).click()
  await panel.getByRole('button', { name: 'بازدیدکنندهٔ برگشته' }).click()
  await expect(page.getByTestId('home-returning')).toBeVisible()
  await expect(page).toHaveURL(/\?test=1$/)
  await panel.getByRole('button', { name: 'حالت آزمایش' }).click()
  await panel.getByRole('slider').fill('12')
  await panel.getByRole('button', { name: 'رساندن به ۱۲ روز' }).click()
  await expect(page.getByTestId('fire')).toHaveAttribute('data-streak', '12')
  await expect(page.getByTestId('fire').locator('svg')).toHaveAttribute('data-stage', '5')
  await panel.getByRole('button', { name: 'حالت آزمایش' }).click()
  await panel.getByRole('button', { name: 'یک روز غیبت' }).click()
  await expect(page.getByTestId('fire')).toHaveAttribute('data-dimmed', 'true')
  await panel.getByRole('button', { name: 'حالت آزمایش' }).click()
  await panel.getByRole('button', { name: 'پاک کردن همه' }).click()
  await expect(page.getByTestId('home-new')).toBeVisible()
  expect(await page.evaluate((k) => localStorage.getItem(k), CARAVAN)).toBeNull()
})

test('360px, reduced motion, and the dark and light schemes: nothing overflows, nothing moves', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await page.goto('/')
  await hydrated(page)
  const over = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(await over()).toBeLessThanOrEqual(0)
  expect(await page.locator('.hm').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(245, 238, 221)')
  await page.locator('.hm-path').first().click()
  await page.getByTestId('first-stop').locator('.hm-opt').first().click()
  expect(await page.locator('.hm-seal').evaluate((el) => getComputedStyle(el).animationName)).toBe('none')
  expect(await over()).toBeLessThanOrEqual(0)
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  expect(await page.locator('.hm').evaluate((el) => getComputedStyle(el).backgroundColor)).toBe('rgb(10, 16, 36)')
  await page.reload()
  await hydrated(page)
  await expect(page.getByTestId('home-returning')).toBeVisible()
  expect(await over()).toBeLessThanOrEqual(0)
  // every drawing has a Persian name
  for (const svg of await page.locator('.hm svg[role="img"]').all()) expect(await svg.getAttribute('aria-label')).toMatch(/[\u0600-\u06FF]/)
})

test('an old /?q= link goes to /explore, which keeps the dynasty list, its filter and every door of the site', async ({ page }) => {
  await page.goto('/?q=' + encodeURIComponent('کوروش'))
  await expect(page).toHaveURL(/\/explore\?q=/)
  await expect(page.getByTestId('explore-catalog')).toBeVisible()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('کاوش')
})

test('every stop of every path is a page of the site', async ({ request }) => {
  for (const p of Object.values(PATHS)) for (const s of p.stops) expect((await request.get(s.href)).status(), s.href).toBe(200)
})

test('weight: the home page HTML stays small and loads no comments or reading-tool code up front', async ({ page }) => {
  const scripts: { url: string; bytes: number }[] = []
  page.on('response', async (r) => {
    if (r.request().resourceType() !== 'script' || !r.url().includes('/assets/')) return
    scripts.push({ url: r.url(), bytes: Number(r.headers()['content-length'] ?? (await r.body()).length) })
  })
  const res = await page.goto('/')
  const html = await res!.body()
  // every turning point and every door is in the HTML, so the day's choice needs no request (about 30 KB gzipped; the library shelf, the day's door, the discovery nav links, and the What's New teaser added to it)
  expect(html.length, 'home HTML bytes').toBeLessThan(136 * 1024)
  await hydrated(page)
  expect(scripts.some((s) => /CommentsRoot|FirstStop|ReturningView|TestPanel|three|MonumentViewport/i.test(s.url)), scripts.map((s) => s.url).join('\n')).toBe(false)
})

test('the road: every dynasty once in the order of time, great stations with their doors, and the other rooms after it', async ({ page }) => {
  await page.goto('/')
  await hydrated(page)
  const stat = page.locator('.hm-stats a[href="/explore"] b')
  const dynasties = Number((await stat.innerText()).replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/\D/g, ''))
  expect(dynasties).toBeGreaterThan(0)
  const road = page.getByTestId('home-road')
  await expect(road.getByRole('heading', { level: 2 })).toHaveText('از ایلام تا امروز، منزل به منزل')
  const doors = road.locator('.rd-name a, .rd-between li a')
  await expect(doors).toHaveCount(dynasties)
  const hrefs = await doors.evaluateAll((els) => els.map((e) => e.getAttribute('href')))
  expect(new Set(hrefs).size).toBe(dynasties)
  expect(hrefs[0]).toBe('/dynasty/elam')
  expect(hrefs.every((h) => /^\/dynasty\/[a-z-]+$/.test(h!))).toBe(true)
  await expect(road.locator('.rd-era')).toHaveText([/ایران باستان/, /دوران کلاسیک/, /سده‌های میانه/, /آغاز دوران نو/, /دوران معاصر/])
  // a first-time reader is told where to begin, and nothing is marked as seen
  const guide = page.getByTestId('road-guide')
  await expect(guide).toContainText('از منزل هخامنشیان')
  await expect(guide.getByRole('link', { name: 'ورود به منزل هخامنشیان' })).toHaveAttribute('href', '/dynasty/achaemenids')
  await expect(road.locator('.rd-st[data-seen]')).toHaveCount(0)
  const gate = road.locator('.rd-st[data-slug="achaemenids"]')
  await expect(gate.locator('.rd-kings a').first()).toHaveAttribute('href', '/king/cyrus-ii')
  await expect(gate.locator('.rd-credit')).toContainText('CC BY-SA 4.0')
  // every door on the road is big enough for a thumb
  for (const a of await road.locator('.rd-enter, .rd-between li a, .rd-eras a').all()) expect((await a.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  const gw = page.getByTestId('home-gateway')
  for (const href of ['/kings', '/timeline', '/civilizations', '/festivals', '/shahnameh', '/library', '/name', '/city', '/provinces', '/cylinder', '/archives', '/journeys']) {
    await expect(gw.locator(`#hm-all .gw-room-main[href="${href}"]`)).toHaveCount(1)
  }
  await expect(gw.locator('.gw-lens')).toContainText('شواهد تاریخی، تفسیر ما، و معنای امروزی')
  await expect(gw.locator('.gw-lens a[href="/property"]')).toBeVisible()
  await expect(gw.getByTestId('today-leaf')).toBeVisible()
})

test('discovery: the shelf of books, one door a day, and five turning points of which three change with the day', async ({ page }, testInfo) => {
  // the reader's clock is set, so the day's choice is known
  const day = (iso: string) => Math.floor(new Date(iso).getTime() / 86_400_000)
  await page.clock.setFixedTime(new Date('2026-12-12T10:00:00Z'))
  await page.goto('/')
  await hydrated(page)
  const gw = page.getByTestId('home-gateway')

  const shelf = gw.getByTestId('home-shelf')
  await expect(shelf.getByRole('link', { name: 'به کتابخانه برو' })).toHaveAttribute('href', '/library')
  const books = shelf.locator('.sh-row a')
  expect(await books.count()).toBeGreaterThanOrEqual(6)
  expect(await books.evaluateAll((els) => els.map((e) => e.getAttribute('href')))).toEqual(expect.arrayContaining(['/shahnameh', '/library/hafez', '/library/khayyam']))
  await expect(books.first().locator('img')).toHaveAttribute('loading', 'lazy')

  // one door shows; «یکی دیگر» brings the next one
  const doors = gw.getByTestId('home-discover').locator('.dv-list > li')
  const total = await doors.count()
  const shown = () => doors.evaluateAll((els) => els.flatMap((e, i) => (getComputedStyle(e).display === 'none' ? [] : [i])))
  const d0 = day('2026-12-12T00:00:00Z')
  expect(await shown()).toEqual([d0 % total])
  await gw.getByRole('button', { name: 'یکی دیگر نشانم بده' }).click()
  expect(await shown()).toEqual([(d0 + 1) % total])
  await expect(doors.nth((d0 + 1) % total).locator('a')).toBeVisible()

  // five cards: the two fixed ones first, then the day's three
  const moments = gw.getByTestId('home-moments')
  await expect(moments.getByRole('heading', { level: 2 })).toHaveText('روزهای سرنوشت')
  const cards = moments.locator('.mo-card')
  const visible = () => cards.evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => e.getAttribute('data-moment')))
  const today = await visible()
  expect(today).toHaveLength(5)
  expect(today.slice(0, 2)).toEqual(['dey-1404', 'mashruteh'])
  await expect(cards.first().locator('a')).toHaveAttribute('href', '/event/dey-1404')
  const all = await cards.evaluateAll((els) => els.map((e) => e.querySelector('a')!.getAttribute('href')))
  expect(all).toEqual(expect.arrayContaining(['/battle/carrhae', '/king/jalal-al-din#mongol-invasion', '/king/darius-iii', '/event/28-mordad']))
  if (testInfo.project.name !== 'mobile') {
    const ys = await cards.evaluateAll((els) => els.filter((e) => getComputedStyle(e).display !== 'none').map((e) => Math.round(e.getBoundingClientRect().top)))
    expect(new Set(ys).size, 'five arches in one row').toBe(1)
  }
  // nothing spills sideways
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true)

  // the next day: the same two, three others
  await page.clock.setFixedTime(new Date('2026-12-13T10:00:00Z'))
  await page.reload()
  await hydrated(page)
  const tomorrow = await visible()
  expect(tomorrow.slice(0, 2)).toEqual(['dey-1404', 'mashruteh'])
  expect(tomorrow.slice(2).some((id) => today.includes(id))).toBe(false)
})

test('the road remembers: stations read are sealed, the guide points at the next one, and a dossier counts for its dynasty', async ({ page }) => {
  await page.goto('/about')
  await progress.set(page, 'reading', { v: 1, recent: [], seen: { '/dynasty/elam': { at: 1, pct: 0.9 }, '/king/cyrus-ii': { at: 2, pct: 0.6 }, '/dynasty/seleucids': { at: 3, pct: 0.2 } } })
  await page.goto('/')
  await hydrated(page)
  const road = page.getByTestId('home-road')
  await expect(road.locator('.rd-st[data-seen]')).toHaveCount(2)
  await expect(road.locator('.rd-st[data-slug="achaemenids"]')).toHaveAttribute('data-seen', 'true')
  await expect(road.locator('.rd-between li[data-seen]')).toHaveCount(1)
  await expect(road.locator('.rd-st[data-next]')).toHaveAttribute('data-slug', 'parthians')
  const guide = page.getByTestId('road-guide')
  await expect(guide).toContainText('۲ منزل از ۱۵ منزل بزرگ را دیده‌ای')
  await expect(guide.getByRole('progressbar')).toHaveAttribute('aria-valuenow', '2')
  await expect(guide.getByRole('link', { name: 'ادامهٔ راه: اشکانیان' })).toHaveAttribute('href', '/dynasty/parthians')
})

test('3D monuments poster: renders on home with /monuments CTA and featured monument links in dark/light, 360px and reduced motion', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 })
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'dark' })
  await page.goto('/')
  await hydrated(page)

  const poster = page.getByTestId('home-monuments-poster')
  await expect(poster).toBeVisible()
  await expect(poster.getByRole('heading', { level: 2 })).toHaveText('بناهای ماندگار تاریخ ایران در سه‌بعدی')
  const cta = poster.getByTestId('monuments-poster-cta')
  await expect(cta).toBeVisible()
  await expect(cta).toHaveAttribute('href', '/monuments')

  for (const [name, href] of [
    ['طاق کسری', '/monuments/taq-kasra'],
    ['تخت‌جمشید', '/monuments/persepolis'],
    ['چغازنبیل', '/monuments/chogha-zanbil'],
    ['میدان نقش جهان', '/monuments/naqsh-e-jahan'],
  ] as const) {
    await expect(poster.getByRole('link', { name })).toHaveAttribute('href', href)
  }

  const over = () => page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(await over()).toBeLessThanOrEqual(0)
  expect(await cta.evaluate((el) => getComputedStyle(el).transitionDuration)).toBe('0s')
  expect(await cta.evaluate((el) => getComputedStyle(el).animationName)).toBe('none')

  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: 'light' })
  await expect(poster).toBeVisible()
  expect(await over()).toBeLessThanOrEqual(0)
})
