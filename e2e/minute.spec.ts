/* «ایران در یک دقیقه» against the production build: the story of a day in frames, its controls, the image of a
 * frame, the video made in the browser, and what is refused. */
import fs from 'node:fs'
import { test, expect, hydrated } from './fixtures'

test('the story of a day: frames in order, each layer labelled, controls, and the image of a frame', async ({ page, request }) => {
  // no share sheet in a test browser: the image is saved as a file
  await page.addInitScript(() => { Object.defineProperty(navigator, 'canShare', { value: undefined, configurable: true }) })
  // 21 Azar has a leaf written by the site, with its reading
  await page.goto('/minute/09-21')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('ایران در یک دقیقه')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/card\/minute\/09-21\/1\/wide\?v=14\d\d$/)
  await page.getByRole('button', { name: 'ایست' }).click()

  const count = page.locator('.mn-count')
  const next = page.getByRole('button', { name: 'بعدی', exact: true })
  await expect(page.getByRole('button', { name: 'قبلی' })).toBeDisabled()
  await expect(count).toHaveText('قاب ۱ از ۷')
  await expect(page.locator('.mn-frame .mn-title')).toHaveText('۲۱ آذر')
  await next.click()
  await expect(page.locator('.mn-frame .mn-layer')).toHaveText('شواهد تاریخی')
  await expect(page.locator('.mn-frame .mn-foot')).toHaveText(/^[۰-۹]+ سال پیش، ۲۱ آذر ۱۲۸۴$/)
  await next.click()
  await expect(page.locator('.mn-frame .mn-kicker')).toHaveText('چه شد؟')
  await expect(page.locator('.mn-frame .mn-text')).not.toBeEmpty()
  // the site's reading is its own frame and says what it is
  await next.click()
  await expect(page.locator('.mn-frame')).toHaveClass(/is-reading/)
  await expect(page.locator('.mn-frame .mn-layer')).toHaveText('نگاه ما (تفسیر)')
  await expect(page.locator('.mn-frame .mn-foot')).toHaveText('این خوانش سایت است، نه گزارش رویداد.')
  await next.click()
  await expect(page.locator('.mn-items li')).toHaveCount(4)
  await next.click()
  await expect(page.locator('.mn-frame .mn-kicker')).toHaveText('از کجا می‌دانیم؟')
  // tapping the stage goes on, to the last frame and then to the end
  await page.getByRole('button', { name: 'قاب بعدی' }).click()
  await expect(count).toHaveText('قاب ۷ از ۷')
  await expect(next).toBeDisabled()
  await page.getByRole('button', { name: 'قاب بعدی' }).click()
  await expect(page.getByRole('button', { name: 'از نو' })).toBeVisible()
  await expect(page.getByRole('link', { name: /برگ کامل ۲۱ آذر/ })).toHaveAttribute('href', '/today/09-21')

  // every frame has its image; one past the last does not
  for (const i of [0, 3, 6]) {
    const png = await request.get(`/card/minute/09-21/${i}/story`)
    expect(png.status(), `frame ${i}`).toBe(200)
    expect(png.headers()['content-type']).toBe('image/png')
  }
  expect((await request.get('/card/minute/09-21/7/story')).status()).toBe(404)
  expect((await request.get('/card/minute/09-21/1/huge')).status()).toBe(404)
  expect((await request.get('/card/minute/13-01/0/story')).status()).toBe(404)
  expect((await request.get('/minute/13-01')).status()).toBe(404)

  // saving the frame on the screen
  await page.getByRole('button', { name: 'قبلی' }).click()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'عکس همین قاب' }).click()
  expect((await download).suggestedFilename()).toBe('iiraan-minute-09-21-6.png')
})

test('/minute is the reader\'s own day and plays by itself; the leaf has a door to its story', async ({ page }) => {
  await page.goto('/minute')
  await hydrated(page)
  await expect(page.locator('.mn-count')).toHaveText(/^قاب ۱ از [۵-۸]$/)
  await expect(page.getByRole('button', { name: 'ایست' })).toBeVisible()
  // the opening frame lasts four seconds, then the story moves on by itself
  await expect(page.locator('.mn-count')).toHaveText(/^قاب ۲ از [۵-۸]$/, { timeout: 8000 })
  await page.goto('/today/09-21')
  await hydrated(page)
  await expect(page.getByRole('link', { name: /ایران در یک دقیقه/ }).first()).toHaveAttribute('href', '/minute/09-21')
})

test('a reader who asked for less motion starts the story by hand', async ({ browser }) => {
  const ctx = await browser.newContext({ reducedMotion: 'reduce' })
  const page = await ctx.newPage()
  await page.goto('/minute/05-14')
  await hydrated(page)
  await expect(page.getByRole('button', { name: 'پخش' })).toBeVisible()
  await page.waitForTimeout(5000)
  await expect(page.locator('.mn-count')).toHaveText(/^قاب ۱ از/)
  await ctx.close()
})

test('the video of a story is made in the browser and can be saved', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'one real-time recording is enough')
  test.setTimeout(120_000)
  // a short day: about half a minute of story, recorded as it plays
  await page.goto('/minute/05-14')
  await hydrated(page)
  const began = Date.now()
  await page.getByRole('button', { name: 'ویدیوی کل استوری' }).click()
  await expect(page.getByRole('status').filter({ hasText: 'در حال ساختن ویدیو' })).toBeVisible()
  const save = page.getByRole('link', { name: 'ذخیرهٔ ویدیو' })
  await expect(save).toBeVisible({ timeout: 90_000 })
  await expect(save).toHaveAttribute('download', /^iiraan-minute-05-14\.(mp4|webm)$/)
  const download = page.waitForEvent('download')
  await save.click()
  const file = await (await download).path()
  expect(fs.statSync(file).size).toBeGreaterThan(50_000)
  // the recording takes as long as the story plays: it is the story, not a still
  expect(Date.now() - began).toBeGreaterThan(25_000)
})
