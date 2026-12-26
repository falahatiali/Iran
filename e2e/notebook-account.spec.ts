/* «دفتر من» with an account: lines underlined before signing up reach the account, another browser gets them on
 * sign-in, and a line removed in one browser is gone in the other. */
import type { Page } from '@playwright/test'
import { asNewVisitor, expect, loginWithPassword, registerAndVerify, test, unique, accountTrigger } from './accounts'
import { hydrated, otherVisitor } from './fixtures'
import { noteId } from '../src/lib/notebook/notebook'

const password = 'pasargadae-cypress-58'
const name = 'مهرداد دفتردار'
const TEXT = 'جمله‌ای که خواننده از این صفحه نگه داشته است.'
const PATH = '/dynasty/medes'
const lines = (page: Page) => page.locator('.nb-list .nb-item')

test.beforeEach(async ({ page }) => { await asNewVisitor(page) })

test('a guest\'s lines join the new account, reach another browser, and a removal travels back', async ({ page, browser }) => {
  const email = unique('notebook')
  await page.goto('/')
  await page.evaluate(([id, path, text]) => localStorage.setItem('iiraan-notebook', JSON.stringify({ v: 1, notes: [{ id, path, title: 'ماد', text, at: Date.now() - 60_000, step: 0, last: Date.now() - 60_000 }] })), [noteId(PATH, TEXT), PATH, TEXT] as const)
  await registerAndVerify(page, email, password, name)
  await page.goto('/notebook')
  await hydrated(page)
  await expect(lines(page)).toHaveCount(1)
  await expect(page.getByText('دفترت روی حسابت می‌ماند')).toBeVisible()

  const other = await otherVisitor(browser)
  const p2 = await other.newPage()
  await asNewVisitor(p2)
  await loginWithPassword(p2, email, password)
  await expect(accountTrigger(p2)).toContainText(name)
  await p2.goto('/notebook')
  await hydrated(p2)
  await expect(lines(p2)).toHaveCount(1)
  await expect(lines(p2).first()).toContainText(TEXT)

  // removed in the second browser: gone in the first after its next visit
  await lines(p2).first().getByRole('button', { name: 'حذف' }).click()
  await expect(lines(p2)).toHaveCount(0)
  await p2.waitForTimeout(4000)
  await page.goto('/notebook')
  await hydrated(page)
  await expect(lines(page)).toHaveCount(0)
  await other.close()
})
