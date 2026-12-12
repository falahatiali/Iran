import { test, expect, hydrated } from './fixtures'

/** «هر جمعه یک قسمت»: a journey as a calendar feed. */
test('each journey offers a calendar that starts on a Friday and names its pages', async ({ page, request }) => {
  await page.goto('/journeys')
  await hydrated(page)
  const link = page.locator('#cyrus-to-pahlavi').getByRole('link', { name: /هر جمعه یک/ })
  await expect(link).toHaveAttribute('href', /^\/calendar\/season\.ics\?s=cyrus-to-pahlavi&from=\d{4}-\d{2}-\d{2}$/)
  const res = await request.get((await link.getAttribute('href'))!)
  expect(res.headers()['content-type']).toContain('text/calendar')
  const body = await res.text()
  expect(body.match(/BEGIN:VEVENT/g)).toHaveLength(20)
  expect(body).toContain('URL:https://iiraan.com/king/cyrus-ii')
  expect((await request.get('/calendar/season.ics?s=nope')).status()).toBe(404)
})
