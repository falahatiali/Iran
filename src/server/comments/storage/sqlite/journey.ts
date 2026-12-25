/* «مسیر خواننده» in SQLite. Each row knows the page before it and the page after it, so every report here is one
 * grouped pass over one table: no self-joins, and each query walks an index on the time, the path or the reader. */
import type { JourneyRepository, PageSort, PageStat, PageView, VisitSummary } from '../journeyTypes'
import type { Store } from './client'
import { likeOp } from '../../../db/store'
import { dayOf } from '../logDays'

type Row = Record<string, unknown>
const s = (v: unknown) => (v == null ? null : String(v))
const marks = (k: number) => Array.from({ length: k }, () => '?').join(',')
const escapeLike = (x: string) => x.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_')
/** Tehran has kept UTC+3:30 all year since 1401 (2022) */
const TEHRAN_SEC = 12_600

const toView = (r: Row): PageView => ({
  id: Number(r.id), visitId: String(r.visit_id), seq: Number(r.seq), userId: r.user_id == null ? null : Number(r.user_id), path: String(r.path),
  prevPath: s(r.prev_path), nextPath: s(r.next_path), refHost: s(r.ref_host), device: String(r.device), startedAt: Number(r.started_at),
  ms: Number(r.ms), scroll: Number(r.scroll),
})
const toStat = (r: Row): PageStat => ({
  path: String(r.path), views: Number(r.views), visits: Number(r.visits), readers: Number(r.readers), avgMs: Math.round(Number(r.avg_ms ?? 0)),
  avgScroll: Math.round(Number(r.avg_scroll ?? 0)), entries: Number(r.entries ?? 0), exits: Number(r.exits ?? 0),
})
/** A page's numbers from the raw rows of the window and from the daily sums of the rows that have left it
 * (`page_daily` holds only rows that are no longer in `page_views`, so nothing is counted twice).
 * Arguments: settled, since, [raw filter], day of since, [sum filter]. */
const pageStats = (rawWhere = '', sumWhere = '') => `SELECT path, SUM(views) AS views, SUM(visits) AS visits, SUM(readers) AS readers,
  COALESCE(CAST(SUM(ms) AS REAL) / NULLIF(SUM(timed), 0), 0) AS avg_ms, CAST(SUM(scroll) AS REAL) / SUM(views) AS avg_scroll,
  SUM(entries) AS entries, SUM(exits) AS exits FROM (
    SELECT v.path AS path, COUNT(*) AS views, COUNT(DISTINCT v.visit_id) AS visits, COUNT(DISTINCT v.user_id) AS readers,
      SUM(v.ms) AS ms, SUM(CASE WHEN v.ms > 0 THEN 1 ELSE 0 END) AS timed, SUM(v.scroll) AS scroll,
      SUM(CASE WHEN v.prev_path IS NULL THEN 1 ELSE 0 END) AS entries,
      SUM(CASE WHEN v.next_path IS NULL AND v.started_at < ? THEN 1 ELSE 0 END) AS exits
    FROM page_views v WHERE v.started_at >= ?${rawWhere} GROUP BY v.path
    UNION ALL
    SELECT v.path, SUM(v.views), SUM(v.visits), 0, SUM(v.ms), SUM(v.timed), SUM(v.scroll), SUM(v.entries), SUM(v.exits)
    FROM page_daily v WHERE v.day >= ?${sumWhere} GROUP BY v.path
  ) u GROUP BY path`
/** sums the raw rows that match into `page_daily`, then the caller deletes exactly those rows */
const foldPages = (member: 0 | 1) => `INSERT INTO page_daily (day, path, member, views, visits, ms, timed, scroll, entries, exits, bounces)
  SELECT day, path, ${member}, COUNT(*), COUNT(DISTINCT visit_id), SUM(ms), SUM(CASE WHEN ms > 0 THEN 1 ELSE 0 END), SUM(scroll),
    SUM(CASE WHEN prev_path IS NULL THEN 1 ELSE 0 END), SUM(CASE WHEN next_path IS NULL THEN 1 ELSE 0 END),
    SUM(CASE WHEN seq = 0 AND next_path IS NULL THEN 1 ELSE 0 END)
  FROM page_views WHERE user_id IS ${member ? 'NOT NULL' : 'NULL'} AND started_at < ? GROUP BY day, path
  ON CONFLICT (day, path, member) DO UPDATE SET views = page_daily.views + excluded.views, visits = page_daily.visits + excluded.visits,
    ms = page_daily.ms + excluded.ms, timed = page_daily.timed + excluded.timed, scroll = page_daily.scroll + excluded.scroll,
    entries = page_daily.entries + excluded.entries, exits = page_daily.exits + excluded.exits, bounces = page_daily.bounces + excluded.bounces`
const ORDER: Record<PageSort, string> = {
  views: 'views DESC, path',
  time: 'avg_ms DESC, views DESC, path',
  exits: 'exits DESC, views DESC, path',
  // a page seen once and left once is not the worst page of the site: five imagined visits that stayed steady the rate
  exitRate: 'CAST(exits AS REAL) / (views + 5) DESC, views DESC, path',
  entries: 'entries DESC, views DESC, path',
}
const searchSql = (search: string | undefined, LIKE: string) => {
  const q = search?.trim()
  if (!q) return { sql: '', args: [] as unknown[] }
  const like = `%${escapeLike(q)}%`
  return { sql: ` AND (v.path ${LIKE} ? ESCAPE '\\' OR v.path IN (SELECT path FROM page_titles WHERE title ${LIKE} ? ESCAPE '\\'))`, args: [like, like] }
}

export function journeyRepo(db: Store): JourneyRepository {
  const LIKE = likeOp(db.dialect)
  return {
    async record(v) {
      const stmts: { sql: string; args?: unknown[] }[] = [{
        sql: `INSERT INTO page_views (visit_id, seq, user_id, path, prev_path, ref_host, device, started_at, day) VALUES (?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`,
        args: [v.visitId, v.seq, v.userId, v.path, v.prevPath, v.refHost, v.device, v.startedAt, v.day],
      }]
      if (v.seq > 0) stmts.push({ sql: 'UPDATE page_views SET next_path = ? WHERE visit_id = ? AND seq = ? AND next_path IS NULL', args: [v.path, v.visitId, v.seq - 1] })
      if (v.userId != null) stmts.push({ sql: 'UPDATE page_views SET user_id = ? WHERE visit_id = ? AND user_id IS NULL', args: [v.userId, v.visitId] })
      await db.tx(stmts)
    },
    async finish(visitId, seq, d) {
      await db.run('UPDATE page_views SET ms = CASE WHEN ms > ? THEN ms ELSE ? END, scroll = CASE WHEN scroll > ? THEN scroll ELSE ? END WHERE visit_id = ? AND seq = ?', [d.ms, d.ms, d.scroll, d.scroll, visitId, seq])
    },
    async setTitle(path, title, at) {
      await db.run(`INSERT INTO page_titles (path, title, updated_at) VALUES (?,?,?)
        ON CONFLICT (path) DO UPDATE SET title = excluded.title, updated_at = excluded.updated_at WHERE page_titles.title <> excluded.title`, [path, title, at])
    },
    async titles(paths) {
      const out = new Map<string, string>()
      const list = [...new Set(paths)]
      for (let i = 0; i < list.length; i += 400) {
        const part = list.slice(i, i + 400)
        for (const r of await db.all<Row>(`SELECT path, title FROM page_titles WHERE path IN (${marks(part.length)})`, part)) out.set(String(r.path), String(r.title))
      }
      return out
    },

    async readerViews(userId, q) {
      const before = q.before != null ? ' AND id < ?' : ''
      return (await db.all<Row>(`SELECT * FROM page_views WHERE user_id = ?${before} ORDER BY id DESC LIMIT ?`, q.before != null ? [userId, q.before, q.limit] : [userId, q.limit])).map(toView)
    },
    async readerPages(userId, q) {
      const order = q.sort === 'recent' ? 'last_at DESC' : q.sort === 'time' ? 'ms DESC, views DESC' : 'views DESC, last_at DESC'
      return (await db.all<Row>(`SELECT path, COUNT(*) AS views, SUM(ms) AS ms, COUNT(DISTINCT day) AS days, MIN(started_at) AS first_at, MAX(started_at) AS last_at, MAX(scroll) AS scroll
        FROM page_views WHERE user_id = ? GROUP BY path ORDER BY ${order}, path LIMIT ?`, [userId, q.limit]))
        .map((r) => ({ path: String(r.path), views: Number(r.views), ms: Number(r.ms), days: Number(r.days), firstAt: Number(r.first_at), lastAt: Number(r.last_at), scroll: Number(r.scroll) }))
    },
    async readerDays(userId, since) {
      return (await db.all<Row>('SELECT day, COUNT(*) AS views, SUM(ms) AS ms FROM page_views WHERE user_id = ? AND started_at >= ? GROUP BY day ORDER BY day', [userId, since]))
        .map((r) => ({ day: String(r.day), views: Number(r.views), ms: Number(r.ms) }))
    },
    async readerTotals(userId) {
      const r = (await db.get<Row>(`SELECT COUNT(*) AS views, COUNT(DISTINCT path) AS pages, COUNT(DISTINCT visit_id) AS visits, SUM(ms) AS ms, COUNT(DISTINCT day) AS days,
        MIN(started_at) AS first_at, MAX(started_at) AS last_at FROM page_views WHERE user_id = ?`, [userId]))!
      return { views: Number(r.views), pages: Number(r.pages), visits: Number(r.visits), ms: Number(r.ms ?? 0), days: Number(r.days), firstAt: r.first_at == null ? null : Number(r.first_at), lastAt: r.last_at == null ? null : Number(r.last_at) }
    },
    async readerPaths(userId, limit) {
      return (await db.all<Row>('SELECT DISTINCT path FROM page_views WHERE user_id = ? LIMIT ?', [userId, limit])).map((r) => String(r.path))
    },
    async clearReader(userId) { await db.run('DELETE FROM page_views WHERE user_id = ?', [userId]) },

    async totals(q) {
      const r = (await db.get<Row>(`SELECT COUNT(*) AS views, COUNT(DISTINCT visit_id) AS visits, COUNT(DISTINCT user_id) AS readers, SUM(ms) AS ms, COUNT(DISTINCT path) AS pages
        FROM page_views WHERE started_at >= ?`, [q.since]))!
      const b = await db.get<Row>('SELECT COUNT(*) AS n FROM page_views WHERE started_at >= ? AND seq = 0 AND next_path IS NULL AND started_at < ?', [q.since, q.settled])
      // the rows that have left the raw window: a visit is counted where it began
      const day = dayOf(q.since)
      const old = (await db.get<Row>('SELECT COALESCE(SUM(views), 0) AS views, COALESCE(SUM(entries), 0) AS visits, COALESCE(SUM(ms), 0) AS ms, COALESCE(SUM(bounces), 0) AS bounces FROM page_daily WHERE day >= ?', [day]))!
      const pages = Number(old.views) > 0
        ? Number((await db.get<Row>('SELECT COUNT(*) AS n FROM (SELECT path FROM page_views WHERE started_at >= ? UNION SELECT path FROM page_daily WHERE day >= ?) u', [q.since, day]))?.n ?? 0)
        : Number(r.pages)
      return {
        views: Number(r.views) + Number(old.views), visits: Number(r.visits) + Number(old.visits), readers: Number(r.readers), ms: Number(r.ms ?? 0) + Number(old.ms), pages,
        bounces: Number(b?.n ?? 0) + Number(old.bounces),
      }
    },
    async daily(q) {
      const path = q.path != null ? ' AND path = ?' : ''
      const days = new Map((await db.all<Row>(`SELECT day, COUNT(*) AS views, COUNT(DISTINCT visit_id) AS visits, COUNT(DISTINCT user_id) AS readers FROM page_views
        WHERE started_at >= ?${path} GROUP BY day`, q.path != null ? [q.since, q.path] : [q.since]))
        .map((r) => [String(r.day), { day: String(r.day), views: Number(r.views), visits: Number(r.visits), readers: Number(r.readers) }]))
      // for one page a visit is counted on the page; for the whole site, where it began
      const old = await db.all<Row>(`SELECT day, SUM(views) AS views, SUM(${q.path != null ? 'visits' : 'entries'}) AS visits FROM page_daily WHERE day >= ?${path} GROUP BY day`,
        q.path != null ? [dayOf(q.since), q.path] : [dayOf(q.since)])
      for (const r of old) {
        const d = days.get(String(r.day)) ?? { day: String(r.day), views: 0, visits: 0, readers: 0 }
        days.set(d.day, { ...d, views: d.views + Number(r.views), visits: d.visits + Number(r.visits) })
      }
      return [...days.values()].sort((a, b) => (a.day < b.day ? -1 : 1))
    },
    async pages(q) {
      const f = searchSql(q.search, LIKE)
      return (await db.all<Row>(`SELECT * FROM (${pageStats(f.sql, f.sql)}) q ORDER BY ${ORDER[q.sort] ?? ORDER.views} LIMIT ? OFFSET ?`,
        [q.settled, q.since, ...f.args, dayOf(q.since), ...f.args, q.limit, q.offset])).map(toStat)
    },
    async countPages(q) {
      const f = searchSql(q.search, LIKE)
      return Number((await db.get<Row>(`SELECT COUNT(*) AS n FROM (SELECT v.path FROM page_views v WHERE v.started_at >= ?${f.sql}
        UNION SELECT v.path FROM page_daily v WHERE v.day >= ?${f.sql}) u`, [q.since, ...f.args, dayOf(q.since), ...f.args]))?.n ?? 0)
    },
    async pageStat(path, q) {
      const r = await db.get<Row>(pageStats(' AND v.path = ?', ' AND v.path = ?'), [q.settled, q.since, path, dayOf(q.since), path])
      return r ? toStat(r) : null
    },
    async neighbors(path, q) {
      const sql = q.dir === 'prev'
        ? `SELECT prev_path AS p, COUNT(*) AS n FROM page_views WHERE path = ? AND started_at >= ? GROUP BY prev_path ORDER BY n DESC, p LIMIT ?`
        : `SELECT next_path AS p, COUNT(*) AS n FROM page_views WHERE path = ? AND started_at >= ? AND (next_path IS NOT NULL OR started_at < ?) GROUP BY next_path ORDER BY n DESC, p LIMIT ?`
      const args = q.dir === 'prev' ? [path, q.since, q.limit] : [path, q.since, q.settled, q.limit]
      return (await db.all<Row>(sql, args)).map((r) => ({ path: s(r.p), count: Number(r.n) }))
    },
    async flows(q) {
      return (await db.all<Row>(`SELECT path AS f, next_path AS t, COUNT(*) AS n FROM page_views WHERE started_at >= ? AND next_path IS NOT NULL
        GROUP BY path, next_path ORDER BY n DESC, f, t LIMIT ?`, [q.since, q.limit])).map((r) => ({ from: String(r.f), to: String(r.t), count: Number(r.n) }))
    },
    async breakdown(field, q) {
      const sql = field === 'hour'
        ? `SELECT CAST(((started_at / 1000 + ${TEHRAN_SEC}) % 86400) / 3600 AS INTEGER) AS v, COUNT(*) AS n FROM page_views WHERE started_at >= ? GROUP BY v ORDER BY n DESC, v LIMIT ?`
        : field === 'device'
          ? `SELECT device AS v, COUNT(*) AS n FROM page_views WHERE started_at >= ? AND seq = 0 GROUP BY device ORDER BY n DESC, v LIMIT ?`
          : `SELECT ref_host AS v, COUNT(*) AS n FROM page_views WHERE started_at >= ? AND seq = 0 AND ref_host IS NOT NULL GROUP BY ref_host ORDER BY n DESC, v LIMIT ?`
      return (await db.all<Row>(sql, [q.since, q.limit])).map((r) => ({ value: String(r.v), count: Number(r.n) }))
    },
    async visits(q) {
      const where = ['seq = 0']
      const args: unknown[] = []
      if (q.before != null) { where.push('started_at < ?'); args.push(q.before) }
      if (q.userId != null) { where.push('user_id = ?'); args.push(q.userId) }
      else if (q.signedIn != null) where.push(q.signedIn ? 'user_id IS NOT NULL' : 'user_id IS NULL')
      const heads = await db.all<Row>(`SELECT visit_id FROM page_views WHERE ${where.join(' AND ')} ORDER BY started_at DESC, id DESC LIMIT ?`, [...args, q.limit])
      if (!heads.length) return []
      const ids = heads.map((h) => String(h.visit_id))
      const rows = (await db.all<Row>(`SELECT * FROM page_views WHERE visit_id IN (${marks(ids.length)}) ORDER BY visit_id, seq`, ids)).map(toView)
      return ids.map((id) => summarize(rows.filter((r) => r.visitId === id)))
    },
    async visitsByIds(ids) {
      if (!ids.length) return []
      const rows = (await db.all<Row>(`SELECT * FROM page_views WHERE visit_id IN (${marks(ids.length)}) ORDER BY visit_id, seq`, ids)).map(toView)
      return ids.flatMap((id) => { const mine = rows.filter((r) => r.visitId === id); return mine.length ? [summarize(mine)] : [] })
    },
    async visit(visitId) {
      return (await db.all<Row>('SELECT * FROM page_views WHERE visit_id = ? ORDER BY seq', [visitId])).map(toView)
    },
    async activeReaders(q) {
      return (await db.all<Row>(`SELECT user_id, COUNT(*) AS views, SUM(ms) AS ms, MAX(started_at) AS last_at FROM page_views
        WHERE started_at >= ? AND user_id IS NOT NULL GROUP BY user_id ORDER BY views DESC, last_at DESC LIMIT ?`, [q.since, q.limit]))
        .map((r) => ({ userId: Number(r.user_id), views: Number(r.views), ms: Number(r.ms ?? 0), lastAt: Number(r.last_at) }))
    },
    async prune(q) {
      const gone = Number((await db.get<Row>('SELECT COUNT(*) AS n FROM page_views WHERE (user_id IS NULL AND started_at < ?) OR (user_id IS NOT NULL AND started_at < ?)', [q.guestBefore, q.memberBefore]))?.n ?? 0)
      if (!gone) return 0
      // one transaction: a row is summed and deleted together, or neither
      await db.tx([
        { sql: foldPages(0), args: [q.guestBefore] },
        { sql: 'DELETE FROM page_views WHERE user_id IS NULL AND started_at < ?', args: [q.guestBefore] },
        { sql: foldPages(1), args: [q.memberBefore] },
        { sql: 'DELETE FROM page_views WHERE user_id IS NOT NULL AND started_at < ?', args: [q.memberBefore] },
      ])
      return gone
    },
  }
}

/** one visit, from its pages in order */
export function summarize(rows: PageView[]): VisitSummary {
  const first = rows[0], last = rows[rows.length - 1]
  return {
    visitId: first.visitId, userId: rows.find((r) => r.userId != null)?.userId ?? null, startedAt: first.startedAt, lastAt: last.startedAt,
    pages: rows.length, ms: rows.reduce((a, r) => a + r.ms, 0), entry: first.path, exit: last.path, device: first.device, refHost: first.refHost,
  }
}
