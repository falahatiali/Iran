/* The header: four destinations («امروز»، «کاروان»، «کاوش»، «من») and search. On a phone they sit in a bottom bar with
 * icons and labels; on desktop in the top bar. The current one is gold. The account entry stays in the header
 * (guest: ورود / ثبت‌نام; signed in: the reader's name with پنل من … خروج). Everything the old dropdowns held is on
 * /explore. */
import { accountTrigger, asNewVisitor, expect, openAccountMenu, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

const isPhone = (testInfo: { project: { name: string } }) => testInfo.project.name === 'mobile'
const DESTINATIONS = ['امروز', 'کاروان', 'کاوش', 'من']

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('desktop: the top bar has the four destinations and search; the current one is gold', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/')
  await hydrated(page)
  const nav = page.getByRole('navigation', { name: 'ناوبری اصلی' })
  await expect(nav.getByRole('link')).toHaveText(DESTINATIONS)
  await expect(page.getByRole('button', { name: 'جست‌وجو (Ctrl+K)' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'ناوبری پایین' })).toBeHidden()
  const box = await nav.boundingBox()
  expect(box!.height, 'the top row fits on one line').toBeLessThan(60)
  const caravan = nav.getByRole('link', { name: 'کاروان' })
  await expect(caravan).toHaveAttribute('aria-current', 'page')
  const gold = await caravan.evaluate((el) => getComputedStyle(el).color)
  const plain = await nav.getByRole('link', { name: 'کاوش' }).evaluate((el) => getComputedStyle(el).color)
  expect(gold).not.toBe(plain)
  await nav.getByRole('link', { name: 'کاوش' }).click()
  await expect(page).toHaveURL(/\/explore$/)
  await expect(nav.getByRole('link', { name: 'کاوش' })).toHaveAttribute('aria-current', 'page')
  await expect(caravan).not.toHaveAttribute('aria-current', 'page')
  // «من» is current on the reader's own pages
  await page.goto('/birthday')
  await expect(nav.getByRole('link', { name: 'من' })).toHaveAttribute('aria-current', 'page')
})

test('the guest account menu (desktop and phone) offers ورود and ثبت‌نام', async ({ page }) => {
  await page.goto('/')
  await hydrated(page)
  await expect(accountTrigger(page)).toHaveAccessibleName('ورود یا ثبت‌نام')
  await openAccountMenu(page)
  await expect(page.getByRole('menuitem', { name: 'ورود' })).toHaveAttribute('href', '/account/login')
  await page.getByRole('menuitem', { name: 'ثبت‌نام' }).click()
  await expect(page).toHaveURL(/\/account\/register$/)
})

test('phone: a bottom bar with icons and labels, 44px targets, nothing hidden under it', async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), 'mobile bar')
  await page.goto('/explore')
  await hydrated(page)
  await expect(page.getByRole('navigation', { name: 'ناوبری اصلی' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'منو', exact: true })).toHaveCount(0)
  const bar = page.getByRole('navigation', { name: 'ناوبری پایین' })
  await expect(bar).toBeVisible()
  await expect(bar.getByRole('link')).toHaveText(DESTINATIONS)
  for (const el of await bar.locator('a, button').all()) {
    const b = (await el.boundingBox())!
    expect(b.height).toBeGreaterThanOrEqual(44)
    expect(b.width).toBeGreaterThanOrEqual(44)
    await expect(el.locator('svg')).toHaveCount(1)
  }
  const vp = page.viewportSize()!
  const barBox = (await bar.boundingBox())!
  expect(Math.round(barBox.y + barBox.height)).toBe(vp.height)
  await expect(bar.getByRole('link', { name: 'کاوش' })).toHaveAttribute('aria-current', 'page')
  // the page's end is not covered: the body leaves room for the bar
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const footer = page.locator('footer.site-footer')
  const fb = (await footer.boundingBox())!
  expect(fb.y + fb.height).toBeLessThanOrEqual(barBox.y + 2)
  // search opens from the bar
  await bar.getByRole('button', { name: 'جست‌وجو' }).tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await bar.getByRole('link', { name: 'امروز' }).tap()
  await expect(page).toHaveURL(/\/today$/)
  await expect(bar.getByRole('link', { name: 'امروز' })).toHaveAttribute('aria-current', 'page')
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('signed in: the header shows the reader\'s name and the account links, on desktop and on a phone', async ({ page }, testInfo) => {
  const name = 'مریم منو'
  await registerAndVerify(page, unique('menu'), 'menu-gardens-2026', name)
  await page.goto('/')
  await hydrated(page)
  const trigger = accountTrigger(page)
  await expect(trigger).toHaveAccessibleName(`حساب ${name}`)
  if (!isPhone(testInfo)) await expect(trigger).toContainText(name)
  await openAccountMenu(page)
  const menu = page.locator('header [data-testid=account-menu] [role=menu]')
  await expect(menu.getByRole('menuitem')).toHaveText(['پنل من', 'پروفایل', 'کامنت‌های من', 'تنظیمات', 'خروج'])
  await menu.getByRole('menuitem', { name: 'کامنت‌های من' }).click()
  await expect(page).toHaveURL(/\/me\?tab=comments$/)
  await expect(page.locator('.ih-p-tab[aria-current=page]')).toContainText('نظر')
  await openAccountMenu(page)
  await page.getByRole('menuitem', { name: 'تنظیمات' }).click()
  await expect(page).toHaveURL(/\/me\?tab=settings$/)
  await openAccountMenu(page)
  await page.getByRole('menuitem', { name: 'پروفایل' }).click()
  await expect(page).toHaveURL(/\/u\/[^/]+$/)
  await expect(page.locator('h1.ih-p-name')).toHaveText(name)
  await openAccountMenu(page)
  await page.getByRole('menuitem', { name: 'خروج' }).click()
  await expect(trigger).toHaveAccessibleName('ورود یا ثبت‌نام')
})

test('the footers: contact is a letter to the site address; no word of open source and no GitHub link', async ({ page }) => {
  await page.goto('/explore')
  const footer = page.locator('footer.site-footer')
  await expect(footer).toContainText('مرجعی آزاد و منبع‌دار برای تاریخ ایران، از ایلام تا امروز.')
  await expect(footer.getByRole('link', { name: 'hi@iiraan.com' })).toHaveAttribute('href', 'mailto:hi@iiraan.com')
  await expect(footer).not.toContainText('متن‌باز')
  await expect(footer.locator('a[href*="github.com"]')).toHaveCount(0)
  await page.goto('/')
  const home = page.locator('footer.home-footer')
  await expect(home.getByRole('link', { name: 'تماس' })).toHaveAttribute('href', 'mailto:hi@iiraan.com')
  await expect(home.locator('a[href*="github.com"]')).toHaveCount(0)
})
