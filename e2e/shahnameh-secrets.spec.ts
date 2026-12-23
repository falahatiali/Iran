/* The «رازها» tab of Rostam and Sohrab: the carpet of 1,057 bayts, the seven shut doors and the banners of
 * the Iranian camp. Every verse there is printed from the poem text, so the test reads real bayts. */
import { test, expect, hydrated } from './fixtures'

test.describe('Shahnameh secrets tab', () => {
  test('the carpet lights the four bayts that hold both «پدر» and «پسر»', async ({ page }) => {
    await page.goto('/shahnameh/sohrab?view=secrets')
    await hydrated(page)
    await expect(page.getByRole('tab', { name: 'رازها' })).toHaveAttribute('aria-selected', 'true')
    const carpet = page.getByRole('group', { name: /فرش داستان/ })
    await expect(carpet.locator('.raz-knot')).toHaveCount(1057)

    // the first preset is on when the tab opens
    await expect(page.getByRole('button', { name: 'پدر و پسر در یک بیت' })).toHaveAttribute('aria-pressed', 'true')
    await expect(carpet.locator('.raz-knot.is-on')).toHaveCount(4)
    await expect(page.locator('.raz-count')).toContainText('۷۵۶')

    // a knot opens its bayt, with a link into the full poem
    await page.locator('.raz-hits').getByRole('button', { name: /بیت ۹۱۰/ }).click()
    const picked = page.locator('.raz-picked')
    await expect(picked).toContainText('پسر پیش چشم پدر خوار گشت')
    await expect(picked.getByRole('link')).toHaveAttribute('href', '/shahnameh/sohrab?view=poem#v-1476-29')

    // another word, then a word of the reader's own
    await page.getByRole('button', { name: 'نوشدارو', exact: true }).click()
    await expect(carpet.locator('.raz-knot.is-on')).toHaveCount(1)
    await page.getByLabel('واژهٔ دلخواه').fill('رستم')
    await page.getByRole('button', { name: 'بگرد' }).click()
    await expect(page.locator('.raz-count')).toContainText('۸۳ بار')
  })

  test('seven doors, each with Ferdowsi\'s bayts and who knew what', async ({ page }) => {
    await page.goto('/shahnameh/sohrab?view=secrets')
    await hydrated(page)
    const doors = page.locator('.raz-door')
    await expect(doors).toHaveCount(7)
    const denial = page.locator('#raz-denial')
    await expect(denial).toContainText('من ایدون گمانم که تو رستمی')
    await expect(denial).toContainText('چنین داد پاسخ که رستم نیم')
    await expect(denial.locator('.raz-know li')).toHaveCount(2)
    await expect(page.locator('.raz-ours')).toContainText('این برداشت ماست')

    // a door shows itself on the carpet
    await page.locator('#raz-zhende-razm').getByRole('button', { name: 'این در را روی فرش ببین' }).click()
    await expect(page.locator('.raz-knot.is-on')).toHaveCount(5)
    await expect(page.locator('.raz-picked')).toContainText('سوی روشنی آی')
  })

  test('the banners: Hojir names every pavilion but one', async ({ page }) => {
    await page.goto('/shahnameh/sohrab?view=secrets')
    await hydrated(page)
    const banners = page.locator('.raz-banner')
    await expect(banners).toHaveCount(6)
    const dragon = banners.filter({ hasText: 'اژدها' })
    await expect(dragon).not.toContainText('رستم')
    await dragon.getByRole('button', { name: 'این درفشِ که بود؟' }).click()
    await expect(dragon).toContainText('این درفشِ رستم بود.')
  })

  test('the story page leads to the tab, and stories without secrets have no such tab', async ({ page }) => {
    await page.goto('/shahnameh/sohrab')
    await hydrated(page)
    await expect(page.getByText('«رستم نیم»')).toBeVisible()
    await page.getByRole('button', { name: /دیدن رازها/ }).click()
    await expect(page).toHaveURL(/view=secrets/)
    await expect(page.getByRole('heading', { level: 2, name: 'فرشِ رستم و سهراب' })).toBeVisible()

    await page.goto('/shahnameh/zal?view=secrets')
    await hydrated(page)
    await expect(page.getByRole('tab', { name: 'رازها' })).toHaveCount(0)
    await expect(page.getByRole('tab', { name: 'روایت' })).toHaveAttribute('aria-selected', 'true')
  })
})
