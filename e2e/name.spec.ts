/* «نام تو در تاریخ» as an anonymous reader, against the production build: search with live suggestions, a rich name
 * (meaning, attested cuneiform, rulers, Shahnameh), a name the dataset does not hold (never an error), and the share
 * cards (link preview and 1080×1920 story). */
import type { BrowserContext, Page } from '@playwright/test'
import { test, expect, hydrated } from './fixtures'

async function open(page: Page, path: string) {
  await page.goto(path)
  await hydrated(page)
}

async function stillAnonymous(context: BrowserContext) {
  const names = (await context.cookies()).map((c) => c.name)
  expect(names.filter((n) => /session|ih_sid/.test(n))).toEqual([])
}

const search = (page: Page) => page.getByRole('search')

/** width and height from a JPEG's frame header */
function jpegSize(b: Buffer): { width: number; height: number } | null {
  for (let i = 2; i < b.length - 9;) {
    if (b[i] !== 0xff) return null
    const marker = b[i + 1]
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) }
    i += 2 + b.readUInt16BE(i + 2)
  }
  return null
}

test.describe('name in history, anonymous', () => {
  test('typing offers names; a match opens its page, whatever the spelling', async ({ page, context }) => {
    await open(page, '/name')
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('نام تو در تاریخ')
    await search(page).getByRole('combobox').fill('سیا')
    const offers = page.getByRole('listbox', { name: 'نام‌های نزدیک' })
    await expect(offers.getByRole('option', { name: /سیاوش/ })).toBeVisible()
    // Arabic yeh, as many keyboards type it
    await search(page).getByRole('combobox').fill('سياوش')
    await search(page).getByRole('button', { name: 'بگرد' }).click()
    await expect(page).toHaveURL(/\/name\/siyavash$/)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('سیاوش')
    await expect(page.getByRole('region', { name: 'معنا' })).toContainText('دارندهٔ اسبان سیاه')
    await expect(page.getByRole('region', { name: 'معنا' })).toContainText('having black stallions')
    const shah = page.getByRole('region', { name: 'در شاهنامه' })
    await expect(shah.getByRole('link', { name: /گنجور/ })).toHaveAttribute('href', /^https:\/\/ganjoor\.net\/ferdousi\/shahname\/.+#bn\d+$/)
    await expect(page.getByRole('region', { name: 'هم‌نام‌های تو در تاریخ' }).getByRole('link', { name: /سیاوش/ }).first()).toBeVisible()
    for (const href of await page.getByRole('region', { name: 'منبع‌ها' }).getByRole('link').evaluateAll((as) => as.map((a) => a.getAttribute('href')))) {
      expect(href).toMatch(/^(https:\/\/|\/name#how)/)
    }
    await stillAnonymous(context)
  })

  test('a rich name: attested cuneiform with its source, the rulers who bore it, its own card', async ({ page }) => {
    await open(page, '/name/kourosh')
    const roots = page.getByRole('region', { name: 'ریشه و صورت‌های کهن' })
    await expect(roots.locator('.nm-glyphs-text.is-cuneiform')).toHaveText('𐎤𐎢𐎽𐎢𐏁')
    await expect(roots.getByRole('link', { name: /گواهی این صورت/ })).toHaveAttribute('href', /^https:\/\/en\.wiktionary\.org\/wiki\//)
    await expect(roots).toContainText('نه بازنویسی حرف‌به‌حرف ما')
    const people = page.getByRole('region', { name: 'هم‌نام‌های تو در تاریخ' })
    await expect(people.getByRole('link', { name: /کوروش بزرگ/ })).toHaveAttribute('href', '/king/cyrus-ii')
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://iiraan.com/og/name/kourosh.jpg')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', 'https://iiraan.com/name/kourosh')
    await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(0)
  })

  test('a name we do not hold: a calm answer, the nearest names and the people who bore it', async ({ page }) => {
    await open(page, '/name')
    await search(page).getByRole('combobox').fill('مریم')
    await search(page).getByRole('button', { name: 'بگرد' }).click()
    await expect(page).toHaveURL(/\/name\?q=/)
    await expect(page.getByRole('heading', { name: 'این نام هنوز در فهرست ما نیست' })).toBeVisible()
    await expect(page.getByRole('region', { name: 'هم‌نام‌های تو در تاریخ' })).toContainText('مریم میرزاخانی')
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', /noindex/)

    // a misspelling: the name it was meant to be
    await open(page, `/name?q=${encodeURIComponent('سیاوس')}`)
    await expect(page.getByRole('region', { name: 'این نام هنوز در فهرست ما نیست' }).getByRole('link', { name: /سیاوش/ })).toHaveAttribute('href', '/name/siyavash')

    // nothing like it anywhere, and junk: still a page, never an error
    await open(page, `/name?q=${encodeURIComponent('قزلقورتک')}`)
    await expect(page.getByRole('heading', { name: 'این نام هنوز در فهرست ما نیست' })).toBeVisible()
    const junk = await page.goto(`/name?q=${encodeURIComponent('<script>alert(1)</script>')}`)
    expect(junk!.status()).toBe(200)
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('نام تو در تاریخ')
    const missing = await page.goto('/name/no-such-name')
    expect(missing!.status()).toBe(404)
  })

  test('share: three card sizes, the system sheet with the image, save image, and the name\'s own link', async ({ page }) => {
    await page.addInitScript(() => {
      const w = window as unknown as { __shared: { url?: string; file?: { name: string; type: string; size: number } }[] }
      w.__shared = []
      Object.defineProperty(navigator, 'canShare', { configurable: true, value: (d: { files?: File[] }) => !d.files || d.files.length > 0 })
      Object.defineProperty(navigator, 'share', {
        configurable: true,
        value: async (d: { url?: string; files?: File[] }) => { const f = d.files?.[0]; w.__shared.push({ url: d.url, ...(f ? { file: { name: f.name, type: f.type, size: f.size } } : {}) }) },
      })
    })
    await open(page, '/name/siyavash')
    const share = page.getByRole('region', { name: 'کارت نامت را هم‌رسانی کن' })
    // no link to a card file sits in the page (a crawler must not rewrite the images)
    await expect(share.locator('a[href*="/og/"]')).toHaveCount(0)

    const sizes = [['استوری', 'name-story', 1080, 1920], ['پست', 'name-post', 1080, 1350], ['افقی', 'name-wide', 1200, 675]] as const
    for (const [label, kind, width, height] of sizes) {
      await share.getByRole('radio', { name: new RegExp(label) }).click()
      await expect(share.getByRole('img')).toHaveAttribute('src', `/og/${kind}/siyavash.jpg`)
      const img = await page.request.get(`/og/${kind}/siyavash.jpg`)
      expect(img.status()).toBe(200)
      expect(img.headers()['content-type']).toContain('image/jpeg')
      expect(jpegSize(await img.body())).toEqual({ width, height })
    }

    await share.getByRole('radio', { name: /استوری/ }).click()
    await share.getByRole('button', { name: 'هم‌رسانی' }).click()
    await expect.poll(() => page.evaluate(() => (window as unknown as { __shared: unknown[] }).__shared.length)).toBe(1)
    const shared = await page.evaluate(() => (window as unknown as { __shared: { url?: string; file?: { name: string; type: string; size: number } }[] }).__shared)
    expect(shared[0].url).toBe('https://iiraan.com/name/siyavash?utm_source=name_share&utm_medium=web_share')
    expect(shared[0].file).toMatchObject({ name: 'iiraan-name-siyavash-1080x1920.jpg', type: 'image/jpeg' })
    expect(shared[0].file!.size).toBeGreaterThan(20_000)

    await share.getByRole('radio', { name: /افقی/ }).click()
    const [download] = await Promise.all([page.waitForEvent('download'), share.getByRole('button', { name: 'ذخیرهٔ تصویر' }).click()])
    expect(download.suggestedFilename()).toBe('iiraan-name-siyavash-1200x675.jpg')

    await expect(share.getByRole('link', { name: 'تلگرام' })).toHaveAttribute('href', /^https:\/\/t\.me\/share\/url\?url=https%3A%2F%2Fiiraan\.com%2Fname%2Fsiyavash/)
    // the name's own page is what the shared link previews
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', 'https://iiraan.com/og/name/siyavash.jpg')
    const og = await page.request.get('/og/name/siyavash.jpg')
    expect(jpegSize(await og.body())).toEqual({ width: 1200, height: 630 })
  })

  test('the birthday hub and the footer lead here', async ({ page }) => {
    await open(page, '/birthday/08-09')
    await expect(page.getByTestId('retention-hub').getByRole('link', { name: 'نامت را بنویس' })).toHaveAttribute('href', '/name')
    await expect(page.getByRole('contentinfo').getByRole('link', { name: 'نام تو در تاریخ' })).toHaveAttribute('href', '/name')
  })
})
