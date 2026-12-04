/* A signed-in reader stays signed in, and no page or answer that depends on the session can be shared:
 * the cookie is long-lived, the session survives a restart of the server and a long absence, signing out ends it,
 * and the headers keep Cloudflare (or any shared cache) from storing one reader's state for another. */
import { spawn, type ChildProcess } from 'node:child_process'
import path from 'node:path'
import { createClient } from '@libsql/client'
import type { BrowserContext, Page } from '@playwright/test'
import { accountTrigger, asNewVisitor, expect, origin, registerAndVerify, signOutViaMenu, siteDir, test, unique } from './accounts'
import { otherVisitor } from './fixtures'

const DAY = 24 * 3600
const SESSION = '__Host-ih_session'
const password = 'persepolis-gardens-41'
const name = 'ماهان پایدار'

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

const sessionCookie = async (ctx: BrowserContext) => (await ctx.cookies()).find((c) => c.name === SESSION)
const db = () => createClient({ url: `file:${path.join(siteDir(), 'comments.db')}` })

async function signedUp(page: Page) {
  const email = unique('stay')
  await registerAndVerify(page, email, password, name)
  await page.goto('/')
  await expect(accountTrigger(page)).toContainText(name)
  return email
}

test('the session cookie is HttpOnly, Secure, Lax, named with "session" and lasts about 400 days', async ({ page, context }) => {
  await signedUp(page)
  const c = (await sessionCookie(context))!
  expect(c, 'the session cookie exists').toBeTruthy()
  expect(c.httpOnly).toBe(true)
  expect(c.secure).toBe(true)
  expect(c.sameSite).toBe('Lax')
  expect(c.expires, 'not a browser-session cookie').toBeGreaterThan(0)
  const days = (c.expires - Date.now() / 1000) / DAY
  expect(days).toBeGreaterThan(399)
  expect(days).toBeLessThanOrEqual(400.01)
  expect(c.name.includes('session'), 'Cloudflare skips its cache for cookies containing "session"').toBe(true)
})

test('still signed in after the server process is replaced (a deploy or a restart, no AUTH_SECRET)', async ({ page }) => {
  await signedUp(page)
  const port = 3700 + Math.floor(Math.random() * 90)
  const dir = siteDir()
  const child: ChildProcess = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: {
      ...process.env, NODE_ENV: 'production', PORT: String(port), HOST: '127.0.0.1', MAIL_TRANSPORT: 'console', AUTH_SECRET: '',
      VITE_SITE_URL: `http://127.0.0.1:${port}`, TRUST_PROXY_HOPS: '1', DATABASE_URL: 'file:data/iran.db',
      COMMENTS_DATABASE_URL: `file:${path.join(dir, 'comments.db')}`, ENGAGE_DATABASE_URL: `file:${path.join(dir, 'engage-restart.db')}`,
    },
    stdio: 'ignore',
  })
  try {
    const until = Date.now() + 60_000
    for (;;) {
      try { if ((await fetch(`http://127.0.0.1:${port}/account/login`)).ok) break } catch { /* not up yet */ }
      if (Date.now() > until) throw new Error('the restarted server did not come up')
      await new Promise((r) => setTimeout(r, 250))
    }
    // cookies are per host, not per port: the browser sends the same session to the new process
    await page.goto(`http://127.0.0.1:${port}/me`)
    await expect(page.locator('.ih-p-name')).toHaveText(name)
  } finally {
    child.kill('SIGTERM')
  }
})

test('still signed in after a long absence, and the next visit pushes the expiry out again', async ({ page, context }) => {
  const email = await signedUp(page)
  const client = db()
  const user = await client.execute({ sql: 'SELECT id FROM users WHERE email = ?', args: [email] })
  const uid = Number(user.rows[0].id)
  // as if it had been created 300 days ago and not touched since: 100 days of its 400 are left (the old code allowed 180)
  const t = Date.now()
  await client.execute({
    sql: 'UPDATE sessions SET created_at = ?, last_seen_at = ?, expires_at = ? WHERE user_id = ?',
    args: [t - 300 * DAY * 1000, t - 300 * DAY * 1000, t + 100 * DAY * 1000, uid],
  })
  await page.goto('/')
  await expect(accountTrigger(page)).toContainText(name)
  await expect.poll(async () => Number((await client.execute({ sql: 'SELECT expires_at FROM sessions WHERE user_id = ?', args: [uid] })).rows[0].expires_at))
    .toBeGreaterThan(Date.now() + 399 * DAY * 1000)
  const c = (await sessionCookie(context))!
  expect((c.expires - Date.now() / 1000) / DAY).toBeGreaterThan(399)
  client.close()
})

test('a cookie with the old name still signs in, and is swapped for the new one', async ({ page, context }) => {
  await signedUp(page)
  const c = (await sessionCookie(context))!
  await context.clearCookies({ name: SESSION })
  await context.addCookies([{ name: '__Host-ih_sid', value: c.value, domain: '127.0.0.1', path: '/', httpOnly: true, secure: true, sameSite: 'Lax' }])
  await page.goto('/')
  await expect(accountTrigger(page)).toContainText(name)
  await expect.poll(async () => (await sessionCookie(context))?.value).toBe(c.value)
  expect((await context.cookies()).some((x) => x.name === '__Host-ih_sid')).toBe(false)
})

test('signing out ends the session for good, even for a copy of its cookie', async ({ page, context, browser }) => {
  await signedUp(page)
  const c = (await sessionCookie(context))!
  await signOutViaMenu(page)
  expect(await sessionCookie(context)).toBeUndefined()
  const thief = await otherVisitor(browser)
  await thief.addCookies([{ name: SESSION, value: c.value, domain: '127.0.0.1', path: '/', httpOnly: true, secure: true, sameSite: 'Lax' }])
  const p = await thief.newPage()
  await p.goto(`${origin()}/me`)
  await expect(p.getByText('برای دیدن خوانده‌ها، محبوب‌ها و نظرهایتان وارد شوید.')).toBeVisible()
  await thief.close()
})

test('cache headers: public pages carry no reader, private ones are never stored, assets are immutable', async ({ page, context, browser, baseURL }) => {
  const email = await signedUp(page)
  const cc = async (url: string, ctx: BrowserContext = context) => {
    const r = await ctx.request.get(url)
    return { status: r.status(), cc: r.headers()['cache-control'], setCookie: r.headers()['set-cookie'], body: await r.text() }
  }
  // public HTML: shareable at the edge, so it must hold nothing about this reader, and set no cookie
  for (const url of ['/', '/kings']) {
    const r = await cc(url)
    expect(r.status).toBe(200)
    expect(r.cc, url).toMatch(/^public, max-age=0, s-maxage=\d+/)
    expect(r.setCookie, `${url} sets no cookie`).toBeUndefined()
    expect(r.body, `${url} holds no reader`).not.toContain(name)
    expect(r.body).not.toContain(email)
  }
  // pages rendered for a signed-in reader, and the panel
  for (const url of ['/account/login', '/account/register', '/me']) expect((await cc(url)).cc, url).toBe('private, no-store')
  // hashed assets
  const html = (await cc('/')).body
  const asset = /\/assets\/[A-Za-z0-9_.-]+\.js/.exec(html)![0]
  expect((await cc(asset)).cc).toBe('public, max-age=31536000, immutable')

  // every call that carries the session or the CSRF token is a POST with private, no-store
  const seen: { method: string; cc: string | undefined; body: string }[] = []
  page.on('response', async (r) => {
    if (r.url().includes('/_serverFn/')) seen.push({ method: r.request().method(), cc: r.headers()['cache-control'], body: await r.text().catch(() => '') })
  })
  await page.goto('/me')
  await expect(page.locator('.ih-p-name')).toHaveText(name)
  const reader = seen.filter((x) => x.body.includes('"csrf"') || x.body.includes(name))
  expect(reader.length, 'getMe was called').toBeGreaterThan(0)
  for (const x of reader) { expect(x.method).toBe('POST'); expect(x.cc).toBe('private, no-store') }
  for (const x of seen) expect(x.cc, 'no server function is cacheable').toBe('private, no-store')

  // another visitor on the same URLs sees nothing of this reader
  const other = await otherVisitor(browser)
  const op = await other.newPage()
  await op.goto(`${baseURL}/`)
  await expect(accountTrigger(op)).toHaveAccessibleName('ورود یا ثبت‌نام')
  await other.close()
})
