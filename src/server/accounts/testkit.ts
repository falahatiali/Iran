/* Shared fixtures for the accounts service tests: a fresh store per test, a mail catcher, a movable clock.
 * Every suite runs once per storage adapter (sqlite and memory) through `eachDriver`. */
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { test as nodeTest } from 'node:test'
import { createStorage, type DriverName } from '../comments/storage'
import { openStore } from '../comments/storage/sqlite/client'
import { openPgReaders } from '../db/readers'
import type { Store } from '../db/store'
import { createService } from '../comments/service'
import { memoryMailer } from '../comments/mailer'
import { readConfig } from '../comments/config'
import { AppError } from '../comments/errors'
import { readRetentionConfig } from '../retention/config'

/** PostgreSQL joins the run when TEST_PG_URL names a throwaway database (`npm run test:pg`); every test gets a schema of its own */
export const PG_URL = process.env.TEST_PG_URL?.trim() || ''
export const DRIVERS: DriverName[] = PG_URL ? ['sqlite', 'memory', 'pgsql'] : ['sqlite', 'memory']
let schemaSeq = 0
export const pgTestEnv = (): NodeJS.ProcessEnv => ({ DB_CONNECTION: 'pgsql', DB_URL: PG_URL, DB_SCHEMA: `t_${process.pid}_${Date.now().toString(36)}_${schemaSeq++}`, DB_POOL_MAX: '4' })

/** `suite(test, driver)` runs for each adapter; test names get the adapter as a prefix */
export function eachDriver(suite: (test: (name: string, fn: () => void | Promise<void>) => void, driver: DriverName) => void) {
  for (const driver of DRIVERS) suite((name, fn) => nodeTest(`[${driver}] ${name}`, fn), driver)
}

/** `retentionEnv`: the reminder settings to run with (by default none, so reminders are off) */
/** `at`: a database the caller names (a SQLite url, or the environment of a PostgreSQL schema) instead of a fresh one */
export async function setup(driver: DriverName, retentionEnv: Record<string, string> = {}, at: { url?: string; env?: NodeJS.ProcessEnv } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ih-accounts-'))
  const storage = driver === 'pgsql' ? await createStorage({ driver, env: at.env ?? pgTestEnv() }) : await createStorage({ driver, url: at.url ?? `file:${path.join(dir, 'c.db')}` })
  const mailer = memoryMailer()
  let clock = Date.UTC(2026, 11, 4, 12)
  const config = readConfig({ NODE_ENV: 'test', ADMIN_EMAILS: 'admin@example.com', VITE_SITE_URL: 'https://iiraan.test' })
  const s = await createService({ storage, mailer, config, now: () => clock, retention: readRetentionConfig(retentionEnv, config.mail.transport) })
  const req = { ip: '203.0.113.9', userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) Safari/604.1' }
  const lastLink = () => { const m = /token=([A-Za-z0-9_%-]+)/.exec(mailer.sent.at(-1)!.text); return m ? decodeURIComponent(m[1]) : null }
  return { s, storage, mailer, req, lastLink, tick: (ms: number) => { clock += ms }, now: () => clock }
}
export type T = Awaited<ReturnType<typeof setup>>

export async function rejects(p: Promise<unknown>, code: string) {
  await assert.rejects(p, (e: unknown) => e instanceof AppError && e.code === code, `expected ${code}`)
}

/** a registered, confirmed reader with a session */
export async function registered(t: T, email = 'reader@example.com', password = 'cypress-of-kashmar', name = 'آرش') {
  await t.s.register({ email, password, displayName: name }, t.req)
  const r = await t.s.verifyEmailLink(t.lastLink(), t.req)
  return { token: r.token, me: (await t.s.sessionUser(r.token))! }
}

/** A fresh store for the suites that talk to `Store` directly (arena, cup, duel, games, campaigns): the SQLite file
 * or memory database asked for, or, in the second pass of `npm run test:pg` (TEST_PG_STORES=1), a schema of its own
 * in the test PostgreSQL. */
export const openTestStore = (sqliteUrl: string): Promise<Store> => (PG_URL && process.env.TEST_PG_STORES === '1' ? openPgReaders(pgTestEnv()) : openStore(sqliteUrl))
