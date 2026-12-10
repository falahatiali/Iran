/* Pure cleaning for scripts/notables.ts: Wikidata rows → one dated entry per person-and-kind or event. No I/O, so the
 * rules are unit-tested (./notables.test.ts). */
import { normalizePersian } from '../../lib/persianStyle/rules'
import type { Notable, NotableKind } from './types'

/** Iran and the states the site treats as Iran across the centuries (citizenship / country on Wikidata) */
export const NOTABLE_STATES = [
  'Q794', // Iran
  'Q107258515', // Pahlavi Iran
  'Q63158027', // Qajar Iran
  'Q18234383', // Safavid Iran
  'Q63149558', // Afsharid Iran
  'Q83311', // Persia
] as const

export interface RawRow { item: string; label: string; desc?: string; kind: NotableKind; time: string; links: number; fa: string }

/** names that never appear on the site */
const NEVER = new RegExp(`${['\u062c', '\u0646', '\u062a'].join('')}[\\s\u200c]*${['\u062e', '\u0648', '\u0627', '\u0647'].join('')}|jannat\\s*khah`, 'i')

/** how the site writes some names, whatever the label says */
const NAMES: Record<string, string> = {
  Q334871: 'شاهزاده رضا پهلوی',
}

const DESC_MAX = 140

/** a Wikipedia page outside the article namespace (ویکی‌پدیا:…, Wikipedia:…, رده:…) */
export const NAMESPACED = /^(?:ویکی\u200c?پدیا|Wikipedia|رده|الگو|پرونده|کاربر|درگاه|Category|Template|Portal|User):/i

/** "1950-03-21T00:00:00Z" / "-0329-01-15T00:00:00Z" → [y, m, d]. Wikidata RDF times are proleptic Gregorian with
 * astronomical years (0 = 1 BCE), so -0329 is 330 BCE, written -330 like the rest of the site. */
export function parseWikidataDay(time: string): [number, number, number] | null {
  const m = /^([+-]?)(\d{1,6})-(\d{2})-(\d{2})T/.exec(time)
  if (!m) return null
  const astro = (m[1] === '-' ? -1 : 1) * Number(m[2])
  const y = astro <= 0 ? astro - 1 : astro
  const mo = Number(m[3])
  const d = Number(m[4])
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null
  return [y, mo, d]
}

/** bidi marks and runs of white space out; Persian yeh and kaf in */
const plain = (s: string) => s.replace(/[\u200e\u200f\u202a-\u202e]/g, '').replace(/\s+/g, ' ').trim()
  .replace(/\u064A/g, '\u06CC').replace(/\u0643/g, '\u06A9')
/** shown text also follows the site's style guide (docs/STYLE_GUIDE.md); an article title is a link target and keeps its form */
const prose = (s: string) => normalizePersian(plain(s))

const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(' ', n - 1)).trim()}…`)

export function cleanNotables(rows: RawRow[], thisYear = new Date().getUTCFullYear()): Notable[] {
  const groups = new Map<string, RawRow[]>()
  for (const r of rows) {
    const q = r.item.split('/').pop() ?? ''
    if (!/^Q\d+$/.test(q)) continue
    const k = `${q}|${r.kind}`
    groups.set(k, [...(groups.get(k) ?? []), r])
  }
  const out: Notable[] = []
  for (const [k, list] of groups) {
    const q = k.split('|')[0]
    const days = new Set(list.map((r) => r.time.slice(0, r.time.indexOf('T'))))
    if (days.size !== 1) continue // two dates for the same thing: left out, not guessed
    const day = parseWikidataDay(list[0].time)
    if (!day || day[0] > thisYear) continue
    const r = list[0]
    const name = NAMES[q] ?? prose(r.label)
    // an event's description on Wikidata is often another item's (a battle described as a landmark): people only
    const about = r.desc && r.kind !== 'event' ? clip(prose(r.desc), DESC_MAX) : undefined
    const article = plain(r.fa)
    if (!name || /^Q\d+$/.test(name) || [name, about, article].some((s) => s && NEVER.test(s))) continue
    // a project page (ویکی‌پدیا:…), not an article about the person or event
    if (NAMESPACED.test(article)) continue
    out.push({ q, kind: r.kind, y: day[0], m: day[1], d: day[2], name, ...(about ? { about } : {}), article, links: r.links })
  }
  return out.sort((a, b) => a.m - b.m || a.d - b.d || b.links - a.links || a.q.localeCompare(b.q))
}
