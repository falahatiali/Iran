import { test, expect } from '@playwright/test'
import { metaDescriptionProblem } from '../src/lib/persianStyle/meta'

/** Every page the sitemaps list, as served: its Persian meta description is a whole sentence that a search result shows
 * uncut (120–155 characters, no «…»). Pages marked noindex are not in search results and are skipped. */
const ENTITIES: Record<string, string> = { amp: '&', quot: '"', apos: "'", lt: '<', gt: '>', nbsp: '\u00a0' }
const decode = (s: string) => s.replace(/&(#x[\da-f]+|#\d+|\w+);/gi, (m, e: string) =>
  e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENTITIES[e] ?? m)
const locs = (xml: string) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(decode(m[1])).pathname)
const PERSIAN = /[\u0600-\u06FF]/

test('every listed Persian page has a meta description that fits a search result whole', async ({ request }, info) => {
  test.skip(info.project.name !== 'desktop', 'one crawl is enough')
  test.setTimeout(240_000)
  const index = await (await request.get('/sitemap.xml')).text()
  const paths = (await Promise.all(locs(index).map(async (p) => locs(await (await request.get(p)).text())))).flat()
  expect(paths.length).toBeGreaterThan(1000)

  const problems: string[] = []
  let next = 0
  const worker = async () => {
    while (next < paths.length) {
      const path = paths[next++]
      const res = await request.get(encodeURI(path))
      if (!res.ok()) { problems.push(`${path}: HTTP ${res.status()}`); continue }
      const html = await res.text()
      if (/<meta name="robots" content="[^"]*noindex/.test(html)) continue
      const raw = /<meta name="description" content="([^"]*)"/.exec(html)?.[1]
      if (raw === undefined) { problems.push(`${path}: no meta description`); continue }
      const description = decode(raw)
      if (!PERSIAN.test(description)) continue
      const problem = metaDescriptionProblem(description)
      if (problem) problems.push(`${path}: ${problem} — ${description}`)
    }
  }
  await Promise.all(Array.from({ length: 8 }, worker))
  expect(problems).toEqual([])
})
