import assert from 'node:assert/strict'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { REDIRECT_PATHS } from './publicPaths'
import { EXPLORE_GROUPS } from '../components/explore/catalog'
import { FA_BAR, footerColumns, groupItems, navFor } from '../components/nav/menu'

// Guard: an internal link must point at the canonical URL, never at a path that answers with a redirect
// (the post-deploy crawler follows no redirects and fails on a 301).
const redirects = new Set(REDIRECT_PATHS)

test('menus, footer and /explore never link to a redirecting path', () => {
  const hrefs = [
    ...EXPLORE_GROUPS.flatMap((g) => g.links.map((l) => l.href)),
    ...FA_BAR.map((l) => l.href),
    ...footerColumns().flatMap((c) => c.items.map((i) => i.href)),
    ...(['fa'] as const).flatMap((loc) => navFor(loc).flatMap((e) => (e.kind === 'group' ? groupItems(e).map((i) => i.href) : [e.href]))),
  ]
  for (const h of hrefs) assert.ok(!redirects.has(h.split('#')[0]), `${h} redirects: link to its canonical page instead`)
})

test('no source file hard-codes a link to a legacy redirect path', () => {
  const legacy = ['/darius']
  const files: string[] = []
  const walk = (dir: string) => {
    for (const n of readdirSync(dir)) {
      const p = join(dir, n)
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.(tsx?|md)$/.test(n) && !/\.test\.|routeTree\.gen|publicPaths\.ts$/.test(n) && !p.includes('/routes/')) files.push(p)
    }
  }
  walk('src')
  for (const f of files) {
    const text = readFileSync(f, 'utf8')
    for (const l of legacy) assert.ok(!new RegExp(`['"\`(]${l}(['"\`#?)])`).test(text), `${f} links to ${l}`)
  }
})
