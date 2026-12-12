import { test, expect, hydrated } from './fixtures'

/** «دفتر من»: underline a sentence on a king's page, find it in the notebook, review it when it comes due. */
test.describe('notebook', () => {
  test('underline a sentence, see it in the notebook, and remove it', async ({ page }) => {
    await page.goto('/king/cyrus-ii')
    await hydrated(page)
    await expect(page.locator('.nb-bar')).toHaveCount(0)
    const text = await page.evaluate(() => {
      const p = document.querySelector('article #bio-h + p') as HTMLElement
      const range = document.createRange()
      const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT)
      let node = walker.nextNode() as Text
      while (node && node.length < 40) node = walker.nextNode() as Text
      range.setStart(node, 0)
      range.setEnd(node, Math.min(90, node.length))
      const sel = window.getSelection()!
      sel.removeAllRanges()
      sel.addRange(range)
      return sel.toString().replace(/\s+/g, ' ').trim()
    })
    await page.getByRole('button', { name: /خط بکش/ }).click()
    await expect(page.locator('.nb-bar')).toContainText('در «دفتر من» ماند')
    await page.goto('/notebook')
    await hydrated(page)
    await expect(page.locator('.nb-item blockquote')).toHaveText(text)
    await expect(page.locator('.nb-item .nb-src a')).toHaveAttribute('href', '/king/cyrus-ii')
    // a note is not due on the day it was underlined
    await expect(page.locator('.nb-review')).toHaveCount(0)
    await page.getByRole('button', { name: 'حذف' }).click()
    await expect(page.locator('.nb-item')).toHaveCount(0)
  })

  test('a note that has come due is asked as a blank to fill, and a right answer moves it on', async ({ page }) => {
    const DAY = 86_400_000
    await page.addInitScript((at) => {
      localStorage.setItem('iiraan-notebook', JSON.stringify({ v: 1, notes: [{ id: 'abc', path: '/king/cyrus-ii', title: 'کوروش بزرگ', text: 'کوروش بزرگ بابل را بی‌نبرد گرفت و مردم را بازگرداند.', at, step: 0, last: at }] }))
    }, Date.now() - 2 * DAY)
    await page.goto('/notebook')
    await hydrated(page)
    await expect(page.locator('.nb-q')).toContainText('_____')
    await page.getByRole('button', { name: 'نشان بده' }).click()
    await page.getByRole('button', { name: 'یادم بود' }).click()
    await expect(page.locator('.nb-review')).toHaveCount(0)
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('iiraan-notebook')!).notes[0].step)).toBe(1)
  })
})
