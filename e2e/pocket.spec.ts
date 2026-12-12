import { test, expect, hydrated } from './fixtures'

/** «ایران در جیب»: a saved dynasty can be read with the network cut; an unsaved page says so calmly. */
test.describe('pocket: reading without a connection', () => {
  test('a saved dynasty and its rulers open offline, an unsaved page gets the offline note', async ({ page, context }) => {
    await page.goto('/pocket')
    await hydrated(page)
    const row = page.locator('.pk-row', { hasText: 'هخامنشیان' })
    await row.getByRole('button').click()
    await expect(row.getByRole('button')).toContainText('نگه داشته شد', { timeout: 60_000 })
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('iiraan-pocket')!).packs.achaemenids.pages)).toBeGreaterThan(10)

    await context.setOffline(true)
    await page.goto('/dynasty/achaemenids')
    await expect(page.getByRole('heading', { level: 1 })).toContainText('هخامنشیان')
    await page.goto('/king/cyrus-ii')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.goto('/dynasty/zands')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('اینترنت نیست')
    await expect(page.getByRole('link', { name: 'بسته‌های نگه‌داشته‌شده' })).toBeVisible()
    await context.setOffline(false)
  })

  test('removing a pack takes it off the list', async ({ page }) => {
    await page.goto('/pocket')
    await hydrated(page)
    const row = page.locator('.pk-row', { hasText: 'زندیان' })
    await row.getByRole('button').click()
    await expect(row.getByRole('button')).toContainText('حذف', { timeout: 60_000 })
    await row.getByRole('button').click()
    await expect(row.getByRole('button')).toHaveText('نگه‌دار', { timeout: 30_000 })
  })

  test('the manifest names the site and its icons exist', async ({ request }) => {
    const m = await (await request.get('/manifest.webmanifest')).json()
    expect(m.display).toBe('standalone')
    for (const i of m.icons) expect((await request.get(i.src)).ok()).toBe(true)
  })
})
