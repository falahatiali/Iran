/* global process */
/* Starts the built server for the end-to-end tests: production mode, a fresh comments database, and the
 * console mail transport, whose output is copied to a file so tests can open the links a reader would get. */
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { E2E } from './env.mjs'

fs.mkdirSync(E2E.dir, { recursive: true })
for (const f of fs.readdirSync(E2E.dir)) fs.rmSync(path.join(E2E.dir, f), { force: true, recursive: true })
const log = fs.createWriteStream(E2E.mailLog, { flags: 'a' })
const child = spawn(process.execPath, ['.output/server/index.mjs'], {
  env: {
    ...process.env,
    NODE_ENV: 'production',
    PORT: String(E2E.port),
    HOST: '127.0.0.1',
    MAIL_TRANSPORT: 'console',
    VITE_SITE_URL: E2E.origin,
    ADMIN_EMAILS: E2E.adminEmail,
    TRUST_PROXY_HOPS: '1',
    COMMENTS_DATABASE_URL: `file:${path.join(E2E.dir, 'comments.db')}`,
  },
  stdio: ['ignore', 'pipe', 'pipe'],
})
for (const s of [child.stdout, child.stderr]) s.on('data', (b) => { log.write(b); process.stdout.write(b) })
const stop = () => child.kill('SIGTERM')
process.on('SIGTERM', stop); process.on('SIGINT', stop)
child.on('exit', (c) => process.exit(c ?? 0))
