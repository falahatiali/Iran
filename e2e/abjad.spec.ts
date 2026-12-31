/* «ابجدیار»: the sum of a name, the example Iranica works out, and the year check. */
import { test, expect, hydrated } from './fixtures'

test('a name is counted letter by letter and the sum is shown', async ({ page }) => {
  await page.goto('/abjad'); await hydrated(page)
  await page.getByLabel('نام، واژه یا مصراع').fill('علی')
  await expect(page.getByTestId('ab-sum')).toHaveText('۱۱۰')
  await expect(page.locator('.ab-letters li')).toHaveCount(3)
  await expect(page).toHaveURL(/\?t=/)
})

test('the Akbar Shah example from Iranica matches 1014 and the page says so; a nearby year shows the gap', async ({ page }) => {
  await page.goto('/abjad'); await hydrated(page)
  await page.getByRole('button', { name: 'فوت اکبر شه' }).click()
  await expect(page.getByTestId('ab-sum')).toHaveText('۱۰۱۴')
  await expect(page.getByTestId('ab-chrono')).toContainText('درست درمی‌آید')
  await page.getByLabel('سالِ مورد نظر (اختیاری)').fill('1020')
  await expect(page.getByTestId('ab-chrono')).toContainText('۶ کم')
  await expect(page.getByRole('link', { name: /ABJAD/ })).toHaveAttribute('href', /iranicaonline\.org\/articles\/abjad/)
})

test('a link with a text opens already counted; Persian-only letters are shown as valueless', async ({ page }) => {
  await page.goto('/abjad?t=%DA%AF%D9%84'); await hydrated(page)
  await expect(page.getByTestId('ab-sum')).toHaveText('۳۰')
  await expect(page.locator('.ab-letters li').first()).toContainText('بی‌ارزش')
})
