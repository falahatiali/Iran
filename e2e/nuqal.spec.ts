import { test, expect } from './fixtures'

test('the story shelf says plainly that no voice is recorded yet, and the feed stays closed', async ({ page, request }) => {
  await page.goto('/nuqal')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('برای شنیدن')
  await expect(page.getByText('هنوز ضبط نشده است')).toBeVisible()
  await expect(page.locator('audio')).toHaveCount(0)
  expect((await request.get('/nuqal/feed.xml')).status()).toBe(404)
})
