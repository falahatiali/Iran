/* The header menu: a short top row with grouped dropdowns on desktop, an accordion in the drawer on a phone, and the
 * account entry (guest: ورود / ثبت‌نام; signed in: the reader's name with پنل من … خروج). */
import { accountTrigger, asNewVisitor, expect, openAccountMenu, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

const isPhone = (testInfo: { project: { name: string } }) => testInfo.project.name === 'mobile'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('desktop: a short top row; a group opens on click and by keyboard, and closes on Escape and outside clicks', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/')
  await hydrated(page)
  const nav = page.getByRole('navigation', { name: 'ناوبری اصلی' })
  await expect(nav).toBeVisible()
  // top row: two links and four groups, nothing else
  await expect(nav.locator(':scope > a, :scope > .ih-dd')).toHaveCount(6)
  const box = await nav.boundingBox()
  expect(box!.height, 'the top row fits on one line').toBeLessThan(60)

  const history = nav.getByRole('button', { name: 'تاریخ' })
  await history.click()
  await expect(history).toHaveAttribute('aria-expanded', 'true')
  const menu = nav.getByTestId('nav-history').getByRole('menu')
  await expect(menu.getByRole('menuitem', { name: 'فرمانروایان' })).toBeVisible()
  // opening another group closes the first
  await nav.getByRole('button', { name: 'رویدادها' }).click()
  await expect(history).toHaveAttribute('aria-expanded', 'false')
  await page.evaluate(() => document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })))
  await expect(nav.getByRole('button', { name: 'رویدادها' })).toHaveAttribute('aria-expanded', 'false')

  // keyboard: ArrowDown opens on the first item, arrows move, Escape returns to the trigger
  await history.focus()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('menuitem').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(menu.getByRole('menuitem').nth(1)).toBeFocused()
  await page.keyboard.press('End')
  await expect(menu.getByRole('menuitem').last()).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(history).toBeFocused()
  await expect(menu).toBeHidden()
  // Enter on a focused trigger opens it on the first item, and Enter follows the link
  await page.keyboard.press('Enter')
  await expect(menu.getByRole('menuitem').first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/\/kings$/)
  await expect(menu).toBeHidden()
  await expect(history).toHaveClass(/ih-dd-active/)
})

test('desktop: the guest account menu offers ورود and ثبت‌نام', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/')
  await hydrated(page)
  await expect(accountTrigger(page)).toHaveAccessibleName('ورود یا ثبت‌نام')
  await openAccountMenu(page)
  await expect(page.getByRole('menuitem', { name: 'ورود' })).toHaveAttribute('href', '/account/login')
  await page.getByRole('menuitem', { name: 'ثبت‌نام' }).click()
  await expect(page).toHaveURL(/\/account\/register$/)
})

test('phone: the drawer is an accordion with the account links on top', async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), 'mobile drawer')
  await page.goto('/')
  await hydrated(page)
  await expect(page.getByRole('navigation', { name: 'ناوبری اصلی' })).toBeHidden()
  const toggle = page.getByRole('button', { name: 'منو', exact: true })
  await toggle.click()
  const drawer = page.locator('#mobile-nav')
  await expect(drawer.getByRole('link', { name: 'ورود', exact: true })).toBeVisible()
  await expect(drawer.getByRole('link', { name: 'ثبت‌نام' })).toBeVisible()
  const events = drawer.getByRole('button', { name: 'رویدادها' })
  await expect(events).toHaveAttribute('aria-expanded', 'false')
  await expect(drawer.getByRole('link', { name: 'انقلاب مشروطه' })).toBeHidden()
  await events.tap()
  await expect(events).toHaveAttribute('aria-expanded', 'true')
  // only one section open at a time
  await drawer.getByRole('button', { name: 'کاوش' }).tap()
  await expect(events).toHaveAttribute('aria-expanded', 'false')
  await drawer.getByRole('link', { name: 'ایران من' }).tap()
  await expect(page).toHaveURL(/\/provinces$/)
  await expect(drawer).toBeHidden()
  // the drawer reopens with the current section expanded; Escape closes it
  await toggle.click()
  await expect(drawer.getByRole('button', { name: 'کاوش' })).toHaveAttribute('aria-expanded', 'true')
  await page.keyboard.press('Escape')
  await expect(drawer).toBeHidden()
  // the whole drawer fits the phone's width
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('signed in: the header shows the reader\'s name and the account links, on desktop and in the drawer', async ({ page }, testInfo) => {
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
  if (isPhone(testInfo)) {
    await page.getByRole('button', { name: 'منو', exact: true }).click()
    const who = page.locator('#mobile-nav .ih-drawer-account')
    await expect(who).toContainText(name)
    await expect(who.getByRole('link', { name: 'پنل من' })).toBeVisible()
    await who.getByRole('button', { name: 'خروج' }).tap()
  } else {
    await openAccountMenu(page)
    await page.getByRole('menuitem', { name: 'خروج' }).click()
  }
  await expect(trigger).toHaveAccessibleName('ورود یا ثبت‌نام')
})
