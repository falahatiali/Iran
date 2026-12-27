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

test('the play pages open', async ({ page }) => {
  for (const [path, h1] of [['/records', /کدام بزرگ‌ترین/], ['/order', /کدام زودتر/], ['/whoami', /کدام چهرهٔ تاریخ/], ['/surprise', /یک چیز تازه/], ['/mapgame', /استان و شهر را پیدا کن/], ['/course', /هفت روز|از هیچ/], ['/classroom', /برگه‌های چاپی/]] as const) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(h1)
  }
})

test('the order game checks an answer and the map game takes a click', async ({ page }) => {
  await page.goto('/order')
  const cards = page.locator('.pl-cards button')
  await expect(cards).toHaveCount(5)
  for (let i = 0; i < 5; i++) await cards.nth(i).click()
  await page.getByRole('button', { name: 'بررسی کن' }).click()
  await expect(page.locator('.pl-result')).toContainText('ترتیب درست')
  await page.goto('/mapgame')
  await expect(page.locator('.pl-target')).toContainText('کجاست')
  await page.locator('.mg-land').first().click()
})

test('the name tool writes in Old Persian signs and a hard word shows its meaning', async ({ page }) => {
  await page.goto('/cuneiform')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/نامت را به خط میخی بنویس/)
  await page.locator('#cu-name').fill('Kuuruush')
  await expect(page.locator('.cu-signs')).toHaveText('𐎤𐎢𐎽𐎢𐏁')
  await page.goto('/taxes/iqta-nizam')
  const word = page.locator('.gl-w').first()
  await expect(word).toBeVisible()
  await word.focus()
  await expect(page.locator('.gl-tip').first()).toBeVisible()
})
