/* «کلاس من» against the production build: a teacher makes a class and adds lessons, two students come in and
 * answer, the teacher sees the table; the key, the teacher's link, removals and what is refused. */
import { test, expect, hydrated, otherVisitor } from './fixtures'

test.describe.configure({ mode: 'serial' })

test('a class from the teacher\'s desk to the students\' bench and back to the table', async ({ page, browser, request }, testInfo) => {
  test.setTimeout(90_000)
  await page.goto('/class')
  await hydrated(page)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('کلاس من')
  // a name that is not one is refused with a reason
  await page.getByRole('button', { name: 'کلاس را بساز' }).click()
  await expect(page.getByRole('alert')).toContainText('نام کلاس را بنویس')
  // a Latin digit in a class's name becomes a Persian one
  await page.getByLabel('نام کلاس').fill(`هفتم ${2}`)
  await page.getByLabel(/نام معلم/).fill('خانم رضایی')
  await page.getByRole('button', { name: 'کلاس را بساز' }).click()
  await expect(page).toHaveURL(/\/class\/[a-z2-9]{7}$/)
  const code = page.url().split('/').pop()!
  await hydrated(page)

  // the teacher's desk
  await expect(page.locator('.kl-kicker')).toHaveText('میز معلم')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('هفتم ۲')
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)
  await expect(page.locator('.kl-link')).toHaveText(new RegExp(`/class/${code}$`))
  await page.getByLabel('درس تازه').selectOption('dynasty:safavids')
  await page.getByRole('button', { name: 'درس را بگذار' }).click()
  await expect(page.locator('.kl-lessons > li')).toHaveCount(1)
  await page.getByLabel('درس تازه').selectOption('mix')
  await page.getByRole('button', { name: 'درس را بگذار' }).click()
  await expect(page.locator('.kl-lesson-head b')).toHaveText(['صفویان', 'آزمون درهم از تاریخ ایران'])
  await page.getByRole('button', { name: 'دیدن پرسش‌ها' }).first().click()
  await expect(page.locator('.kl-peek li')).toHaveCount(8)
  await expect(page.locator('.kl-root')).toContainText('هنوز کسی نیامده')
  // the invitation card
  const card = await request.get(`/card/class/${code}/post`)
  expect(card.status()).toBe(200)
  expect(card.headers()['content-type']).toBe('image/png')

  // a student comes in with the class link: no desk, a name first
  const ctx = await otherVisitor(browser)
  const sara = await ctx.newPage()
  await sara.goto(`/class/${code}`)
  await hydrated(sara)
  await expect(sara.locator('.kl-kicker')).toHaveText('کلاس تاریخ ایران')
  await expect(sara.getByRole('heading', { level: 1 })).toHaveText('هفتم ۲')
  await expect(sara.locator('.kl-table')).toHaveCount(0)
  await sara.getByRole('button', { name: 'وارد کلاس شو' }).click()
  await expect(sara.getByRole('alert')).toContainText('نام کوچکت را بنویس')
  await sara.getByLabel(/نام کوچک تو/).fill('سارا')
  await sara.getByRole('button', { name: 'وارد کلاس شو' }).click()
  await expect(sara.getByRole('heading', { name: 'سلام سارا' })).toBeVisible()
  await expect(sara.locator('.kl-lessons > li')).toHaveCount(2)
  await expect(sara.locator('.kl-lessons > li').first().getByRole('link', { name: 'اول درس را بخوان' })).toHaveAttribute('href', '/dynasty/safavids')

  // eight questions, one at a time; then the review with the facts
  await sara.locator('.kl-lessons > li').first().getByRole('button', { name: 'شروع پرسش‌ها' }).click()
  for (let i = 0; i < 8; i++) {
    await expect(sara.locator('.kl-progress')).toHaveText(new RegExp(`^پرسش ${'۱۲۳۴۵۶۷۸'[i]} از ۸$`))
    if (i === 7) await sara.getByRole('button', { name: 'نمی‌دانم، بعدی' }).click()
    else await sara.locator('.kl-opt').first().click()
  }
  await expect(sara.locator('.kl-big')).toHaveText(/^[۰-۸] از ۸$/)
  await expect(sara.locator('.kl-review')).toContainText('این نمره در جدول کلاس نشست.')
  await expect(sara.locator('.kl-answers li')).toHaveCount(8)
  await expect(sara.locator('.kl-answers li').last()).toContainText('بی‌جواب.')
  await expect(sara.locator('.kl-fact a').first()).toHaveAttribute('href', '/dynasty/safavids')
  const first = (await sara.locator('.kl-big').textContent())!
  // a second try is practice and does not change the table
  await sara.getByRole('button', { name: 'دوباره (تمرین)' }).click()
  for (let i = 0; i < 8; i++) await sara.getByRole('button', { name: 'نمی‌دانم، بعدی' }).click()
  await expect(sara.locator('.kl-big')).toHaveText('۰ از ۸')
  await expect(sara.locator('.kl-review')).toContainText(`نمرهٔ تو در جدول کلاس همان بار اول است: ${first}.`)
  await sara.getByRole('button', { name: 'برگرد به درس‌ها' }).click()
  await expect(sara.locator('.kl-lessons > li').first()).toContainText(`نمرهٔ تو: ${first}`)
  await expect(sara.locator('.kl-root')).toContainText('۱ از ۲ درس را انجام داده‌ای.')
  // coming back later, the browser still knows the student
  await sara.goto('/class')
  await hydrated(sara)
  await expect(sara.locator('.kl-mine a')).toContainText('دانش‌آموز این کلاسی')

  // the teacher's table has the first score, and prints
  await page.reload()
  await hydrated(page)
  const row = page.locator('.kl-table tbody tr')
  await expect(row).toHaveCount(1)
  await expect(row.locator('th')).toHaveText('سارا')
  await expect(row.locator('td').first()).toHaveText(`${first} (۲ بار)`)
  await expect(row.locator('td').nth(1)).toHaveText('—')
  await expect(page.getByRole('button', { name: 'چاپ جدول' })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: /CSV/ }).click()
  expect((await download).suggestedFilename()).toBe(`iiraan-class-${code}.csv`)

  // the teacher's link opens the desk in another browser, and the key leaves the address
  if (testInfo.project.name === 'desktop') {
    await browser.newContext().then((c) => c.close())
    await page.context().grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.getByRole('button', { name: 'رونوشت پیوند معلم' }).click()
    const link = await page.evaluate(() => navigator.clipboard.readText())
    expect(link).toMatch(new RegExp(`/class/${code}#k=[A-Za-z0-9_-]{43}$`))
    const ctx2 = await otherVisitor(browser)
    const other = await ctx2.newPage()
    await other.goto(new URL(link).pathname + new URL(link).hash)
    await hydrated(other)
    await expect(other.locator('.kl-kicker')).toHaveText('میز معلم')
    await expect(other).toHaveURL(new RegExp(`/class/${code}$`))
    await expect(other.locator('.kl-table tbody tr')).toHaveCount(1)
    // a wrong key is forgotten: the visitor is a guest
    const guest = await ctx2.newPage()
    await guest.goto(`/class/${code}#k=${'x'.repeat(43)}`)
    await hydrated(guest)
    await expect(guest.getByRole('button', { name: 'وارد کلاس شو' })).toBeVisible()
    await ctx2.close()
  }

  // the teacher takes the student out, then deletes the class
  page.on('dialog', (d) => void d.accept())
  await page.getByRole('button', { name: 'برداشتن سارا از کلاس' }).click()
  await expect(page.locator('.kl-root')).toContainText('هنوز کسی نیامده')
  await page.getByRole('button', { name: 'پاک کردن کلاس' }).click()
  await expect(page.getByRole('heading', { name: 'کلاس پاک شد' })).toBeVisible()
  await sara.goto(`/class/${code}`)
  await hydrated(sara)
  await expect(sara.getByRole('alert')).toContainText('این کلاس پیدا نشد')
  expect((await request.get(`/card/class/${code}/post`)).status()).toBe(404)
  await ctx.close()
})

test('what is not a class or a card is refused; the old printable page keeps its place', async ({ page, request }) => {
  expect((await request.get('/class/NOPE')).status()).toBe(404)
  expect((await request.get('/card/class/abcdefg/huge')).status()).toBe(404)
  expect((await request.get('/card/class/abcdefg/post')).status()).toBe(404)
  await page.goto('/class/abcdefg')
  await hydrated(page)
  await expect(page.getByRole('alert')).toContainText('این کلاس پیدا نشد')
  await page.goto('/class')
  await hydrated(page)
  await expect(page.getByRole('link', { name: 'جدول دودمان‌ها و برگهٔ پرسش چاپی' })).toHaveAttribute('href', '/classroom')
})
