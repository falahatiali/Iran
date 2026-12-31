/* «نقشه‌بازی», the thrill package: the feel of a tap, the map's teasing lines, invented names and the endless game.
 * Runs on a phone and a desktop. */
import type { Page } from '@playwright/test'
import { MAP_CITIES } from '../src/data/mapgame/cities'
import { FAKE_PLACES } from '../src/data/mapgame/fakes'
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

/** answers the open question rightly, whatever its kind; returns what was asked */
async function solve(page: Page): Promise<string> {
  const name = await asked(page)
  const text = await page.locator('.pl-target').innerText()
  if (FAKE_PLACES.includes(name)) await page.getByRole('button', { name: 'همچین جایی نداریم!' }).click()
  else if (/^استان/.test(text)) await page.locator(`.mg-land[data-province="${slugOf(name)}"]`).press('Enter')
  else await page.locator(`.mg-dot[aria-label="${name}"]`).first().press('Enter')
  return name
}

test('a wrong tap shakes the map, gives the distance and the way, and a twice-missed place stays faintly marked', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  await expect(page.locator('.pl-target')).toContainText('استان')
  const name = await asked(page)
  const target = slugOf(name)
  const others = provinces.map((p) => p.slug).filter((s) => s !== target)
  await page.locator(`.mg-land[data-province="${others[0]}"]`).press('Enter')
  await expect(page.locator('.mg-say')).toContainText('یک بار دیگر بزن')
  await expect(page.getByTestId('mg-hint')).toContainText(/کیلومتر.*(شمال|جنوب|شرق|غرب)/)
  await expect(page.locator('.mg-frame')).toHaveAttribute('data-shake', /a|b/)
  await expect(page.locator('.mg-ripple[data-kind="wrong"]')).toBeAttached()
  await page.locator(`.mg-land[data-province="${others[1]}"]`).press('Enter')
  await expect(page.locator('.mg-say')).toContainText('پاسخ درست با رنگ سبز روشن شد')
  await expect(page.locator(`.mg-land[data-province="${target}"]`)).toHaveAttribute('data-state', 'right')
  // the next question: the missed province keeps a faint mark until the round ends
  await expect(page.locator('.mg-count')).toContainText('پرسش ۲ از')
  await expect(page.locator(`.mg-land[data-province="${target}"]`)).toHaveAttribute('data-ghost', 'true')
  await solve(page)
  await expect(page.locator('.mg-say')).toHaveText('درست بود!')
  await expect(page.locator('.mg-ripple[data-kind="right"]')).toBeAttached()
  // a new round wipes the marks
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  await expect(page.locator('.mg-land[data-ghost]')).toHaveCount(0)
})

test('the sound switch is remembered in the browser', async ({ page }) => {
  await open(page)
  const on = page.getByRole('button', { name: 'صدا روشن است' })
  await expect(on).toHaveAttribute('aria-pressed', 'true')
  await on.click()
  await expect(page.getByRole('button', { name: 'صدا خاموش است' })).toHaveAttribute('aria-pressed', 'false')
  expect(await page.evaluate(() => localStorage.getItem('ih_mapgame_sound'))).toBe('0')
  await page.reload()
  await hydrated(page)
  await expect(page.getByRole('button', { name: 'صدا خاموش است' })).toBeVisible()
})

test('a tap in the sea costs no try: the map only teases it', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'استان‌ها', exact: true }).click()
  await expect(page.locator('.pl-target')).toContainText('استان')
  const box = (await page.locator('.mg-map').boundingBox())!
  // the Persian Gulf, south of Bushehr (lon 51.5, lat 27 on the map's projection)
  await page.locator('.mg-map').click({ position: { x: (333 / 860) * box.width, y: (660 / 780) * box.height } })
  await expect(page.getByTestId('mg-tease')).toContainText(/خلیج فارس|آب/)
  await expect(page.locator('.mg-say')).toBeEmpty()
  await expect(page.locator('.mg-count')).toContainText('پرسش ۱ از')
})

test('«مگه داریم؟»: three invented names in a practice round, answered with their own button, and no score is reported', async ({ page }) => {
  const sent: string[] = []
  page.on('request', (r) => { if (r.method() === 'POST' && /practice/.test(r.postData() ?? '')) sent.push(r.postData()!) })
  await open(page)
  await page.getByRole('button', { name: 'شهرهای بزرگ' }).click()
  await expect(page.getByRole('button', { name: 'همچین جایی نداریم!' })).toHaveCount(0)
  await page.getByRole('button', { name: 'مگه داریم؟' }).click()
  await expect(page.locator('.mg-optnote')).toContainText('در تالار حساب نمی‌شود')
  let invented = 0
  for (let i = 1; i <= 10; i++) {
    await expect(page.locator('.mg-count')).toContainText(`پرسش ${i.toLocaleString('fa-IR')} از`)
    const name = await solve(page)
    if (FAKE_PLACES.includes(name)) invented++
    else expect(MAP_CITIES.some((c) => c[1] === name)).toBe(true)
    await expect(page.locator('.mg-say')).toHaveText('درست بود!')
  }
  expect(invented).toBe(3)
  await expect(page.locator('.pl-result')).toContainText('۱۰ از ۱۰')
  await expect(page.locator('.pl-result')).toContainText('دور تمرینی')
  // the round was reported as practice, without the score the public table reads
  await expect.poll(() => sent.some((b) => /completed/.test(b))).toBe(true)
  const done = sent.filter((b) => /completed/.test(b))
  expect(done).toHaveLength(1)
  // the call's fields travel as a list of keys and a list of values: the score's value is the same «nothing» as the unused endReason's
  const call = (JSON.parse(done[0]) as { t: { p: { v: { p: { k: string[]; v: unknown[] } }[] } } }).t.p.v[0].p
  expect(call.v[call.k.indexOf('movesCount')]).toEqual({ t: 0, s: 10 })
  expect(call.v[call.k.indexOf('score')]).toEqual(call.v[call.k.indexOf('endReason')])
  expect(JSON.stringify(call.v[call.k.indexOf('score')])).not.toMatch(/"t":0/)
})

test('«مگه داریم؟»: tapping the map for an invented name is a miss, and a real place cannot be denied', async ({ page }) => {
  await open(page)
  await page.getByRole('button', { name: 'شهرهای بزرگ' }).click()
  await page.getByRole('button', { name: 'مگه داریم؟' }).click()
  await expect(page.getByRole('button', { name: 'همچین جایی نداریم!' })).toBeVisible()
  // the first question is never invented
  const first = await asked(page)
  expect(FAKE_PLACES).not.toContain(first)
  await page.getByRole('button', { name: 'همچین جایی نداریم!' }).click()
  await expect(page.locator('.mg-say')).toContainText('داریم!')
  await expect(page.getByTestId('mg-tease')).toBeVisible()
  await solve(page)
  for (let i = 2; i <= 10; i++) {
    await expect(page.locator('.mg-count')).toContainText(`پرسش ${i.toLocaleString('fa-IR')} از`)
    const name = await asked(page)
    if (!FAKE_PLACES.includes(name)) { await solve(page); continue }
    await page.locator('.mg-dot[data-city="tehran"]').press('Enter')
    await expect(page.locator('.mg-say')).toContainText('ساختگی بود')
    await expect(page.getByTestId('mg-tease')).toContainText(name)
    return
  }
  throw new Error('no invented name came in the round')
})

test('the endless game: rules switch on, the boss comes at the tenth question, and three misses end the run', async ({ page }) => {
  test.setTimeout(120_000)
  await open(page)
  await page.getByRole('button', { name: 'ایرانِ بی‌پایان' }).click()
  await expect(page.locator('.mg-intro')).toContainText('سه جان')
  await page.getByRole('button', { name: 'شروع کن' }).click()
  await expect(page.getByRole('img', { name: '۳ جان' })).toBeVisible()
  await expect(page.locator('.pl-target')).toContainText('استان')
  await expect(page.getByRole('button', { name: 'همچین جایی نداریم!' })).toHaveCount(0)
  for (let i = 1; i <= 9; i++) {
    await expect(page.locator('.mg-count')).toContainText(`پرسش ${i.toLocaleString('fa-IR')} ·`)
    if (i === 6) {
      // five right answers: the first rule is on
      await expect(page.locator('.mg-map')).toHaveAttribute('data-invisible', '1')
      await expect(page.locator('.mg-rules')).toContainText('ایرانِ نامرئی')
      await expect(page.locator('.mg-outline path').first()).toBeAttached()
      await expect(page.getByRole('button', { name: 'همچین جایی نداریم!' })).toBeVisible()
    }
    await solve(page)
    await expect(page.locator('.mg-say')).toHaveText('درست بود!')
  }
  // the boss: five towns of one province against the clock
  await expect(page.locator('.pl-target')).toContainText('غول آخر (۱ از ۵)')
  await expect(page.locator('.mg-banner')).toContainText('غول آخر')
  await expect(page.getByTestId('mg-clock')).toBeVisible()
  for (let k = 1; k <= 5; k++) {
    await expect(page.locator('.pl-target')).toContainText(`(${k.toLocaleString('fa-IR')} از ۵)`)
    await solve(page)
  }
  await expect(page.locator('.mg-say')).toContainText('غول را بردی')
  // ten right answers: the flood begins
  await expect(page.locator('.mg-rules')).toContainText('سیل بزرگ')
  await expect(page.locator('.mg-flood')).toBeAttached()
  // three misses end the run
  for (let lives = 3; lives >= 1; lives--) {
    await expect(page.getByRole('img', { name: `${lives.toLocaleString('fa-IR')} جان` })).toBeVisible()
    await expect(page.locator('.mg-say')).toBeEmpty()
    const name = await asked(page)
    if (FAKE_PLACES.includes(name)) await page.locator((await page.locator('.mg-dot').count()) ? '.mg-dot' : '.mg-land').first().press('Enter')
    else await page.getByRole('button', { name: 'همچین جایی نداریم!' }).click()
    await expect(page.locator('.mg-say')).toContainText('یک جان رفت')
  }
  await expect(page.locator('.mg-end')).toContainText('پرسش دوام آوردی')
  await expect(page.getByTestId('mg-survived')).toHaveText('۱۰')
  await expect(page.locator('.mg-end')).toContainText(/سیل بزرگ|مگه داریم/)
  await expect(page.locator('.mg-end')).toContainText('رکورد تازه! بهترین رکورد تو: ۱۰')
  expect(await page.evaluate(() => localStorage.getItem('ih_mapgame_endless_best'))).toBe('10')
  expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0)
  // the result card is drawn in the browser and saved
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'ذخیرهٔ کارت نتیجه' }).click()
  expect((await download).suggestedFilename()).toBe('iran-endless.png')
  // «دوباره» starts a fresh run
  await page.getByRole('button', { name: 'دوباره' }).click()
  await expect(page.getByRole('img', { name: '۳ جان' })).toBeVisible()
  await expect(page.locator('.mg-count')).toContainText('پرسش ۱ ·')
  await expect(page.locator('.mg-map')).not.toHaveAttribute('data-invisible', /./)
})

test('a miss in the endless game takes a life and shows where the place was', async ({ page }) => {
  await open(page, '/mapgame?m=endless')
  // a shared result opens straight on the endless game
  await expect(page.getByRole('button', { name: 'ایرانِ بی‌پایان' })).toHaveAttribute('aria-pressed', 'true')
  await page.getByRole('button', { name: 'شروع کن' }).click()
  const target = slugOf(await asked(page))
  const other = provinces.map((p) => p.slug).find((s) => s !== target)!
  await page.locator(`.mg-land[data-province="${other}"]`).press('Enter')
  await expect(page.locator('.mg-say')).toContainText('یک جان رفت')
  await expect(page.getByTestId('mg-hint')).toContainText('کیلومتر')
  await expect(page.locator(`.mg-land[data-province="${target}"]`)).toHaveAttribute('data-state', 'right')
  await expect(page.getByRole('img', { name: '۲ جان' })).toBeVisible()
  await expect(page.locator('.mg-count')).toContainText('پرسش ۲ ·')
})

test('the leaderboard of the map game is still on the page beside the new modes', async ({ page }) => {
  await open(page)
  await expect(page.getByText('تالار نقشه‌شناسان').first()).toBeVisible()
  for (const tab of ['آمیخته', 'شهرهای بزرگ', 'شهرستان‌ها', 'شهرهای کوچک', 'روستاها (چالش بیشتر)', 'ایرانِ بی‌پایان', 'گشت روی نقشه']) await expect(page.getByRole('button', { name: tab })).toBeVisible()
})
