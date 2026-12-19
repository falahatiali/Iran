/* No page may stay hidden: every fixed page under src/routes is a door of the /explore catalog, or sits under a page
 * that is (a book's chapters under the library, a dynasty's pages under the dynasty list). A new page that nobody
 * links from the menus fails here until it gets a place in catalog.ts and menu.ts. */
import assert from 'node:assert/strict'
import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { test } from 'node:test'
import { exploreHrefs } from './catalog'

/** Not pages a reader browses to: sign-in, back office, probes, mini-app, mail links, a redirect, the account panel (opened from the account button). */
const NOT_BROWSED = ['/__root', '/account', '/admin', '/healthz', '/tg', '/remind', '/unsubscribe', '/darius', '/en', '/me']

function routePaths(dir: string, base = ''): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const rel = `${base}/${e.name}`
    if (e.isDirectory()) return routePaths(join(dir, e.name), rel)
    if (!/\.tsx?$/.test(e.name)) return []
    return [rel.replace(/\.tsx?$/, '').replace(/\/index$/, '') || '/']
  })
}

test('every fixed page is a door of the catalog, or under one', () => {
  const doors = new Set(exploreHrefs().map((h) => h.split('#')[0]))
  const pages = routePaths(join(process.cwd(), 'src/routes'))
    .filter((p) => !p.includes('$') && !p.includes('['))
    .filter((p) => !NOT_BROWSED.some((n) => p === n || p.startsWith(`${n}/`)))
  assert.ok(pages.length > 20, 'the route scan found the pages')
  const hidden = pages.filter((p) => {
    if (p === '/' || p === '/explore') return false
    for (let q = p; q; q = q.slice(0, q.lastIndexOf('/'))) if (doors.has(q)) return false
    return true
  })
  assert.deepEqual(hidden, [], `hidden pages, add them to catalog.ts and menu.ts: ${hidden.join(', ')}`)
})
