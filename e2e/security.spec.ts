/* The HTTP edge, probed directly: CSRF, Fetch-Metadata and Origin checks on real server-function calls,
 * account enumeration, rate limits, and what anonymous callers can reach. */
import type { APIRequestContext, Page, Request } from '@playwright/test'
import { asNewVisitor, expect, origin, test, dismissConsent, linkFor, mailCount, registerAndVerify, unique } from './accounts'

test.describe.configure({ mode: 'serial' })
test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

/** Fill the forgot form and catch the server-function request the page makes. */
async function captureForgot(page: Page, email: string): Promise<Request> {
  await page.goto('/account/forgot')
  await dismissConsent(page)
  await page.locator('input[type=email]').fill(email)
  // the header's own server calls are POSTs too: take the one that carries this address
  const req = page.waitForRequest((r) => r.method() === 'POST' && r.url().includes('/_serverFn/') && !!r.postData()?.includes(email))
  await page.getByRole('button', { name: 'فرستادن پیوند' }).click()
  return req
}

async function replay(api: APIRequestContext, r: Request, headers: Record<string, string | undefined>) {
  const h: Record<string, string> = {}
  for (const [k, v] of Object.entries({ ...(await r.allHeaders()), ...headers })) if (v !== undefined && !k.startsWith(':')) h[k] = v
  const res = await api.post(r.url(), { headers: h, data: r.postDataBuffer() ?? undefined })
  return { status: res.status(), body: await res.text() }
}

test('mutations without the CSRF header, from another site, or another origin are refused', async ({ page, request }) => {
  const r = await captureForgot(page, unique('csrf'))
  const ok = await replay(request, r, {})
  expect(ok.body).not.toContain('"csrf"')
  const noHeader = await replay(request, r, { 'x-ih-csrf': undefined })
  expect(noHeader.body).toContain('csrf')
  const wrongToken = await replay(request, r, { 'x-ih-csrf': 'x'.repeat(43) })
  expect(wrongToken.body).toContain('csrf')
  // refused either by our check (csrf) or earlier by the framework's own cross-site guard (non-2xx)
  const refused = (x: { status: number; body: string }) => x.body.includes('csrf') || x.status >= 400
  const crossSite = await replay(request, r, { 'sec-fetch-site': 'cross-site' })
  expect(refused(crossSite), `cross-site: ${crossSite.status} ${crossSite.body.slice(0, 200)}`).toBe(true)
  const evil = await replay(request, r, { origin: 'https://evil.example' })
  expect(refused(evil), `evil origin: ${evil.status} ${evil.body.slice(0, 200)}`).toBe(true)
  for (const x of [noHeader, wrongToken, crossSite, evil]) expect(x.body).not.toContain('"email"')
})

test('the browser UI recovers from a missing CSRF header with a clear message, not a crash', async ({ page }) => {
  await page.route('**/_serverFn/**', (route) => {
    const headers = { ...route.request().headers() }
    delete headers['x-ih-csrf']
    return route.continue({ headers })
  })
  await page.goto('/account/forgot')
  await dismissConsent(page)
  await page.locator('input[type=email]').fill(unique('csrf-ui'))
  await page.getByRole('button', { name: 'فرستادن پیوند' }).click()
  await expect(page.getByRole('alert')).toContainText(/نشست شما تازه شد/)
})

test('forgot password answers the same for a real and an unknown address, and mails only the real one', async ({ page }) => {
  const real = unique('enum')
  await registerAndVerify(page, real, 'kerman-desert-stars-9', 'آزمون')
  await page.context().clearCookies()
  const ghost = unique('ghost')
  const before = mailCount()
  for (const e of [real, ghost]) {
    await page.goto('/account/forgot')
    await page.locator('input[type=email]').fill(e)
    await page.getByRole('button', { name: 'فرستادن پیوند' }).click()
    await expect(page.getByText(new RegExp(`اگر حسابی با ${e.replace(/[.+]/g, '\\$&')} وجود داشته باشد`))).toBeVisible()
  }
  await linkFor(real, 'reset', before)
  const { mails } = await import('./accounts')
  expect(mails().slice(before).some((m) => m.to === ghost)).toBe(false)
})

test('registering a taken address looks like a fresh sign-up', async ({ page }) => {
  const taken = unique('taken')
  await registerAndVerify(page, taken, 'yazd-windcatcher-12', 'اول')
  await page.context().clearCookies()
  await page.goto('/account/register')
  await page.getByLabel('نام نمایشی').fill('دوم')
  await page.locator('input[type=email]').fill(taken)
  await page.locator('input[autocomplete=new-password]').fill('another-long-pass-3')
  await page.locator('button.ih-a-submit').click()
  await expect(page.getByText('ایمیلتان را ببینید')).toBeVisible()
})

test('password guessing locks the address after five misses', async ({ page }) => {
  const victim = unique('lock')
  await registerAndVerify(page, victim, 'isfahan-bridge-33', 'قفل')
  await page.context().clearCookies()
  await page.goto('/account/login')
  for (let i = 0; i < 6; i++) {
    await page.locator('input[type=email]').fill(victim)
    await page.locator('input[autocomplete=current-password]').fill(`guess-number-${i}`)
    await page.locator('button.ih-a-submit').click()
    await expect(page.getByRole('alert')).toBeVisible()
  }
  await page.locator('input[autocomplete=current-password]').fill('isfahan-bridge-33')
  await page.locator('button.ih-a-submit').click()
  await expect(page.getByRole('alert')).toContainText(/زیاد|بعد/)
})

test('session cookie is HttpOnly, Secure, SameSite=Lax and __Host- scoped', async ({ page }) => {
  await registerAndVerify(page, unique('cookie'), 'qeshm-island-sea-5', 'کوکی')
  const sid = (await page.context().cookies()).find((c) => c.name === '__Host-ih_session')
  expect(sid).toBeTruthy()
  expect(sid!.httpOnly).toBe(true)
  expect(sid!.secure).toBe(true)
  expect(sid!.sameSite).toBe('Lax')
  expect(sid!.path).toBe('/')
  expect(await page.evaluate(() => document.cookie)).not.toContain('ih_session')
})

test('account pages are noindex and robots.txt keeps crawlers out', async ({ page, request }) => {
  for (const p of ['/account/login', '/account/register', '/me', '/u/nobody-here']) {
    await page.goto(p)
    await expect(page.locator('meta[name=robots]').first()).toHaveAttribute('content', /noindex/)
  }
  const robots = await (await request.get(`${origin()}/robots.txt`)).text()
  expect(robots).toContain('Disallow: /account/')
  expect(robots).toContain('Disallow: /me$')
})
