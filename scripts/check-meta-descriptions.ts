/* Every page the sitemaps list, as served by the production build: its Persian meta description is a whole sentence
 * that a search result shows uncut (120–155 characters, no «…»). Pages marked noindex are not in search results and
 * are skipped. Runs with the Node test runner (no browser needed) right after `npm run build`. */
import assert from 'node:assert/strict'
import { spawn, type ChildProcess } from 'node:child_process'
import fs from 'node:fs'
import net from 'node:net'
import os from 'node:os'
import path from 'node:path'
import { test } from 'node:test'
import { metaDescriptionProblem } from '../src/lib/persianStyle/meta'

const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0' }
const decode = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e] ?? m)
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(decode(m[1])).pathname)
const PERSIAN = /[\u0600-\u06FF]/

function freePort(): Promise<number> {
  return new Promise((resolve, reject) => {
    const srv = net.createServer()
    srv.unref()
    srv.on('error', reject)
    srv.listen(0, '127.0.0.1', () => {
      const addr = srv.address()
      const port = typeof addr === 'object' && addr ? addr.port : 0
      srv.close(() => resolve(port))
    })
  })
}

async function startServer(): Promise<{ origin: string; child: ChildProcess; dir: string }> {
  const entry = path.resolve('.output/server/index.mjs')
  assert.ok(fs.existsSync(entry), 'production build missing (.output/server/index.mjs); run `npm run build` first')
  const port = await freePort()
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'iiraan-meta-check-'))
  const origin = `http://127.0.0.1:${port}`
  const child = spawn(process.execPath, [entry], {
    env: {
      ...process.env,
      PORT: String(port),
      HOST: '127.0.0.1',
      NODE_ENV: 'production',
      DATABASE_URL: 'file:data/iran.db',
      COMMENTS_DATABASE_URL: `file:${path.join(dir, 'comments.db')}`,
      ENGAGE_DATABASE_URL: `file:${path.join(dir, 'engage.db')}`,
      RETENTION_SCHEDULER: 'off',
    },
    stdio: ['ignore', 'ignore', 'pipe'],
  })
  let stderr = ''
  child.stderr?.on('data', (b: Buffer) => { stderr += b.toString('utf8').slice(0, 2000) })
  const until = Date.now() + 30_000
  for (;;) {
    if (child.exitCode != null) throw new Error(`server exited (${child.exitCode}): ${stderr}`)
    try { if ((await fetch(`${origin}/sitemap.xml`)).ok) break } catch { /* not listening yet */ }
    if (Date.now() > until) { child.kill('SIGTERM'); throw new Error('production server did not start in 30 s') }
    await new Promise((r) => setTimeout(r, 150))
  }
  return { origin, child, dir }
}

test('every listed Persian page has a meta description that fits a search result whole', { timeout: 240_000 }, async () => {
  const { origin, child, dir } = await startServer()
  try {
    const index = await (await fetch(`${origin}/sitemap.xml`)).text()
    const paths = (await Promise.all(locs(index).map(async (p) => locs(await (await fetch(`${origin}${p}`)).text())))).flat()
    assert.ok(paths.length > 1000, `expected >1000 sitemap URLs, got ${paths.length}`)

    const problems: string[] = []
    let next = 0
    const worker = async () => {
      while (next < paths.length) {
        const p = paths[next++]
        const res = await fetch(`${origin}${encodeURI(p)}`)
        if (!res.ok) { problems.push(`${p}: HTTP ${res.status}`); continue }
        const html = await res.text()
        if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue
        const raw = /<meta name="description" content="([^"]*)"/.exec(html)?.[1]
        if (raw === undefined) { problems.push(`${p}: no meta description`); continue }
        const description = decode(raw)
        if (!PERSIAN.test(description)) continue
        const problem = metaDescriptionProblem(description)
        if (problem) problems.push(`${p}: ${problem} — ${description}`)
      }
    }
    await Promise.all(Array.from({ length: 24 }, worker))
    assert.deepEqual(problems, [])
  } finally {
    child.kill('SIGTERM')
    fs.rmSync(dir, { recursive: true, force: true })
  }
})
