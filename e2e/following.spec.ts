/* «دنبال‌شده‌ها», signed out: follow from an entry's page (kept in this browser, no account), the upcoming
 * anniversaries on /following, the calendar feed and its three links, the empty state, unfollowing. */
import { test, expect, hydrated } from './fixtures'

const followButton = (page: import('@playwright/test').Page) => page.getByTestId('follow-button').first().getByRole('button')

test.describe('following, signed out', () => {
  test('the empty page suggests what to follow and offers the whole calendar', async ({ page }) => {
    await page.goto('/following')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('دنبال‌شده‌ها')
    const empty = page.getByTestId('following-empty')
    await expect(empty).toContainText('هنوز چیزی را دنبال نمی‌کنید')
    await expect(page.getByTestId('following-suggestions').locator('li')).not.toHaveCount(0)
    const all = page.getByTestId('calendar-all')
    await expect(all.getByRole('link', { name: 'تقویم گوشی یا رایانه' })).toHaveAttribute('href', /^webcal:\/\/[^/]+\/calendar\/anniversaries\.ics$/)
    await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', /noindex/)
    // nothing about an account here: reminders by mail need one, and this server sends no mail
    await expect(page.getByTestId('anniversary-reminder')).toHaveCount(0)
  })

  test('follow a ruler, see its anniversaries soonest first, add them to a calendar, unfollow', async ({ page }) => {
    await page.goto('/king/reza-shah')
    await hydrated(page)
    const button = followButton(page)
    await expect(button).toHaveAttribute('aria-pressed', 'false')
    await button.click()
    await expect(button).toHaveAttribute('aria-pressed', 'true')
    await expect(button).toContainText('دنبال می‌کنید')
    await expect(page.getByTestId('follow-button').first().getByRole('status')).toContainText('در همین مرورگر')
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('iiraan-progress:follows') ?? '[]'))).toEqual(['king:reza-shah'])

    await page.goto('/following')
    await hydrated(page)
    const list = page.getByTestId('following-list')
    await expect(list).toBeVisible()
    const days = page.getByTestId('following-upcoming').locator('.fw-day-count')
    await expect(days.first()).toBeVisible()
    const counts = await days.allTextContents()
    expect(counts.length).toBeGreaterThan(1)
    const n = (s: string) => (s.includes('امروز') ? 0 : s.includes('فردا') ? 1 : Number(s.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))).replace(/\D/g, '')))
    const asNumbers = counts.map(n)
    expect(asNumbers).toEqual([...asNumbers].sort((a, b) => a - b))
    await expect(page.getByTestId('following-upcoming').locator('.fw-src').first()).toContainText('منبع')

    const cal = page.getByTestId('calendar-followed')
    await expect(cal.getByRole('link', { name: 'تقویم گوشی یا رایانه' })).toHaveAttribute('href', /^webcal:\/\/[^/]+\/calendar\/anniversaries\.ics\?f=king:reza-shah$/)
    await expect(cal.getByRole('link', { name: 'تقویم گوگل' })).toHaveAttribute('href', /^https:\/\/calendar\.google\.com\/calendar\/r\?cid=webcal%3A%2F%2F/)
    await expect(cal.getByRole('link', { name: 'دریافت پرونده (ics)' })).toHaveAttribute('href', '/calendar/anniversaries.ics?f=king:reza-shah')

    // unfollow from the list itself
    const entry = list.locator('section[aria-labelledby=fw-mine] .fw-entry:has(a[href="/king/reza-shah"])')
    await entry.getByTestId('follow-button').getByRole('button').click()
    await expect.poll(() => page.evaluate(() => JSON.parse(localStorage.getItem('iiraan-progress:follows') ?? '[]'))).toEqual([])
    await expect(page.getByTestId('following-empty')).toBeVisible()
  })

  test('follow a dynasty and an event from their pages', async ({ page }) => {
    for (const path of ['/dynasty/qajars', '/event/mashruteh']) {
      await page.goto(path)
      await hydrated(page)
      await followButton(page).click()
      await expect(followButton(page)).toHaveAttribute('aria-pressed', 'true')
    }
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('iiraan-progress:follows') ?? '[]'))).toEqual(['event:mashruteh', 'dynasty:qajars'])
    await page.goto('/following')
    await hydrated(page)
    await expect(page.getByTestId('following-list').locator('section[aria-labelledby=fw-mine] .fw-entry')).toHaveCount(2)
  })
})

test.describe('the anniversary calendar feed', () => {
  test('a followed list: a valid yearly, all-day calendar with sources', async ({ request }) => {
    const r = await request.get('/calendar/anniversaries.ics?f=king:reza-shah~event:mashruteh')
    expect(r.status()).toBe(200)
    expect(r.headers()['content-type']).toMatch(/^text\/calendar; charset=utf-8/)
    expect(r.headers()['cache-control']).toMatch(/public/)
    const body = await r.text()
    expect(body.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true)
    expect(body.trimEnd().endsWith('END:VCALENDAR')).toBe(true)
    const events = body.split('BEGIN:VEVENT').length - 1
    expect(events).toBeGreaterThan(5)
    expect(body.split('RRULE:FREQ=YEARLY').length - 1).toBe(events)
    expect(body).toMatch(/DTSTART;VALUE=DATE:2000\d{4}\r\n/)
    expect(body.replace(/\r\n[ \t]/g, '')).toContain('X-WR-CALNAME:دنبال‌شده‌های من در تاریخ ایران')
    for (const line of body.split('\r\n')) expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75)
    expect(body).not.toMatch(/[^\r]\n/)
  })

  test('the whole calendar, and a link with nothing valid in it is still a calendar', async ({ request }) => {
    const all = await (await request.get('/calendar/anniversaries.ics')).text()
    expect(all.replace(/\r\n[ \t]/g, '')).toContain('X-WR-CALNAME:سالگردهای تاریخ ایران')
    expect(all.split('BEGIN:VEVENT').length - 1).toBeGreaterThan(100)
    const junk = await request.get('/calendar/anniversaries.ics?f=%3Cscript%3E~king:nobody')
    expect(junk.status()).toBe(200)
    expect(await junk.text()).toMatch(/^BEGIN:VCALENDAR[\s\S]*END:VCALENDAR\r\n$/)
  })
})
