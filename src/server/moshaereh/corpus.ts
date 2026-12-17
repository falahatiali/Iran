/* Server-only indexed poetry corpus for Live Moshaereh («مشاعرهٔ زنده»).
 * Built strictly from real verses already in the repository (Hafez 495 ghazals, Shahnameh 19 stories, Khayyam rubaiyat).
 * Never invented, never modified, and never bundled into the client JS. */
import fs from 'node:fs'
import path from 'node:path'
import { fa } from '../../lib/format'
import {
  allowedStartingLetters,
  compactSimilarity,
  firstLetter,
  lastLetter,
  normalizeLetters,
  normalizePersianText,
} from '../../lib/moshaereh/normalize'
import type { VerseRef } from '../../lib/moshaereh/rules'

interface IndexedVerse extends VerseRef {
  normFull: string
  normA: string
  normB: string
  searchText: string
}

export interface MoshaerehCorpus {
  total: number
  poetCounts: Record<string, number>
  byId(id: string): VerseRef | null
  remaining(letter: string, used: ReadonlySet<string>): number
  fallbackFor(letter: string, used: ReadonlySet<string>): { allowed: string[]; fallback: string | null }
  pickOpening(chance: () => number): VerseRef
  matchInput(rawText: string, allowed: readonly string[], used: ReadonlySet<string>): { ok: true; verse: VerseRef } | { ok: false; error: 'verse_not_found' | 'wrong_letter' | 'verse_already_used' }
  search(query: string, allowed: readonly string[], used: ReadonlySet<string>, limit?: number): VerseRef[]
  suggest(allowed: readonly string[], used: ReadonlySet<string>, count: number, chance: () => number): VerseRef[]
  pickBotVerse(allowed: readonly string[], used: ReadonlySet<string>, level: 1 | 2 | 3, chance: () => number): VerseRef | null
}

const SHAH_TITLES: Record<string, string> = {
  anushirvan: 'انوشیروان', 'bahram-gur': 'بهرام گور', 'bizhan-manizheh': 'بیژن و منیژه',
  fereydun: 'فریدون', 'haft-khan': 'هفت خان رستم', hushang: 'هوشنگ', iraj: 'ایرج',
  jamshid: 'جمشید', 'kay-khosrow': 'کیخسرو', keyumars: 'کیومرث', manuchehr: 'منوچهر',
  'rostam-birth': 'زادن رستم', 'rostam-esfandiar': 'رستم و اسفندیار', 'rostam-shaghad': 'رستم و شغاد',
  siyavash: 'سیاوش', sohrab: 'رستم و سهراب', tahmuras: 'تهمورث', zahhak: 'ضحاک', zal: 'زال و رودابه',
}

const toRef = (v: IndexedVerse): VerseRef => ({
  id: v.id, a: v.a, b: v.b, poet: v.poet, source: v.source, href: v.href, first: v.first, last: v.last,
})

function findDataRoot(): string {
  const candidates = [
    path.resolve(process.cwd(), 'src/data'),
    path.resolve(process.cwd(), '../src/data'),
  ]
  for (const c of candidates) if (fs.existsSync(c)) return c
  return candidates[0]
}

let cached: MoshaerehCorpus | null = null

export function getMoshaerehCorpus(): MoshaerehCorpus {
  if (cached) return cached

  const root = findDataRoot()
  const all: IndexedVerse[] = []
  const byIdMap = new Map<string, IndexedVerse>()
  const byFirst = new Map<string, IndexedVerse[]>()
  const byNormFull = new Map<string, IndexedVerse>()
  const byNormHemi = new Map<string, IndexedVerse>()
  const poetCounts: Record<string, number> = {}

  const add = (id: string, aRaw: string, bRaw: string, poet: string, source: string, href: string) => {
    const a = aRaw.trim()
    const b = bRaw.trim()
    if (!a || !b) return
    const normA = normalizeLetters(a)
    const normB = normalizeLetters(b)
    if (normA.length < 5 || normB.length < 5) return
    const normFull = normA + normB
    if (byNormFull.has(normFull)) return
    const first = firstLetter(normA)
    const last = lastLetter(normB)
    if (!first || !last) return
    const entry: IndexedVerse = {
      id, a, b, poet, source, href, first, last, normFull, normA, normB,
      searchText: normalizePersianText(a + ' ' + b),
    }
    all.push(entry)
    byIdMap.set(id, entry)
    byNormFull.set(normFull, entry)
    if (!byNormHemi.has(normA)) byNormHemi.set(normA, entry)
    if (!byNormHemi.has(normB)) byNormHemi.set(normB, entry)
    let list = byFirst.get(first)
    if (!list) { list = []; byFirst.set(first, list) }
    list.push(entry)
    poetCounts[poet] = (poetCounts[poet] ?? 0) + 1
  }

  // 1. Hafez: 495 ghazals
  const hafezDir = path.join(root, 'library/hafez/text/ghazals')
  if (fs.existsSync(hafezDir)) {
    const files = fs.readdirSync(hafezDir).filter((f) => f.endsWith('.json')).sort((x, y) => parseInt(x, 10) - parseInt(y, 10))
    for (const f of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(hafezDir, f), 'utf8')) as { n: number; bayts?: { l?: string[] }[] }
      const bayts = raw.bayts ?? []
      for (let i = 0; i < bayts.length; i++) {
        const l = bayts[i]?.l
        if (!l || l.length < 2) continue
        add('h:' + raw.n + ':' + (i + 1), l[0], l[1], 'حافظ', 'غزل ' + fa(raw.n) + ' حافظ', '/library/hafez/ghazal/' + raw.n)
      }
    }
  }

  // 2. Khayyam: Foroughi rubaiyat (each quatrain yields 2 authentic couplets)
  const khayyamFile = path.join(root, 'library/khayyam/text/foroughi.json')
  if (fs.existsSync(khayyamFile)) {
    const raw = JSON.parse(fs.readFileSync(khayyamFile, 'utf8')) as { quatrains?: { n: number; lines?: string[] }[]; poems?: { n: number; lines?: string[] }[] } | { n: number; lines?: string[] }[]
    const list = Array.isArray(raw) ? raw : (raw.quatrains ?? raw.poems ?? [])
    for (const q of list) {
      const lines = q.lines ?? []
      if (lines.length >= 2) add('k:' + q.n + ':1', lines[0], lines[1], 'خیام', 'رباعی ' + fa(q.n) + ' خیام', '/library/khayyam/foroughi')
      if (lines.length >= 4) add('k:' + q.n + ':2', lines[2], lines[3], 'خیام', 'رباعی ' + fa(q.n) + ' خیام', '/library/khayyam/foroughi')
    }
  }

  // 3. Ferdowsi: Shahnameh (19 stories)
  const shahDir = path.join(root, 'shahnameh/poems')
  if (fs.existsSync(shahDir)) {
    const files = fs.readdirSync(shahDir).filter((f) => f.endsWith('.json')).sort()
    for (const f of files) {
      const raw = JSON.parse(fs.readFileSync(path.join(shahDir, f), 'utf8')) as { slug: string; poems?: { ganjoorId: number; couplets?: { n: number; a: string; b: string }[] }[] }
      const slug = raw.slug || f.replace('.json', '')
      const label = SHAH_TITLES[slug] ?? slug
      for (const p of raw.poems ?? []) {
        for (const c of p.couplets ?? []) {
          add('s:' + slug + ':' + p.ganjoorId + ':' + c.n, c.a, c.b, 'فردوسی', 'شاهنامه · ' + label, '/shahnameh/' + slug)
        }
      }
    }
  }

  // Good opening verses: matla of Hafez ghazals and famous couplets whose ending letter has >= 300 answers
  const openings = all.filter((v) => (v.poet === 'حافظ' && v.id.endsWith(':1')) && (byFirst.get(v.last)?.length ?? 0) >= 300)
  const openingPool = openings.length > 0 ? openings : all.filter((v) => (byFirst.get(v.last)?.length ?? 0) >= 100)

  const remaining = (letter: string, used: ReadonlySet<string>): number => {
    const list = byFirst.get(letter)
    if (!list) return 0
    let c = 0
    for (const v of list) if (!used.has(v.id)) c++
    return c
  }

  const fallbackFor = (letter: string, used: ReadonlySet<string>) => allowedStartingLetters(letter, remaining(letter, used))

  const poolFor = (allowed: readonly string[], used: ReadonlySet<string>): IndexedVerse[] => {
    const out: IndexedVerse[] = []
    for (const ch of allowed) {
      const list = byFirst.get(ch)
      if (!list) continue
      for (const v of list) if (!used.has(v.id)) out.push(v)
    }
    return out
  }

  cached = {
    total: all.length,
    poetCounts,
    byId: (id) => { const v = byIdMap.get(id); return v ? toRef(v) : null },
    remaining,
    fallbackFor,
    pickOpening(chance) {
      const idx = Math.floor(chance() * openingPool.length)
      return toRef(openingPool[idx] ?? all[0])
    },
    matchInput(rawText, allowed, used) {
      const compact = normalizeLetters(rawText)
      if (compact.length < 8) return { ok: false, error: 'verse_not_found' }

      // 1. Exact full bayt or exact hemistich match anywhere in corpus (so we give precise wrong_letter / duplicate errors)
      const exact = byNormFull.get(compact) ?? byNormHemi.get(compact)
      if (exact) {
        if (!allowed.includes(exact.first)) return { ok: false, error: 'wrong_letter' }
        if (used.has(exact.id)) return { ok: false, error: 'verse_already_used' }
        return { ok: true, verse: toRef(exact) }
      }

      // 2. Fuzzy match within allowed-letter candidates (tolerates typos, missing ZWNJ, minor spacing)
      const start = compact[0]
      const candidates = byFirst.get(start) ?? []
      let best: IndexedVerse | null = null
      let bestScore = 0
      for (const v of candidates) {
        const sFull = compactSimilarity(compact, v.normFull)
        const sA = compact.length <= v.normA.length + 6 ? compactSimilarity(compact, v.normA) : 0
        const score = sFull > sA ? sFull : sA
        if (score > bestScore) { bestScore = score; best = v }
      }
      if (best && bestScore >= 0.8) {
        if (!allowed.includes(best.first)) return { ok: false, error: 'wrong_letter' }
        if (used.has(best.id)) return { ok: false, error: 'verse_already_used' }
        return { ok: true, verse: toRef(best) }
      }

      // Check if they typed a verse starting with the wrong letter
      if (!allowed.includes(start)) return { ok: false, error: 'wrong_letter' }
      return { ok: false, error: 'verse_not_found' }
    },
    search(query, allowed, used, limit = 8) {
      const q = normalizePersianText(query)
      const qCompact = normalizeLetters(query)
      const candidates = poolFor(allowed, used)
      if (!q) return candidates.slice(0, limit).map(toRef)
      const out: IndexedVerse[] = []
      // Prefix / substring hits on normalized search text or compact letters
      for (const v of candidates) {
        if (v.searchText.includes(q) || (qCompact.length >= 3 && v.normFull.includes(qCompact))) {
          out.push(v)
          if (out.length >= limit) break
        }
      }
      return out.map(toRef)
    },
    suggest(allowed, used, count, chance) {
      const candidates = poolFor(allowed, used)
      if (candidates.length === 0) return []
      // Prefer mixing poets (Hafez, Khayyam, Ferdowsi) for delight
      const byPoet = new Map<string, IndexedVerse[]>()
      for (const v of candidates) {
        let arr = byPoet.get(v.poet)
        if (!arr) { arr = []; byPoet.set(v.poet, arr) }
        arr.push(v)
      }
      const picks: IndexedVerse[] = []
      const pickedIds = new Set<string>()
      for (const poet of ['حافظ', 'خیام', 'فردوسی']) {
        if (picks.length >= count) break
        const arr = byPoet.get(poet)
        if (!arr || arr.length === 0) continue
        const pick = arr[Math.floor(chance() * arr.length)]
        if (pick && !pickedIds.has(pick.id)) { picks.push(pick); pickedIds.add(pick.id) }
      }
      let guard = 0
      while (picks.length < count && picks.length < candidates.length && guard++ < 40) {
        const pick = candidates[Math.floor(chance() * candidates.length)]
        if (pick && !pickedIds.has(pick.id)) { picks.push(pick); pickedIds.add(pick.id) }
      }
      return picks.map(toRef)
    },
    pickBotVerse(allowed, used, level, chance) {
      const candidates = poolFor(allowed, used)
      if (candidates.length === 0) return null
      if (level === 1) {
        // Novice: prefers Hafez/easy ending letters so the player has fun
        const friendly = candidates.filter((v) => (byFirst.get(v.last)?.length ?? 0) >= 200)
        const pool = friendly.length > 0 ? friendly : candidates
        return toRef(pool[Math.floor(chance() * pool.length)])
      }
      if (level === 3) {
        // Master: picks verses ending in trickier letters (between 15 and 180 answers)
        const tricky = candidates.filter((v) => {
          const n = byFirst.get(v.last)?.length ?? 0
          return n >= 15 && n <= 180
        })
        const pool = tricky.length > 0 ? tricky : candidates
        return toRef(pool[Math.floor(chance() * pool.length)])
      }
      // Intermediate: balanced mix across all poets
      return toRef(candidates[Math.floor(chance() * candidates.length)])
    },
  }
  return cached
}
