/* «پروندهٔ شاهنامه»: a dossier with counts read from the poem text, the answer card of the site search, and the
 * kin game «راه خون». Every bayt on these pages is printed from the poem files, so the test reads real verses. */
import { readFileSync } from 'node:fs'
import { test, expect, hydrated } from './fixtures'

const stats = JSON.parse(readFileSync(new URL('../src/data/shahnameh/dossier/stats.json', import.meta.url), 'utf8')) as { people: Record<string, { bayts: number; stories: unknown[] }> }
const fa = (n: number) => n.toLocaleString('fa-IR')

test.describe('Shahnameh dossier', () => {
  test('Rostam: counts, bloodline, the book of justice and story mode', async ({ page }) => {
    await page.goto('/shahnameh/character/rostam')
    await hydrated(page)
    await expect(page.getByRole('heading', { level: 1, name: 'رستم' })).toBeVisible()
    const tiles = page.locator('.par-tile')
    await expect(tiles.nth(0)).toContainText(fa(stats.people.rostam.bayts))
    await expect(tiles.nth(1)).toContainText(fa(stats.people.rostam.stories.length))
    await expect(page.locator('.par-small').first()).toContainText('۱۹ داستان موجود در سایت')

    const father = page.getByRole('list', { name: 'از سوی پدر' })
    await expect(father.locator('.par-bead')).toHaveText(['رستم', 'زال', 'سام', 'نریمان', 'گرشاسپ'])
    const mother = page.getByRole('list', { name: 'از سوی مادر' })
    await expect(mother.locator('.par-bead')).toHaveText(['رستم', 'رودابه', 'مهراب', 'ضحاک', 'مرداس'])
    // «ضحاک بودیش پنجم پدر»: the link to Zahhak points at its bayt
    await expect(mother.getByRole('link', { name: 'بیت سند' }).nth(2)).toHaveAttribute('href', '/shahnameh/rostam-esfandiar?view=poem#v-1590-18')

    const dad = page.locator('.par-dad > li')
    await expect(dad).toHaveCount(9)
    const hamavaran = page.locator('#dad-hamavaran')
    await expect(hamavaran).toContainText('بیاوردم از بند کاوس را')
    await expect(hamavaran.locator('.par-quote a').last()).toHaveAttribute('href', '/shahnameh/rostam-esfandiar?view=poem#v-1592-13')
    await expect(hamavaran.locator('.par-view')).toContainText('برداشت ما')
    await expect(page.locator('#dad-free')).toContainText('یکی بندهٔ آفریننده‌ام')

    // story mode steps through the facts on its own screen
    await page.getByRole('button', { name: /حالت روایت/ }).click()
    const show = page.getByRole('dialog', { name: 'حالت روایت: رستم' })
    await expect(show).toBeVisible()
    await expect(show.locator('.par-show-big')).toHaveText('رستم')
    await show.getByRole('button', { name: 'ایست' }).click()
    await show.getByRole('button', { name: 'بعدی' }).click()
    await expect(show.locator('.par-show-big')).toHaveText(`${fa(stats.people.rostam.bayts)} بیت`)
    await show.getByRole('button', { name: 'بستن' }).click()
    await expect(show).toBeHidden()

    // a bead opens the next dossier
    await father.getByRole('link', { name: 'زال' }).click()
    await expect(page).toHaveURL(/\/shahnameh\/character\/zal$/)
    await expect(page.getByRole('heading', { level: 1, name: 'زال' })).toBeVisible()
  })

  test('the Shahnameh landing page shows the four new doors under the hero', async ({ page }) => {
    await page.goto('/shahnameh')
    await hydrated(page)
    const doors = page.getByRole('region', { name: 'شاهنامه را فقط نخوان؛ در آن بگرد' })
    await expect(doors.locator('.shn-door')).toHaveCount(4)
    await expect(doors.locator('.shn-doors-lead')).toHaveText('از یک نام شروع کن و راهت را خودت انتخاب کن.')
    await expect(doors.locator('.shn-doors-note')).toContainText('شمارش‌ها از ۱۹ داستانِ همین سایت است')
    await expect(doors.getByRole('link', { name: /پروندهٔ چهره‌ها/ })).toHaveAttribute('href', '/shahnameh/character')
    await expect(doors.getByRole('link', { name: /بازی راه خون/ })).toHaveAttribute('href', '/shahnameh/rah-khun')
    await expect(doors.getByRole('link', { name: /رازهای رستم و سهراب/ })).toHaveAttribute('href', '/shahnameh/sohrab?view=secrets')
    // the hero points down at them
    await expect(page.locator('.shn-hero-new')).toHaveAttribute('href', '#doors')
    // the story-mode door opens Rostam's dossier with the show already running
    await doors.getByRole('link', { name: /حالت روایت/ }).click()
    await expect(page).toHaveURL(/\/shahnameh\/character\/rostam#revayat$/)
    await expect(page.getByRole('dialog', { name: 'حالت روایت: رستم' })).toBeVisible()
  })

  test('the site search answers a name with the dossier card', async ({ page }) => {
    await page.goto('/shahnameh/character')
    await hydrated(page)
    await page.keyboard.press('Control+k')
    const dialog = page.getByRole('dialog', { name: 'جست‌وجو' })
    await dialog.getByRole('combobox').fill('سهراب')
    const card = dialog.getByTestId('shahnameh-answer')
    await expect(card).toContainText(`${fa(stats.people.sohrab.bayts)} بیت`)
    await expect(card).toContainText('داستان موجود در سایت')
    await card.click()
    await expect(page).toHaveURL(/\/shahnameh\/character\/sohrab$/)
  })

  test('«راه خون»: from Sohrab to Zal in two ties, then the card', async ({ page, request }) => {
    await page.goto('/shahnameh/rah-khun?from=sohrab&to=zal')
    await hydrated(page)
    await expect(page.locator('.rah-end b')).toHaveText(['سهراب', 'زال'])
    // a wrong turn and one step back
    await page.getByRole('button', { name: /مادر\s*تهمینه/ }).click()
    await page.getByRole('button', { name: 'یک قدم برگرد' }).click()
    await page.getByRole('button', { name: /پدر\s*رستم/ }).click()
    await page.getByRole('button', { name: /پدر\s*زال/ }).click()
    await expect(page.getByRole('heading', { name: 'رسیدی!' })).toBeVisible()
    await expect(page.locator('.rah-score')).toHaveText('۲ پیوند')
    await expect(page.getByText('کوتاه‌ترین راه را پیدا کردی.')).toBeVisible()
    await expect(page.locator('.sc-card')).toBeVisible({ timeout: 30_000 })

    const png = await request.get('/card/rah-khun/sohrab.zal.2/wide')
    expect(png.status()).toBe(200)
    expect(png.headers()['content-type']).toContain('image/png')
    // a result shorter than the shortest road has no card
    expect((await request.get('/card/rah-khun/sohrab.zal.1/wide')).status()).toBe(404)

    // without a pair in the address, the day's puzzle opens
    await page.goto('/shahnameh/rah-khun')
    await hydrated(page)
    await expect(page.locator('.par-kicker').first()).toHaveText('معمای امروز')
    await expect(page.locator('.rah-opt').first()).toBeVisible()
  })
})
