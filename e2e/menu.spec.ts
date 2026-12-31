/* The navigation. Desktop: «امروز» and «کاروان», three groups («تاریخ»، «فرهنگ و ادب»، «من») that each open a panel
 * of titled sections, «کاوش» for the whole list, and search. Phone: a bottom bar («امروز»، «کاروان»، «فهرست»، search,
 * «من»); «فهرست» opens a sheet with every section. The current place is gold in both. The account entry stays in the
 * header (guest: ورود / ثبت‌نام; signed in: the reader's name with پنل من … خروج). The footer repeats the sections. */
import { accountTrigger, asNewVisitor, expect, openAccountMenu, registerAndVerify, test, unique } from './accounts'
import { hydrated } from './fixtures'

const isPhone = (testInfo: { project: { name: string } }) => testInfo.project.name === 'mobile'
const TOP_ROW = ['امروز', 'کاروان', 'تاریخ', 'فرهنگ و ادب', 'من', 'کاوش']
const BAR = ['امروز', 'کاروان', 'فهرست', 'جست‌وجو', 'من']
/** Pages every visitor must be able to reach from the menus, wherever they are. */
const MAJOR = ['/explore#dynasties', '/kings', '/timeline', '/civilizations', '/city', '/name', '/shahnameh', '/library', '/festivals', '/cylinder', '/quiz', '/chistan', '/passport', '/following', '/provinces', '/birthday', '/journeys', '/archives', '/property']

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('desktop: the top row names the sections on one line; the current place is gold', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/')
  await hydrated(page)
  const nav = page.getByRole('navigation', { name: 'ناوبری اصلی' })
  await expect(nav.locator(':scope > a, :scope > .ih-dd > button')).toHaveText(TOP_ROW)
  await expect(page.getByRole('button', { name: 'جست‌وجو (Ctrl+K)' })).toBeVisible()
  await expect(page.getByRole('navigation', { name: 'ناوبری پایین' })).toBeHidden()
  expect((await nav.boundingBox())!.height, 'the top row fits on one line').toBeLessThan(60)
  const caravan = nav.getByRole('link', { name: 'کاروان' })
  await expect(caravan).toHaveAttribute('aria-current', 'page')
  const gold = await caravan.evaluate((el) => getComputedStyle(el).color)
  const plain = await nav.getByRole('link', { name: 'کاوش' }).evaluate((el) => getComputedStyle(el).color)
  expect(gold).not.toBe(plain)
  await nav.getByRole('link', { name: 'کاوش' }).click()
  await expect(page).toHaveURL(/\/explore$/)
  await expect(nav.getByRole('link', { name: 'کاوش' })).toHaveAttribute('aria-current', 'page')
  await expect(caravan).not.toHaveAttribute('aria-current', 'page')
  // a page deep inside a section lights that section's group
  for (const [path, group] of [['/king/cyrus-ii', 'history'], ['/library', 'culture'], ['/birthday', 'me']] as const) {
    await page.goto(path)
    await expect(page.locator(`[data-testid=nav-${group}] > button`)).toHaveClass(/ih-dd-active/)
    await expect(nav.locator('.ih-dd-active')).toHaveCount(1)
  }
})

test('desktop: the three panels together reach every major section, and a panel stays inside the window', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/')
  await hydrated(page)
  const hrefs: string[] = []
  for (const width of [1280, 1024]) {
    await page.setViewportSize({ width, height: 800 })
    expect((await page.getByRole('navigation', { name: 'ناوبری اصلی' }).boundingBox())!.height).toBeLessThan(60)
    for (const id of ['history', 'culture', 'me']) {
      const trigger = page.locator(`[data-testid=nav-${id}] > button`)
      await trigger.click()
      const panel = page.locator(`[data-testid=nav-${id}] [role=menu]`)
      await expect(panel).toBeVisible()
      await expect(trigger).toHaveAttribute('aria-expanded', 'true')
      const b = (await panel.boundingBox())!
      expect(b.x, `${id} at ${width}`).toBeGreaterThanOrEqual(0)
      expect(b.x + b.width, `${id} at ${width}`).toBeLessThanOrEqual(width)
      await expect(panel.locator('.ih-mega-title').first()).toBeVisible()
      await expect(panel.getByRole('menuitem', { name: 'همهٔ بخش‌های سایت در «کاوش»' })).toHaveAttribute('href', '/explore')
      for (const b of await panel.locator('.ih-dd-more').all()) await b.click()
      hrefs.push(...await panel.locator('a[role=menuitem]').evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? '')))
      await page.keyboard.press('Escape')
      await expect(panel).toBeHidden()
    }
  }
  for (const h of MAJOR) expect(hrefs, h).toContain(h)
  // only one panel is open at a time, and a choice takes the reader there
  await page.locator('[data-testid=nav-history] > button').click()
  await page.locator('[data-testid=nav-culture] > button').click()
  await expect(page.locator('[data-testid=nav-history] [role=menu]')).toBeHidden()
  await page.locator('[data-testid=nav-culture]').getByRole('menuitem', { name: 'شاهنامه' }).click()
  await expect(page).toHaveURL(/\/shahnameh$/)
  await expect(page.locator('[data-testid=nav-culture] [role=menu]')).toBeHidden()
  await expect(page.locator('[data-testid=nav-culture] > button')).toHaveClass(/ih-dd-active/)
})

test('desktop keyboard: arrows walk a panel across its sections, Escape returns to the trigger', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/timeline')
  await hydrated(page)
  const trigger = page.locator('[data-testid=nav-history] > button')
  await trigger.focus()
  await page.keyboard.press('Enter')
  const items = page.locator('[data-testid=nav-history]').getByRole('menuitem')
  await expect(items.first()).toBeFocused()
  await page.keyboard.press('End')
  await expect(items.last()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(items.first()).toBeFocused()
  await page.keyboard.press('ArrowDown')
  await expect(items.nth(1)).toBeFocused()
  await expect(items.nth(1)).toHaveAttribute('aria-current', 'page')
  await page.keyboard.press('Escape')
  await expect(trigger).toBeFocused()
  await expect(trigger).toHaveAttribute('aria-expanded', 'false')
  // the dynasties link lands on the list itself, clear of the sticky header
  await trigger.click()
  await items.first().click()
  await expect(page).toHaveURL(/\/explore#dynasties$/)
  await expect(page.getByRole('heading', { name: 'همهٔ دودمان‌ها و فرمانروایان' })).toBeInViewport()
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
  await page.goto('/today')
  await hydrated(page)
  await expect(page.getByRole('navigation', { name: 'ناوبری اصلی' })).toBeHidden()
  await expect(page.getByRole('button', { name: 'منو', exact: true })).toHaveCount(0)
  const bar = page.getByRole('navigation', { name: 'ناوبری پایین' })
  await expect(bar).toBeVisible()
  await expect(bar.locator('a, button')).toHaveText(BAR)
  for (const el of await bar.locator('a, button').all()) {
    const b = (await el.boundingBox())!
    expect(b.height).toBeGreaterThanOrEqual(44)
    expect(b.width).toBeGreaterThanOrEqual(44)
    await expect(el.locator('svg')).toHaveCount(1)
  }
  const vp = page.viewportSize()!
  const barBox = (await bar.boundingBox())!
  expect(Math.round(barBox.y + barBox.height)).toBe(vp.height)
  await expect(bar.getByRole('link', { name: 'امروز' })).toHaveAttribute('aria-current', 'page')
  await expect(bar.getByRole('button', { name: 'فهرست' })).not.toHaveAttribute('data-active', 'true')
  // the page's end is not covered: the body leaves room for the bar
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
  const footer = page.locator('footer.site-footer')
  const fb = (await footer.boundingBox())!
  expect(fb.y + fb.height).toBeLessThanOrEqual(barBox.y + 2)
  // search opens from the bar
  await bar.getByRole('button', { name: 'جست‌وجو' }).tap()
  await expect(page.getByRole('dialog')).toBeVisible()
  // the field takes focus a moment after the dialog shows; Escape pressed before that goes nowhere
  await expect(page.getByRole('dialog').getByRole('combobox')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toBeHidden()
  await bar.getByRole('link', { name: 'من' }).tap()
  await expect(page).toHaveURL(/\/passport$/)
  await expect(bar.getByRole('link', { name: 'من' })).toHaveAttribute('aria-current', 'page')
  // on a page that is none of the bar's own, «فهرست» is the lit one
  await page.goto('/timeline')
  await hydrated(page)
  await expect(bar.getByRole('button', { name: 'فهرست' })).toHaveAttribute('data-active', 'true')
  await expect(bar.locator('[aria-current=page]')).toHaveCount(0)
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)
  expect(overflow).toBeLessThanOrEqual(0)
})

test('phone: «فهرست» opens every section in a sheet; it marks the current page, traps focus and closes cleanly', async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), 'mobile sheet')
  await page.goto('/timeline')
  await hydrated(page)
  const toggle = page.getByRole('navigation', { name: 'ناوبری پایین' }).getByRole('button', { name: 'فهرست' })
  await expect(toggle).toHaveAttribute('aria-expanded', 'false')
  await toggle.tap()
  const sheet = page.getByRole('dialog', { name: 'فهرست سایت' })
  await expect(sheet).toBeVisible()
  await expect(sheet.getByRole('button', { name: 'بستن فهرست' })).toBeFocused()
  await expect(sheet.getByRole('heading')).toHaveText(['فرمانروایان و دودمان‌ها', 'رویدادها و نبردها', 'دوره‌ها و سال‌ها', 'ادبیات و اسناد', 'مردم، واژه‌ها و پول', 'جشن‌ها و جاها', 'سفر من', 'تو در تاریخ', 'بازی و هر روز', 'دربارهٔ سایت'])
  for (const b of await sheet.locator('.ih-sheet-more button').all()) await b.click()
  const hrefs = await sheet.getByRole('link').evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''))
  for (const h of [...MAJOR, '/today', '/', '/explore', '/about']) expect(hrefs, h).toContain(h)
  expect(new Set(hrefs).size, 'a page is listed once').toBe(hrefs.length)
  await expect(sheet.locator('[aria-current=page]')).toHaveText(['گاه‌شمار سراسری'])
  for (const el of await sheet.locator('a, button').all()) {
    const b = (await el.boundingBox())!
    expect(b.height).toBeGreaterThanOrEqual(44)
    expect(b.width).toBeGreaterThanOrEqual(44)
  }
  const box = (await sheet.boundingBox())!
  const vp = page.viewportSize()!
  expect(box.y).toBeGreaterThan(0)
  expect(Math.round(box.y + box.height)).toBe(vp.height)
  // the page behind does not scroll, and Tab stays inside
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).toBe('hidden')
  await sheet.getByRole('button', { name: 'بستن فهرست' }).focus()
  await page.keyboard.press('Shift+Tab')
  expect(await page.evaluate(() => !!document.activeElement?.closest('[role=dialog]'))).toBe(true)
  await page.keyboard.press('Tab')
  await expect(sheet.getByRole('button', { name: 'بستن فهرست' })).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(sheet).toHaveCount(0)
  await expect(toggle).toBeFocused()
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
  // the shade closes it too; a link takes the reader there and the sheet is gone
  await toggle.tap()
  await page.locator('.ih-sheet-shade').tap({ position: { x: 20, y: 20 } })
  await expect(sheet).toHaveCount(0)
  await toggle.tap()
  await sheet.getByRole('link', { name: 'جشن‌های ایرانی' }).tap()
  await expect(page).toHaveURL(/\/festivals$/)
  await expect(sheet).toHaveCount(0)
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).overflow)).not.toBe('hidden')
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
  // the sections again, as four titled columns of links
  const cols = footer.getByRole('navigation', { name: 'پیوندهای پانویس' })
  await expect(cols.locator('.ft-title')).toHaveText(['تاریخ', 'فرهنگ و ادب', 'سفر من', 'هر روز'])
  const hrefs = await cols.getByRole('link').evaluateAll((els) => els.map((e) => e.getAttribute('href') ?? ''))
  for (const h of [...MAJOR, '/start', '/about', '/about#privacy', '/explore', '/today']) expect(hrefs, h).toContain(h)
  await expect(cols.locator('[aria-current=page]')).toHaveText(['کاوش: همهٔ بخش‌ها'])
  for (const el of await cols.getByRole('link').all()) expect((await el.boundingBox())!.height).toBeGreaterThanOrEqual(44)
  await expect(footer.getByRole('navigation', { name: 'رویدادهای کلیدی' }).getByRole('link')).toHaveCount(5)
  expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0)
  await page.goto('/')
  const home = page.locator('footer.home-footer')
  await expect(home.getByRole('link', { name: 'تماس' })).toHaveAttribute('href', 'mailto:hi@iiraan.com')
  await expect(home.locator('a[href*="github.com"]')).toHaveCount(0)
})

test('desktop: a panel section shows seven choices, the rest open behind «بیشتر»; new pages carry «تازه»', async ({ page }, testInfo) => {
  test.skip(isPhone(testInfo), 'desktop header')
  await page.goto('/'); await hydrated(page)
  await page.locator('[data-testid=nav-history] > button').click()
  const sec = page.getByRole('group', { name: 'رویدادها و نبردها' })
  await expect(sec.locator('a[role=menuitem]')).toHaveCount(7)
  const more = sec.locator('.ih-dd-more')
  await expect(more).toContainText('بیشتر')
  await more.click()
  await expect(sec.getByRole('menuitem', { name: /قباله‌خانه/ })).toBeVisible()
  await expect(page.locator('[data-testid=nav-history] .ih-dd-new').first()).toBeVisible()
})

test('phone: the sheet shows seven choices a section, and «بیشتر» opens the rest', async ({ page }, testInfo) => {
  test.skip(!isPhone(testInfo), 'phone sheet')
  await page.goto('/'); await hydrated(page)
  await page.getByRole('button', { name: 'فهرست' }).click()
  const sec = page.locator('.ih-sheet-sec', { hasText: 'رویدادها و نبردها' })
  await expect(sec.locator('li:not(.ih-sheet-more)')).toHaveCount(7)
  await sec.getByRole('button', { name: /بیشتر/ }).click()
  await expect(sec.getByRole('link', { name: /قباله‌خانه/ })).toBeVisible()
})
