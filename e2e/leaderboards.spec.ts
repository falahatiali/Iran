/* The table of every game: an empty one invites the first player, shows the foot (how points count, first names only),
 * and the sign-in hint to a guest; /games carries the hall of all games together. */
import { asNewVisitor, dismissConsent, expect, test } from './accounts'
import { hydrated } from './fixtures'

const PAGES: [string, string][] = [
  ['/games/nard', 'تالار نردبازان'],
  ['/games/dooz', 'تالار دوزبازان'],
  ['/games/moshaereh', 'تالار شاعران'],
  ['/chistan', 'تالار چیستان‌گشایان'],
  ['/quiz', 'تالار آزمونک‌دانان'],
  ['/order', 'تالار تاریخ‌چینان'],
  ['/mapgame', 'تالار نقشه‌شناسان'],
]

for (const [path, title] of PAGES) {
  test(`${path} has its table with the rules of its points`, async ({ page }) => {
    await asNewVisitor(page)
    await page.goto(path)
    await dismissConsent(page)
    await hydrated(page)
    const lb = page.locator('.lb').first()
    await expect(lb.getByRole('heading', { name: title })).toBeVisible()
    await expect(lb.getByText('فقط نام کوچک نشان داده می‌شود')).toBeVisible()
    await expect(lb.getByRole('link', { name: 'وارد شو' })).toBeVisible()
    await expect(lb.getByText('نخستین باش')).toBeVisible({ timeout: 25_000 })
    await lb.getByRole('tab', { name: 'همیشه' }).click()
    await expect(lb.getByRole('tab', { name: 'همیشه' })).toHaveAttribute('aria-selected', 'true')
  })
}

test('/games carries the hall of all games together', async ({ page }) => {
  await asNewVisitor(page)
  await page.goto('/games')
  await hydrated(page)
  await expect(page.getByRole('heading', { name: 'تالار بزرگ' })).toBeVisible()
})
