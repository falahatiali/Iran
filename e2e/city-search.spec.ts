import { expect, test } from '@playwright/test'

test.describe('«زادگاه من»: search any city', () => {
  test('search finds Yazd and opens its generated dig', async ({ page }) => {
    await page.goto('/city')
    await page.getByRole('searchbox').fill('یزد')
    const hit = page.locator('.dig-search-results a', { hasText: 'یزد' }).first()
    await expect(hit).toBeVisible()
    await hit.click()
    await expect(page).toHaveURL(/\/city\/yazd\/?$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('یزد')
    await expect(page.locator('#layer-unknown')).toBeVisible()
    const poster = page.getByTestId('city-poster')
    await poster.scrollIntoViewIfNeeded()
    await expect(poster.locator('figure img')).toBeVisible({ timeout: 20_000 })
  })

  test('a small town dig and an unknown slug', async ({ page }) => {
    const r = await page.goto('/city/ab-pakhsh')
    expect(r?.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('آبپخش')
    const missing = await page.goto('/city/no-such-city')
    expect(missing?.status()).toBe(404)
  })

  test('the generic link preview exists for generated cities', async ({ page, request }) => {
    await page.goto('/city/yazd')
    const og = await page.locator('meta[property="og:image"]').getAttribute('content')
    expect(og).toContain('/og/city/generated.jpg')
    expect((await request.get('/og/city/generated.jpg')).status()).toBe(200)
  })

  test('the admin city log is behind the admin gate', async ({ page }) => {
    await page.goto('/admin/cities')
    await expect(page.getByTestId('admin-cities')).toHaveCount(0)
  })
})
