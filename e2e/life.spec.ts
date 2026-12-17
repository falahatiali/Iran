/* «زندگی من کنار تاریخ» against the production build: the form, a life line by age with sourced entries, the
 * card, a Gregorian year, and what is refused. */
import { test, expect, hydrated } from './fixtures'

test('a birth year opens a life line: years by age, entries with their page and source, and a card', async ({ page, request }) => {
  await page.goto('/life')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toContainText('در ایران چه می‌گذشت')
  // a year out of range is refused with a reason
  await page.getByLabel('سال تولد').fill('۱۲۰۰')
  await page.getByRole('button', { name: 'خط زندگی‌ام را بساز' }).click()
  await expect(page.getByRole('alert')).toContainText('یک سال از ۱۲۶۰ تا')
  // Persian digits are read
  await page.getByLabel('سال تولد').fill('۱۳۴۰')
  await page.getByRole('button', { name: 'خط زندگی‌ام را بساز' }).click()
  await expect(page).toHaveURL(/\/life\/1340$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('متولد ۱۳۴۰')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /\/card\/life\/1340\/wide$/)
  await expect(page.locator('.lf-layer')).toContainText('شواهد تاریخی')

  // the revolution of 1357 is a line of the site's timeline: this reader was 17 or 18
  const row = page.locator('.lf-year-row', { hasText: '۱۳۵۷ خورشیدی' })
  await expect(row.locator('h3 b')).toHaveText('۱۷ سالگی')
  await expect(row.locator('.lf-event').first().locator('a').first()).toHaveAttribute('href', /^(\/|https:\/\/fa\.wikipedia\.org\/)/)
  await expect(row.locator('.lf-meta').first()).toContainText('از:')
  // the Shah reigned from before this reader's birth
  await expect(page.locator('.lf-rulers')).toContainText('از پیش از تولدت')
  // the stages of a 65-year life, and a jump
  await expect(page.locator('.lf-jump a')).toHaveCount(6)
  await page.locator('.lf-jump').getByRole('link', { name: 'جوانی', exact: true }).click()
  await expect(page).toHaveURL(/#lf-young$/)
  await expect(page.locator('.sc-card')).toBeVisible({ timeout: 20_000 })
  await expect(page.getByText('گفت‌وگو دربارهٔ این صفحه')).toHaveCount(0)

  for (const size of ['story', 'wide']) {
    const img = await request.get(`/card/life/1340/${size}`)
    expect(img.status(), size).toBe(200)
    expect(img.headers()['content-type']).toBe('image/png')
  }
})

test('a Gregorian year, the door from the birth-year page, and what is refused', async ({ page, request }) => {
  await page.goto('/life/1986g')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('متولد ۱۹۸۶ میلادی')
  await expect(page.locator('.lf-year-row').first()).toBeVisible()

  await page.goto('/birthday/year?y=1365')
  await hydrated(page)
  await expect(page.locator('.bd-life-door a')).toHaveAttribute('href', '/life/1365')

  for (const bad of ['/life/1200', '/life/2090g', '/life/abcd']) expect((await page.goto(bad))?.status(), bad).toBe(404)
  for (const bad of ['/card/life/1200/post', '/card/life/1365/huge', '/card/life/x/post']) expect((await request.get(bad)).status(), bad).toBe(404)
})
