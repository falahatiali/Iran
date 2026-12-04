import fs from 'node:fs'
import { expect, type Page } from '@playwright/test'
import { E2E } from './env.mjs'

export interface Mail { to: string; subject: string; text: string }

/** Every email the server "sent" so far (console transport, copied to a file by e2e/serve.mjs). */
export function mails(): Mail[] {
  const raw = fs.existsSync(E2E.mailLog) ? fs.readFileSync(E2E.mailLog, 'utf8') : ''
  return raw.split('[mail:console] ').slice(1).map((block) => {
    const head = /^to=(\S+) subject=("(?:[^"\\]|\\.)*")\n/.exec(block)
    return head ? { to: head[1], subject: JSON.parse(head[2]) as string, text: block.slice(head[0].length) } : null
  }).filter((m): m is Mail => !!m)
}

/** The newest link of a kind (verify, reset, confirm-email) mailed to `to`, waiting for it to arrive. */
export async function linkFor(to: string, kind: 'verify' | 'reset' | 'confirm-email', after = 0): Promise<string> {
  let found: string | null = null
  await expect.poll(() => {
    const re = new RegExp(`${E2E.origin.replace(/[.:/]/g, '\\$&')}/account/${kind}\\?token=[A-Za-z0-9_%-]+`)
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

export async function signOutViaMenu(page: Page) {
  await page.locator('header button[aria-haspopup=menu]').click()
  await page.getByRole('menuitem', { name: 'خروج' }).click()
  await expect(page.locator('header').getByRole('link', { name: /ورود/ })).toBeVisible()
}

export async function loginWithPassword(page: Page, email: string, password: string, remember = true) {
  await page.goto('/account/login')
  await dismissConsent(page)
  await page.locator('input[type=email]').fill(email)
  await page.locator('input[autocomplete=current-password]').fill(password)
  const box = page.getByLabel('مرا به خاطر بسپار')
  if ((await box.isChecked()) !== remember) await box.click()
  await page.locator('button.ih-a-submit').click()
}

/** Each test looks like a different visitor behind the proxy (TRUST_PROXY_HOPS=1 in e2e/serve.mjs), so the
 * per-IP limits of one test do not spill into the next. The per-address limits still apply. */
export async function asNewVisitor(page: Page) {
  const ip = `198.18.${Math.floor(Math.random() * 250) + 1}.${Math.floor(Math.random() * 250) + 1}`
  await page.setExtraHTTPHeaders({ 'x-forwarded-for': ip })
}
