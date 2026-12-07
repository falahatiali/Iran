import { test as base, expect, type Browser, type Page } from '@playwright/test'

/** Every test starts with analytics consent already answered (so the banner never covers the page),
 * an empty progress store, and fails on any uncaught page error. */
export const test = base.extend<{ errors: string[] }>({
  errors: [async ({ page }, use) => {
    const errors: string[] = []
    page.on('pageerror', (e) => errors.push(e.message))
    await use(errors)
    expect(errors, 'uncaught page errors').toEqual([])
  }, { auto: true }],
  context: async ({ context }, use) => {
    await context.addInitScript(() => {
      // a third-party frame (the Telegram Web test) may have no storage at all
      try {
        if (!localStorage.getItem('iiraan-consent')) localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'denied', date: new Date().toISOString() }))
      } catch { /* storage denied */ }
    })
    await use(context)
  },
})
export { expect }

/** Today in Tehran as YYYY-MM-DD, the same day the site's daily features use. */
export function tehranIso(offsetDays = 0, now = Date.now()): string {
  const t = new Date(now + 3.5 * 3600_000 + offsetDays * 86_400_000)
  return t.toISOString().slice(0, 10)
}

export const progress = {
  get: (page: Page, key: string) => page.evaluate((k) => JSON.parse(localStorage.getItem(`iiraan-progress:${k}`) ?? 'null'), key),
  set: (page: Page, key: string, value: unknown) => page.evaluate(([k, v]) => localStorage.setItem(`iiraan-progress:${k}`, JSON.stringify(v)), [key, value] as const),
}

/** Wait until React has hydrated the page, so clicks reach their handlers. */
export async function hydrated(page: Page) {
  await page.waitForLoadState('networkidle')
}

export const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** A second, independent visitor (own storage), with the consent banner already answered. */
export async function otherVisitor(browser: Browser) {
  const ctx = await browser.newContext({ timezoneId: 'Asia/Tehran', locale: 'fa-IR' })
  await ctx.addInitScript(() => localStorage.setItem('iiraan-consent', JSON.stringify({ choice: 'denied', date: new Date().toISOString() })))
  return ctx
}
