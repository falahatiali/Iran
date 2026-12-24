import { execFileSync } from 'node:child_process'
import { randomInt } from 'node:crypto'
import type { BrowserContext, Page } from '@playwright/test'
import { test, expect } from './fixtures'

/* Dey 1404 memorial: «شمعی روشن کن», anniversary notes and moderated suggestions. Every test is its own visitor
 * (its own forwarded IP), because the server counts one candle per visitor per day and rate-limits suggestions. */
const asVisitor = (ctx: BrowserContext) => ctx.setExtraHTTPHeaders({ 'x-forwarded-for': `10.${randomInt(256)}.${randomInt(256)}.${randomInt(1, 255)}` })

async function openFirstName(page: Page) {
  await page.goto('/event/dey-1404/tehran')
  await page.waitForLoadState('networkidle')
  const person = page.locator('.dey-person button').first()
  await person.click()
  const dlg = page.locator('dialog[open]')
  await expect(dlg).toBeVisible()
  const name = (await dlg.locator('#dey-dialog-h').innerText()).trim()
  return { dlg, name }
}
const countOf = async (dlg: ReturnType<Page['locator']>) => {
  const t = await dlg.locator('[data-candle] [aria-live]').innerText()
  return Number(t.replace(/[^۰-۹]/g, '').replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
}

test.describe('«شمعی روشن کن»', () => {
  test('lighting a candle counts once per visitor and is remembered on this device', async ({ page, context, browser }) => {
    await asVisitor(context)
    const { dlg, name } = await openFirstName(page)
    await dlg.getByRole('button', { name: 'شمعی روشن کن' }).click()
    await expect(dlg.getByText(`شمعی به یاد ${name} روشن کردید.`)).toBeVisible()
    const after = await countOf(dlg)
    expect(after).toBeGreaterThan(0)
    const id = await dlg.locator('[data-candle]').getAttribute('data-candle')
    expect(await page.evaluate(() => localStorage.getItem('iiraan-candles'))).toContain(id!)

    // reopening on this device shows the lit candle, no button
    await page.reload()
    await page.waitForLoadState('networkidle')
    await page.locator('.dey-person button').first().click()
    await expect(page.locator('dialog[open] [data-candle] button')).toHaveCount(0)
    await expect(page.locator('dialog[open] .dey-candle.is-lit')).toBeVisible()

    // the same visitor on a cleared device is not counted twice
    await page.evaluate(() => localStorage.removeItem('iiraan-candles'))
    await page.reload()
    await page.waitForLoadState('networkidle')
    await page.locator('.dey-person button').first().click()
    const again = page.locator('dialog[open]')
    await again.getByRole('button', { name: 'شمعی روشن کن' }).click()
    await expect(again.locator('.dey-candle.is-lit')).toBeVisible()
    expect(await countOf(again)).toBe(after)

    // another visitor adds one
    const other = await browser.newContext({ timezoneId: 'Asia/Tehran' })
    await other.addInitScript(() => localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'denied', date: new Date().toISOString() })))
    await asVisitor(other)
    const op = await other.newPage()
    const o = await openFirstName(op)
    await o.dlg.getByRole('button', { name: 'شمعی روشن کن' }).click()
    await expect(o.dlg.locator('.dey-candle.is-lit')).toBeVisible()
    expect(await countOf(o.dlg)).toBeGreaterThanOrEqual(after + 1)
    await other.close()
  })

  test('the name dialog links to a suggestion about that person', async ({ page, context }) => {
    await asVisitor(context)
    const { dlg, name } = await openFirstName(page)
    const link = dlg.locator('a[href*="?suggest="]')
    await link.click()
    await expect(page).toHaveURL(/\/event\/dey-1404\?suggest=[a-z0-9-]+#suggest$/)
    const about = page.locator('#suggest').getByText(`دربارهٔ «${name}»`)
    await expect(about).toBeVisible()
    await page.locator('#suggest').getByRole('button', { name: '(برداشتن)' }).click()
    await expect(about).toHaveCount(0)
  })
})

test.describe('suggestions are moderated', () => {
  test('a suggestion is stored as pending and never appears on the page', async ({ page, context }) => {
    await asVisitor(context)
    await page.clock.install()
    await page.goto('/event/dey-1404#suggest')
    await page.waitForLoadState('networkidle')
    const form = page.locator('#suggest')
    const body = `روایت آزمایشی ${Date.now()} دربارهٔ آن شب، به نقل از گزارشی منتشرشده.`
    await form.locator('textarea').fill(body)
    await page.clock.fastForward(3200) // the form refuses submissions faster than a person can type
    await form.getByRole('button', { name: 'فرستادن برای بازبینی' }).click()
    await expect(form.getByRole('status')).toHaveText('سپاس. پیشنهاد شما برای بازبینی ثبت شد.')

    const list = execFileSync('npx', ['tsx', 'scripts/memorial-suggestions.ts', 'list'], { env: { ...process.env, ENGAGE_DATABASE_URL: 'file:.e2e/engage.db' }, encoding: 'utf8' })
    const entry = list.split('\n\n').find((e) => e.includes(body))
    expect(entry, 'the suggestion reached the moderation queue').toBeTruthy()
    expect(entry).toContain('[pending]')
    expect(entry).not.toMatch(/10\.\d+\.\d+\.\d+/) // no IP is stored

    await page.reload()
    await page.waitForLoadState('networkidle')
    await expect(page.getByText(body)).toHaveCount(0)
  })

  test('a bot filling the hidden field is refused, and a visitor is rate limited', async ({ page, context }) => {
    test.setTimeout(60_000)
    await asVisitor(context)
    await page.clock.install()
    await page.goto('/event/dey-1404#suggest')
    await page.waitForLoadState('networkidle')
    const form = page.locator('#suggest')
    await expect(form.locator('.dey-hp')).not.toBeInViewport()
    await form.locator('.dey-hp input').fill('https://spam.example', { force: true })
    await form.locator('textarea').fill('متنی که یک ربات با پر کردن فیلد پنهان فرستاده است.')
    await page.clock.fastForward(3200)
    await form.getByRole('button', { name: 'فرستادن برای بازبینی' }).click()
    await expect(form.getByRole('alert')).toBeVisible()
    await expect(form.getByRole('status')).toHaveCount(0)

    // three an hour per visitor
    for (let i = 0; i < 4; i++) {
      await page.reload()
      await page.waitForLoadState('networkidle')
      await form.locator('textarea').fill(`پیشنهاد شمارهٔ ${i} برای آزمون محدودیت، با متنی به‌اندازهٔ کافی بلند.`)
      await page.clock.fastForward(3200)
      await form.getByRole('button', { name: 'فرستادن برای بازبینی' }).click()
      if (i < 3) await expect(form.getByRole('status')).toBeVisible()
      else await expect(form.getByRole('alert')).toContainText('پیشنهادهای زیادی')
    }
  })
})

test.describe('anniversary notes', () => {
  test('before the anniversary the memorial counts the days down', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-04T12:00:00+03:30'))
    await page.goto('/event/dey-1404')
    const note = page.locator('.dey-anniv')
    await expect(note).toHaveAttribute('data-anniversary', 'soon')
    await expect(note).toHaveText('۳۵ روز تا نخستین سالگرد خیزش ۱۸ و ۱۹ دی ۱۴۰۴.')
  })

  test('on 18 Dey the memorial and the province page mark the day', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-01-08T12:00:00+03:30'))
    await page.goto('/event/dey-1404')
    const note = page.locator('.dey-anniv')
    await expect(note).toHaveAttribute('data-anniversary', 'today')
    await expect(note).toContainText('امروز، ۱۸ دی، نخستین سالگرد آن شب است.')
    await expect(note).toContainText('سازمان حقوق بشر ایران')
    await page.goto('/event/dey-1404/tehran')
    await expect(page.locator('.dey-anniv')).toContainText('در استان تهران')
  })
})
