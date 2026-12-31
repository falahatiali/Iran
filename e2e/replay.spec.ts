/* «نامه می‌رسد» against the production build: begin the journey, see only the first instalment, move the start day
 * back and see more, a shared link that opens only what had arrived, and refuse what the site does not have. */
import { test, expect, hydrated } from './fixtures'
import { isoOf, addDays } from '../src/lib/replay/engine'

const store = (start: string) => ({ safarnameh: { start, at: Date.now() - 1000 } })
const back = (days: number) => addDays(isoOf(new Date()), -days)

test.describe('letters arrive', () => {
  test('begin, read the first instalment, see what is still closed stay closed, start over', async ({ page }) => {
    await page.goto('/replay')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('به همان فاصله‌هایی')
    await page.getByRole('link', { name: /سفرنامهٔ ناصرخسرو، به همان/ }).click()
    await expect(page.getByText('سفر را از امروز شروع کنیم؟')).toBeVisible()
    await expect(page.getByText('هر روز تو برابر یک هفته')).toBeVisible()
    await page.getByRole('button', { name: 'شروع سفر از امروز' }).click()
    await expect(page.getByText('امروز، روز اولِ سفر توست')).toBeVisible()
    await expect(page.locator('.rp-item')).toHaveCount(1)
    await expect(page.locator('.rp-item')).toContainText('توبه و عزم سفر حج')
    await expect(page.locator('.rp-item')).toContainText('یادداشت ویراستار')
    await expect(page.locator('.rp-item a[href^="https://ganjoor.net/"]')).toBeVisible()
    await expect(page.getByText('بخش بعدی')).toBeVisible()
    // the start day stays after a reload
    await page.reload(); await hydrated(page)
    await expect(page.locator('.rp-item')).toHaveCount(1)
    await page.getByRole('button', { name: 'از نو شروع کن' }).click()
    await page.getByRole('button', { name: 'بله، از نو' }).click()
    await expect(page.getByRole('button', { name: 'شروع سفر از امروز' })).toBeVisible()
  })

  test('a reader who began long ago has more open, newest first; all open when the journey is over', async ({ page }) => {
    await page.addInitScript((j) => localStorage.setItem('ih.replay.v1', JSON.stringify(j)), store(back(60)))
    await page.goto('/replay/safarnameh'); await hydrated(page)
    const n = await page.locator('.rp-item').count()
    expect(n).toBeGreaterThan(3)
    expect(n).toBeLessThan(17)
    await expect(page.locator('.rp-item').first()).not.toContainText('توبه و عزم سفر حج')
    const done = await page.context().newPage()
    await done.addInitScript((j) => localStorage.setItem('ih.replay.v1', JSON.stringify(j)), store(back(500)))
    await done.goto('/replay/safarnameh'); await hydrated(done)
    await expect(done.locator('.rp-item')).toHaveCount(17)
    await expect(done.getByText('سفر تمام شد')).toBeVisible()
  })

  test('a shared link opens what had arrived for the sender and nothing more', async ({ page }) => {
    await page.goto(`/replay/n/safarnameh/s3?from=${back(0)}`); await hydrated(page)
    await expect(page.locator('.rp-item')).toContainText('توبه و عزم سفر حج')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
    // a later instalment, sent by someone who has not reached it
    await page.goto(`/replay/n/safarnameh/s100?from=${back(0)}`); await hydrated(page)
    await expect(page.locator('.rp-item')).toHaveCount(0)
    await expect(page.getByText('این بخش هنوز به تو نرسیده است')).toBeVisible()
    await expect(page.getByRole('link', { name: 'سفر خودت را شروع کن' })).toBeVisible()
  })

  test('what the site does not have is not found', async ({ page }) => {
    expect((await page.goto('/replay/nothing'))?.status()).toBe(404)
    expect((await page.goto('/replay/n/safarnameh/s999'))?.status()).toBe(404)
  })
})
