import { test, expect, hydrated } from './fixtures'

/** «دوراهی تاریخ»: choose, then see what the sources say, with the road not taken left honestly open. */
test.describe('dilemma', () => {
  test('the Crassus choice: pick the other road and be told what is not known', async ({ page }) => {
    await page.goto('/dilemma/crassus-53')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('راه کوهستان یا راه بیابان')
    await expect(page.locator('.dl-answer')).toHaveCount(0)
    await page.getByRole('button', { name: /از راه کوهستان/ }).click()
    const answer = page.locator('.dl-answer')
    await expect(answer).toContainText('او راه دیگری رفت')
    await expect(answer).toContainText('نمی‌دانیم اگر می‌رفت چه می‌شد')
    await expect(answer.locator('.dl-caution')).toContainText('شهبازی')
    await expect(answer.getByRole('link', { name: /نبرد حران/ })).toHaveAttribute('href', '/battle/carrhae')
    // the choice stays in this browser only
    await page.reload()
    await hydrated(page)
    await expect(page.locator('.dl-answer')).toBeVisible()
    await page.getByRole('button', { name: 'از نو انتخاب کنم' }).click()
    await expect(page.locator('.dl-answer')).toHaveCount(0)
  })

  test('the Antony choice: the site’s reading carries its own label', async ({ page }) => {
    await page.goto('/dilemma')
    await page.getByRole('link', { name: /آنتونیوس/ }).click()
    await hydrated(page)
    await page.getByRole('button', { name: /بشتابم/ }).click()
    await expect(page.locator('.dl-answer h2')).toContainText('همان راهی را رفتی که او رفت')
    await expect(page.locator('.dl-reading .dl-tag')).toHaveText('برداشت ما')
  })
})
