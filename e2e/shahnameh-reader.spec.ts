/* «کتاب‌خوان» of the Shahnameh: opens from the full poem, moves bayt by bayt with the buttons, shows the margin note of the current bayt,
 * remembers the place, opens straight from a «#read-…» link and closes back to the poem. */
import { test, expect, hydrated } from './fixtures'

const POEM = '/shahnameh/hushang?view=poem'

test.describe('Shahnameh book reader', () => {
  test('opens, moves, remembers and closes', async ({ page }) => {
    await page.goto(POEM)
    await hydrated(page)
    await page.getByRole('button', { name: 'شروع خواندن' }).click()
    const room = page.getByRole('dialog', { name: /کتاب‌خوان شاهنامه/ })
    await expect(room).toBeVisible()
    await expect(room.getByText('جهاندار هوشنگ با رای و داد')).toBeVisible()
    await expect(room.getByText('بیت ۱ از ۳۸')).toBeVisible()
    await expect(room.getByText('هوشنگ خردمند و دادگر تاج نیای خود کیومرث را بر سر گذاشت.')).toBeVisible()
    await expect(page).toHaveURL(/#read-1337-1$/)

    await room.getByRole('button', { name: 'بیت بعد' }).click()
    await expect(room.getByText('بیت ۲ از ۳۸')).toBeVisible()
    await expect(room.getByText('چرخ چهل سال بر او گشت؛ مغزش پر از هوش بود و دلش پر از رای.')).toBeVisible()
    await room.getByRole('button', { name: 'بیت پیشین' }).click()
    await expect(room.getByText('بیت ۱ از ۳۸')).toBeVisible()

    // a hard word is marked in the bayt and its meaning stands in the margin
    await room.getByRole('slider', { name: 'جابه‌جایی در داستان' }).fill('4')
    await expect(room.getByRole('button', { name: 'هفت کشور' })).toBeVisible()
    await expect(room.getByText('هفت پارهٔ زمین در جغرافیا و اسطورهٔ ایرانی.')).toBeVisible()

    await room.getByRole('button', { name: 'بازگشت' }).click()
    await expect(room).toHaveCount(0)
    await expect(page.getByRole('button', { name: /ادامه از بیت ۴/ })).toBeVisible()
  })

  test('a #read link opens at that bayt, and the index jumps between parts', async ({ page }) => {
    await page.goto(`${POEM}#read-1338-3`)
    await hydrated(page)
    const room = page.getByRole('dialog', { name: /کتاب‌خوان شاهنامه/ })
    await expect(room.getByText('بیت ۱۱ از ۳۸')).toBeVisible()
    await room.getByRole('button', { name: 'فهرست بخش‌ها' }).click()
    await room.getByRole('button', { name: /بنیان کردن آهنگری/ }).click()
    await expect(room.getByText('بیت ۲۴ از ۳۸')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(room).toHaveCount(0)
  })
})
