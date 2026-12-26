/* The accounts suites run against their own copy of the production build: the shared server in
 * playwright.config.ts has no mail transport (so sign-up is off there), while these flows need to read the
 * emails a reader would get. Each worker starts `.output/server/index.mjs` once on its own port, with a fresh
 * comments database, MAIL_TRANSPORT=console (its output copied to a file) and TRUST_PROXY_HOPS=1. Tests get
 * that server as their baseURL; everything else comes from the shared fixtures. */
import { spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import type { Page } from '@playwright/test'
import { test as shared, expect, hydrated } from './fixtures'

export { expect }

interface Site { origin: string; mailLog: string; dir: string }
let site: Site | null = null
const current = (): Site => { if (!site) throw new Error('the accounts server is not running'); return site }
export const origin = () => current().origin
/** this worker's server: its throwaway folder (comments.db inside) and the env its process runs with */
export const siteDir = () => current().dir
export const adminEmail = 'admin@e2e.test'
/** one password for the shared admin, so any suite can sign in to the account another suite registered */
export const adminPassword = 'cypress-of-kashmar'
/** a second admin for the birthday report, so its suite never races the users panel for the first one */
export const birthdayAdminEmail = 'birthdays-admin@e2e.test'
/** a third admin for the reports of «مسیر خواننده» (journey-log.spec.ts) */
export const journeyAdminEmail = 'journey-admin@e2e.test'

async function startSite(index: number): Promise<{ site: Site; child: ChildProcess }> {
  const port = Number(process.env.E2E_ACCOUNTS_PORT ?? 3520) + index
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), `iiraan-accounts-e2e-${port}-`))
  const s: Site = { origin: `http://127.0.0.1:${port}`, mailLog: path.join(dir, 'mail.log'), dir }
  const log = fs.createWriteStream(s.mailLog, { flags: 'a' })
  const child = spawn(process.execPath, ['.output/server/index.mjs'], {
    env: {
      ...process.env,
      NODE_ENV: 'production',
      PORT: String(port),
      HOST: '127.0.0.1',
      MAIL_TRANSPORT: 'console',
      VITE_SITE_URL: s.origin,
      ADMIN_EMAILS: `${adminEmail},${birthdayAdminEmail},${journeyAdminEmail}`,
      TRUST_PROXY_HOPS: '1',
      // email reminders (retention-email.spec.ts); the sender itself stays off in tests
      RETENTION_NOTIFICATIONS: 'on',
      RETENTION_SCHEDULER: 'off',
      // «پروندهٔ هفته»: two pieces whose dates follow the clock (server/weekly/pieces.ts)
      WEEKLY_TEST_PIECES: '1',
      DATABASE_URL: 'file:data/iran.db',
      COMMENTS_DATABASE_URL: `file:${path.join(dir, 'comments.db')}`,
      ENGAGE_DATABASE_URL: `file:${path.join(dir, 'engage.db')}`,
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  })
  for (const out of [child.stdout, child.stderr]) out?.on('data', (b: Buffer) => log.write(b))
  const until = Date.now() + 60_000
  for (;;) {
    if (child.exitCode != null) throw new Error(`accounts server exited (${child.exitCode}); see ${s.mailLog}`)
    try { if ((await fetch(`${s.origin}/account/login`)).ok) break } catch { /* not listening yet */ }
    if (Date.now() > until) { child.kill('SIGTERM'); throw new Error('accounts server did not start in 60 s') }
    await new Promise((r) => setTimeout(r, 250))
  }
  return { site: s, child }
}

export const test = shared.extend<object, { accountsSite: Site }>({
  // eslint-disable-next-line no-empty-pattern
  accountsSite: [async ({}, use, workerInfo) => {
    const { site: s, child } = await startSite(workerInfo.parallelIndex)
    site = s
    await use(s)
    site = null
    child.kill('SIGTERM')
  }, { scope: 'worker', timeout: 90_000 }],
  baseURL: async ({ accountsSite }, use) => { await use(accountsSite.origin) },
})

export interface Mail { to: string; subject: string; text: string }

/** Every email this worker's server "sent" so far (console transport, copied to a file). */
export function mails(): Mail[] {
  const log = current().mailLog
  const raw = fs.existsSync(log) ? fs.readFileSync(log, 'utf8') : ''
  return raw.split('[mail:console] ').slice(1).map((block) => {
    const head = /^to=(\S+) subject=("(?:[^"\\]|\\.)*")\n/.exec(block)
    return head ? { to: head[1], subject: JSON.parse(head[2]) as string, text: block.slice(head[0].length) } : null
  }).filter((m): m is Mail => !!m)
}

/** The newest link of a kind (verify, reset, confirm-email) mailed to `to`, waiting for it to arrive. */
export async function linkFor(to: string, kind: 'verify' | 'reset' | 'confirm-email', after = 0): Promise<string> {
  let found: string | null = null
  await expect.poll(() => {
    const re = new RegExp(`${origin().replace(/[.:/]/g, '\\$&')}/account/${kind}\\?token=[A-Za-z0-9_%-]+`)
    const m = mails().slice(after).filter((x) => x.to === to).map((x) => re.exec(x.text)?.[0]).filter(Boolean).at(-1)
    found = m ?? null
    return found
  }, { message: `a ${kind} mail to ${to}`, timeout: 10_000 }).not.toBeNull()
  return found!
}

export const mailCount = () => mails().length
export const unique = (name: string) => `${name}.${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}@e2e.test`

/** the analytics consent banner is not part of these flows */
export async function dismissConsent(page: Page) {
  const no = page.locator('.consent-banner button', { hasText: 'نه' })
  if (await no.first().isVisible().catch(() => false)) await no.first().click({ timeout: 3000 }).catch(() => undefined)
}

/** register through the UI and open the verification link; leaves the reader signed in on the verify page */
export async function registerAndVerify(page: Page, email: string, password: string, name: string) {
  await page.goto('/account/register')
  await hydrated(page)
  await dismissConsent(page)
  await page.getByLabel('نام نمایشی').fill(name)
  await page.locator('input[type=email]').fill(email)
  await page.locator('input[autocomplete=new-password]').fill(password)
  await page.locator('button.ih-a-submit').click()
  await expect(page.getByText('ایمیلتان را ببینید')).toBeVisible()
  const link = await linkFor(email, 'verify')
  await page.goto(link)
  await expect(page.getByText('ایمیل شما تأیید شد. خوش آمدید!')).toBeVisible()
}

/** the account dropdown's trigger in the header (the guest «ورود / ثبت‌نام» or the reader's name) */
export const accountTrigger = (page: Page) => page.locator('header [data-testid=account-menu] > button')

export async function openAccountMenu(page: Page) {
  await accountTrigger(page).click()
  await expect(page.locator('header [data-testid=account-menu] [role=menu]')).toBeVisible()
}

export async function signOutViaMenu(page: Page) {
  // the admin panel has its own frame, without the site's header
  if (new URL(page.url()).pathname.startsWith('/admin')) { await page.goto('/'); await hydrated(page) }
  await openAccountMenu(page)
  await page.getByRole('menuitem', { name: 'خروج' }).click()
  await expect(accountTrigger(page)).toHaveAccessibleName('ورود یا ثبت‌نام')
}

export async function loginWithPassword(page: Page, email: string, password: string) {
  await page.goto('/account/login')
  await hydrated(page)
  await dismissConsent(page)
  await page.locator('input[type=email]').fill(email)
  await page.locator('input[autocomplete=current-password]').fill(password)
  await page.locator('button.ih-a-submit').click()
}

/** An admin account is shared by every suite on this worker's server: sign in if it exists, else register it. */
export async function signInOrRegister(page: Page, email: string, password: string, name: string) {
  await loginWithPassword(page, email, password)
  const signedIn = await expect(accountTrigger(page)).not.toHaveAccessibleName('ورود یا ثبت‌نام', { timeout: 5000 }).then(() => true, () => false)
  if (!signedIn) await registerAndVerify(page, email, password, name)
}

/** Each test looks like a different visitor behind the proxy (TRUST_PROXY_HOPS=1 above), so the
 * per-IP limits of one test do not spill into the next. The per-address limits still apply. */
export async function asNewVisitor(page: Page) {
  const ip = `198.18.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': ip })
}
