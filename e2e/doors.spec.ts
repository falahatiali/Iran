import { test, expect } from './fixtures'
import { DOOR_METAS } from '../src/data/doors/manifest'

for (const door of DOOR_METAS) {
  test(`the ${door.key} door lists entries and opens one with its references`, async ({ page }) => {
    await page.goto(door.path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const first = page.locator('.dr-list a').first()
    await expect(first).toBeVisible()
    await first.click()
    await expect(page.locator('.dr-refs li').first()).toBeVisible()
    expect((await page.request.get(`${door.path}/nothing-here`)).status()).toBe(404)
  })
}
