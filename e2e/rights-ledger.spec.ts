/* «دفتر حق» against the production build: the timeline with its centuries, the evidence and the site's reading kept
 * apart, filters that narrow the rows and the chart, and a link into the page each row comes from. */
import { test, expect, hydrated } from './fixtures'

test.describe('rights ledger', () => {
  test('rows in order, evidence and reading apart, a link to the source page', async ({ page }) => {
    await page.goto('/rights-ledger'); await hydrated(page)
    await expect(page.getByRole('heading', { level: 1 })).toContainText('حق مالک')
    const rows = page.locator('.lg-row')
    expect(await rows.count()).toBe(32)
    await expect(rows.first().locator('.lg-read')).toContainText('خوانش سایت')
    await expect(rows.first().locator('.lg-ev')).not.toContainText('خوانش سایت')
    await rows.first().getByText('منبع‌ها').click()
    expect(await rows.first().locator('.lg-refs li').count()).toBeGreaterThan(0)
    await expect(page.locator('svg[role="img"]')).toHaveAttribute('aria-label', /مانده/)
    const link = page.locator('.lg-said a').first()
    await link.click()
    await expect(page).toHaveURL(/\/(liberty|law|ownership|taxes|concessions)\//)
  })

  test('filters narrow the rows and keep the count; a century link jumps', async ({ page }) => {
    await page.goto('/rights-ledger'); await hydrated(page)
    await page.getByRole('button', { name: 'مالیات', exact: true }).click()
    const n = await page.locator('.lg-row').count()
    expect(n).toBeGreaterThan(3); expect(n).toBeLessThan(32)
    await page.getByRole('button', { name: 'تنگ‌تر' }).click()
    const m = await page.locator('.lg-row').count()
    expect(m).toBeGreaterThan(0); expect(m).toBeLessThan(n)
    for (const t of await page.locator('.lg-read strong').allInnerTexts()) expect(t).toBe('تنگ‌تر')
    await page.getByRole('button', { name: 'تنگ‌تر' }).click()
    await page.getByRole('button', { name: 'مالیات', exact: true }).click()
    expect(await page.locator('.lg-row').count()).toBe(32)
    await page.locator('.lg-jump a').last().click()
    await expect(page).toHaveURL(/#c\d+$/)
  })
})
