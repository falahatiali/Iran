/* «مسیر خواننده» in memory: the same contract as the SQLite adapter, without persistence. */
import type { JourneyRepository, PageSort, PageStat, PageView, VisitSummary } from '../journeyTypes'
import { dayOf } from '../logDays'

type Rec = PageView & { day: string }
/** the daily sum of rows that have left the raw log (the SQL adapter's `page_daily`) */
interface Sum { day: string; path: string; views: number; visits: number; ms: number; timed: number; scroll: number; entries: number; exits: number; bounces: number }
type Agg = Omit<Sum, 'day' | 'path' | 'bounces'> & { readers: number }
const TEHRAN_MS = 12_600_000
const cmp = (a: string | null, b: string | null) => (a === b ? 0 : a == null ? -1 : b == null ? 1 : a < b ? -1 : 1)

export function summarize(rows: PageView[]): VisitSummary {
  const first = rows[0], last = rows[rows.length - 1]
  return {
    visitId: first.visitId, userId: rows.find((r) => r.userId != null)?.userId ?? null, startedAt: first.startedAt, lastAt: last.startedAt,
    pages: rows.length, ms: rows.reduce((a, r) => a + r.ms, 0), entry: first.path, exit: last.path, device: first.device, refHost: first.refHost,
  }
}

export function memoryJourney() {
  const rows: Rec[] = []
  const titles = new Map<string, string>()
  let seq = 0
  const view = (r: Rec): PageView => ({ id: r.id, visitId: r.visitId, seq: r.seq, userId: r.userId, path: r.path, prevPath: r.prevPath, nextPath: r.nextPath, refHost: r.refHost, device: r.device, startedAt: r.startedAt, ms: r.ms, scroll: r.scroll })
  const sums: Sum[] = []
  const titleHas = (path: string, search?: string) => {
    const q = search?.trim().toLowerCase()
    return !q || path.toLowerCase().includes(q) || (titles.get(path) ?? '').toLowerCase().includes(q)
  }
  const agg = (list: Rec[], settled: number): Agg => ({
    views: list.length, visits: new Set(list.map((r) => r.visitId)).size, readers: new Set(list.filter((r) => r.userId != null).map((r) => r.userId)).size,
    ms: list.reduce((a, r) => a + r.ms, 0), timed: list.filter((r) => r.ms > 0).length, scroll: list.reduce((a, r) => a + r.scroll, 0),
    entries: list.filter((r) => r.prevPath == null).length, exits: list.filter((r) => r.nextPath == null && r.startedAt < settled).length,
  })
  /** every page's numbers: the raw rows of the window and the daily sums of the rows that have left it */
  const stats = (q: { since: number; settled: number }, keep: (path: string) => boolean): PageStat[] => {
    const m = new Map<string, Agg>()
    for (const [path, list] of byPath(rows.filter((r) => r.startedAt >= q.since && keep(r.path)))) m.set(path, agg(list, q.settled))
    for (const x of sums) if (x.day >= dayOf(q.since) && keep(x.path)) {
      const a = m.get(x.path) ?? { views: 0, visits: 0, readers: 0, ms: 0, timed: 0, scroll: 0, entries: 0, exits: 0 }
      m.set(x.path, { views: a.views + x.views, visits: a.visits + x.visits, readers: a.readers, ms: a.ms + x.ms, timed: a.timed + x.timed, scroll: a.scroll + x.scroll, entries: a.entries + x.entries, exits: a.exits + x.exits })
    }
    return [...m].map(([path, a]) => ({ path, views: a.views, visits: a.visits, readers: a.readers, avgMs: a.timed ? Math.round(a.ms / a.timed) : 0, avgScroll: Math.round(a.scroll / a.views), entries: a.entries, exits: a.exits }))
  }
  const byPath = (list: Rec[]) => {
    const m = new Map<string, Rec[]>()
    for (const r of list) m.set(r.path, [...(m.get(r.path) ?? []), r])
    return m
  }
  const ORDER: Record<PageSort, (a: PageStat, b: PageStat) => number> = {
    views: (a, b) => b.views - a.views || cmp(a.path, b.path),
    time: (a, b) => b.avgMs - a.avgMs || b.views - a.views || cmp(a.path, b.path),
    exits: (a, b) => b.exits - a.exits || b.views - a.views || cmp(a.path, b.path),
    exitRate: (a, b) => b.exits / (b.views + 5) - a.exits / (a.views + 5) || b.views - a.views || cmp(a.path, b.path),
    entries: (a, b) => b.entries - a.entries || b.views - a.views || cmp(a.path, b.path),
  }
  const tally = <K extends string | null>(keys: K[]) => {
    const m = new Map<K, number>()
    for (const k of keys) m.set(k, (m.get(k) ?? 0) + 1)
    return [...m].sort((a, b) => b[1] - a[1] || cmp(a[0], b[0]))
  }

  const repo: JourneyRepository = {
    async record(v) {
      if (!rows.some((r) => r.visitId === v.visitId && r.seq === v.seq)) {
        rows.push({ id: ++seq, visitId: v.visitId, seq: v.seq, userId: v.userId, path: v.path, prevPath: v.prevPath, nextPath: null, refHost: v.refHost, device: v.device, startedAt: v.startedAt, ms: 0, scroll: 0, day: v.day })
      }
      if (v.seq > 0) { const p = rows.find((r) => r.visitId === v.visitId && r.seq === v.seq - 1); if (p && p.nextPath == null) p.nextPath = v.path }
      if (v.userId != null) for (const r of rows) if (r.visitId === v.visitId && r.userId == null) r.userId = v.userId
    },
    async finish(visitId, n, d) {
      const r = rows.find((x) => x.visitId === visitId && x.seq === n)
      if (r) { r.ms = Math.max(r.ms, d.ms); r.scroll = Math.max(r.scroll, d.scroll) }
    },
    async setTitle(path, title) { titles.set(path, title) },
    async titles(paths) { return new Map(paths.flatMap((p) => (titles.has(p) ? [[p, titles.get(p)!] as [string, string]] : []))) },

    async readerViews(userId, q) {
      return rows.filter((r) => r.userId === userId && (q.before == null || r.id < q.before)).sort((a, b) => b.id - a.id).slice(0, q.limit).map(view)
    },
    async readerPages(userId, q) {
      const out = [...byPath(rows.filter((r) => r.userId === userId))].map(([path, list]) => ({
        path, views: list.length, ms: list.reduce((a, r) => a + r.ms, 0), days: new Set(list.map((r) => r.day)).size,
        firstAt: Math.min(...list.map((r) => r.startedAt)), lastAt: Math.max(...list.map((r) => r.startedAt)), scroll: Math.max(...list.map((r) => r.scroll)),
      }))
      out.sort(q.sort === 'recent' ? (a, b) => b.lastAt - a.lastAt || cmp(a.path, b.path)
        : q.sort === 'time' ? (a, b) => b.ms - a.ms || b.views - a.views || cmp(a.path, b.path)
          : (a, b) => b.views - a.views || b.lastAt - a.lastAt || cmp(a.path, b.path))
      return out.slice(0, q.limit)
    },
    async readerDays(userId, since) {
      const m = new Map<string, { views: number; ms: number }>()
      for (const r of rows) if (r.userId === userId && r.startedAt >= since) { const x = m.get(r.day) ?? { views: 0, ms: 0 }; m.set(r.day, { views: x.views + 1, ms: x.ms + r.ms }) }
      return [...m].sort((a, b) => cmp(a[0], b[0])).map(([day, x]) => ({ day, ...x }))
    },
    async readerTotals(userId) {
      const mine = rows.filter((r) => r.userId === userId)
      return {
        views: mine.length, pages: new Set(mine.map((r) => r.path)).size, visits: new Set(mine.map((r) => r.visitId)).size, ms: mine.reduce((a, r) => a + r.ms, 0),
        days: new Set(mine.map((r) => r.day)).size, firstAt: mine.length ? Math.min(...mine.map((r) => r.startedAt)) : null, lastAt: mine.length ? Math.max(...mine.map((r) => r.startedAt)) : null,
      }
    },
    async readerPaths(userId, limit) { return [...new Set(rows.filter((r) => r.userId === userId).map((r) => r.path))].slice(0, limit) },
    async clearReader(userId) { for (let i = rows.length - 1; i >= 0; i--) if (rows[i].userId === userId) rows.splice(i, 1) },

    async totals(q) {
      const list = rows.filter((r) => r.startedAt >= q.since)
      const old = sums.filter((x) => x.day >= dayOf(q.since))
      const add = (k: 'views' | 'entries' | 'ms' | 'bounces') => old.reduce((a, x) => a + x[k], 0)
      return {
        views: list.length + add('views'), visits: new Set(list.map((r) => r.visitId)).size + add('entries'), readers: new Set(list.filter((r) => r.userId != null).map((r) => r.userId)).size,
        ms: list.reduce((a, r) => a + r.ms, 0) + add('ms'), pages: new Set([...list.map((r) => r.path), ...old.map((x) => x.path)]).size,
        bounces: list.filter((r) => r.seq === 0 && r.nextPath == null && r.startedAt < q.settled).length + add('bounces'),
      }
    },
    async daily(q) {
      const m = new Map<string, Rec[]>()
      for (const r of rows) if (r.startedAt >= q.since && (q.path == null || r.path === q.path)) m.set(r.day, [...(m.get(r.day) ?? []), r])
      const days = new Map([...m].map(([day, list]) => [day, {
        day, views: list.length, visits: new Set(list.map((r) => r.visitId)).size, readers: new Set(list.filter((r) => r.userId != null).map((r) => r.userId)).size,
      }]))
      for (const x of sums) if (x.day >= dayOf(q.since) && (q.path == null || x.path === q.path)) {
        const d = days.get(x.day) ?? { day: x.day, views: 0, visits: 0, readers: 0 }
        days.set(x.day, { ...d, views: d.views + x.views, visits: d.visits + (q.path != null ? x.visits : x.entries) })
      }
      return [...days.values()].sort((a, b) => cmp(a.day, b.day))
    },
    async pages(q) {
      return stats(q, (path) => titleHas(path, q.search)).sort(ORDER[q.sort] ?? ORDER.views).slice(q.offset, q.offset + q.limit)
    },
    async countPages(q) { return stats({ since: q.since, settled: 0 }, (path) => titleHas(path, q.search)).length },
    async pageStat(path, q) {
      return stats(q, (p) => p === path)[0] ?? null
    },
    async neighbors(path, q) {
      const list = rows.filter((r) => r.path === path && r.startedAt >= q.since)
      const keys = q.dir === 'prev' ? list.map((r) => r.prevPath) : list.filter((r) => r.nextPath != null || r.startedAt < q.settled).map((r) => r.nextPath)
      return tally(keys).slice(0, q.limit).map(([p, count]) => ({ path: p, count }))
    },
    async flows(q) {
      return tally(rows.filter((r) => r.startedAt >= q.since && r.nextPath != null).map((r) => `${r.path}\n${r.nextPath}`)).slice(0, q.limit)
        .map(([k, count]) => { const [from, to] = k.split('\n'); return { from, to, count } })
    },
    async breakdown(field, q) {
      const list = rows.filter((r) => r.startedAt >= q.since)
      if (field === 'hour') {
        const hours = list.map((r) => Math.floor((((r.startedAt + TEHRAN_MS) / 1000) % 86400) / 3600))
        const m = new Map<number, number>()
        for (const h of hours) m.set(h, (m.get(h) ?? 0) + 1)
        return [...m].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, q.limit).map(([h, count]) => ({ value: String(h), count }))
      }
      const heads = list.filter((r) => r.seq === 0)
      const keys = field === 'device' ? heads.map((r) => r.device) : heads.flatMap((r) => (r.refHost != null ? [r.refHost] : []))
      return tally(keys).slice(0, q.limit).map(([value, count]) => ({ value, count }))
    },
    async visits(q) {
      const heads = rows.filter((r) => r.seq === 0 && (q.before == null || r.startedAt < q.before)
        && (q.userId != null ? r.userId === q.userId : q.signedIn == null || (r.userId != null) === q.signedIn))
        .sort((a, b) => b.startedAt - a.startedAt || b.id - a.id).slice(0, q.limit)
      return heads.map((h) => summarize(rows.filter((r) => r.visitId === h.visitId).sort((a, b) => a.seq - b.seq).map(view)))
    },
    async visitsByIds(ids) {
      return ids.flatMap((id) => { const mine = rows.filter((r) => r.visitId === id).sort((a, b) => a.seq - b.seq).map(view); return mine.length ? [summarize(mine)] : [] })
    },
    async visit(visitId) { return rows.filter((r) => r.visitId === visitId).sort((a, b) => a.seq - b.seq).map(view) },
    async activeReaders(q) {
      const m = new Map<number, { views: number; ms: number; lastAt: number }>()
      for (const r of rows) if (r.userId != null && r.startedAt >= q.since) {
        const x = m.get(r.userId) ?? { views: 0, ms: 0, lastAt: 0 }
        m.set(r.userId, { views: x.views + 1, ms: x.ms + r.ms, lastAt: Math.max(x.lastAt, r.startedAt) })
      }
      return [...m].map(([userId, x]) => ({ userId, ...x })).sort((a, b) => b.views - a.views || b.lastAt - a.lastAt).slice(0, q.limit)
    },
    async prune(q) {
      const going = rows.filter((r) => r.startedAt < (r.userId == null ? q.guestBefore : q.memberBefore))
      const groups = new Map<string, Rec[]>()
      for (const r of going) { const k = `${r.day}\n${r.path}\n${r.userId == null ? 0 : 1}`; groups.set(k, [...(groups.get(k) ?? []), r]) }
      for (const list of groups.values()) {
        const a = agg(list, Infinity)
        sums.push({ day: list[0].day, path: list[0].path, views: a.views, visits: a.visits, ms: a.ms, timed: a.timed, scroll: a.scroll, entries: a.entries, exits: a.exits, bounces: list.filter((r) => r.seq === 0 && r.nextPath == null).length })
      }
      for (let i = rows.length - 1; i >= 0; i--) if (going.includes(rows[i])) rows.splice(i, 1)
      return going.length
    },
  }
  /** the account is gone: so is its path (as the database's cascade does) */
  const dropUser = (id: number) => { for (let i = rows.length - 1; i >= 0; i--) if (rows[i].userId === id) rows.splice(i, 1) }
  return { repo, dropUser }
}
