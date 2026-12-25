/* «مخاطبان» in SQLite: visit_facts (one row per visit) and feature_events. */
import type { AudienceRepository, FactsField, FactsFilter, FeatureEvent, StepCount, VisitFacts } from '../audienceTypes'
import { dayOf, mergeSteps } from '../logDays'
import type { Store } from './client'

type Row = Record<string, unknown>
const s = (v: unknown) => (v == null ? null : String(v))
const marks = (k: number) => Array.from({ length: k }, () => '?').join(',')

const toFacts = (r: Row): VisitFacts => ({
  visitId: String(r.visit_id), userId: r.user_id == null ? null : Number(r.user_id), startedAt: Number(r.started_at), day: String(r.day),
  ip: s(r.ip), country: s(r.country), region: s(r.region), city: s(r.city), ipZone: s(r.ip_zone), device: String(r.device ?? ''),
  os: String(r.os ?? ''), osVersion: String(r.os_version ?? ''), browser: String(r.browser ?? ''), browserVersion: String(r.browser_version ?? ''),
  zone: s(r.zone), lang: s(r.lang), screen: s(r.screen), net: String(r.net ?? 'unknown'), source: s(r.source), medium: s(r.medium), campaign: s(r.campaign),
})
const toEvent = (r: Row): FeatureEvent => ({
  id: Number(r.id), visitId: s(r.visit_id), userId: r.user_id == null ? null : Number(r.user_id), feature: String(r.feature), step: String(r.step),
  detail: s(r.detail), path: s(r.path), at: Number(r.at),
})
/** the column of each field: fixed names, never the caller's text */
const COL: Record<FactsField | 'ip', string> = { net: 'net', country: 'country', city: 'city', device: 'device', os: 'os', browser: 'browser', lang: 'lang', source: 'source', campaign: 'campaign', ip: 'ip' }

function whereOf(f: FactsFilter) {
  const sql: string[] = []
  const args: unknown[] = []
  for (const k of Object.keys(COL) as (keyof typeof COL)[]) {
    const v = f[k]
    if (v != null && v !== '') { sql.push(`${COL[k]} = ?`); args.push(v) }
  }
  if (f.userId != null) { sql.push('user_id = ?'); args.push(f.userId) }
  else if (f.signedIn != null) sql.push(f.signedIn ? 'user_id IS NOT NULL' : 'user_id IS NULL')
  return { sql: sql.map((x) => ` AND ${x}`).join(''), args }
}

export function audienceRepo(db: Store): AudienceRepository {
  return {
    async saveVisit(f) {
      const stmts: { sql: string; args?: unknown[] }[] = [{
        sql: `INSERT INTO visit_facts (visit_id, user_id, started_at, day, ip, country, region, city, ip_zone, device, os, os_version, browser, browser_version, zone, lang, screen, net, source, medium, campaign)
          VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) ON CONFLICT DO NOTHING`,
        args: [f.visitId, f.userId, f.startedAt, f.day, f.ip, f.country, f.region, f.city, f.ipZone, f.device, f.os, f.osVersion, f.browser, f.browserVersion, f.zone, f.lang, f.screen, f.net, f.source, f.medium, f.campaign],
      }]
      if (f.userId != null) stmts.push({ sql: 'UPDATE visit_facts SET user_id = ? WHERE visit_id = ? AND user_id IS NULL', args: [f.userId, f.visitId] })
      await db.tx(stmts)
    },
    async facts(visitIds) {
      const out = new Map<string, VisitFacts>()
      const list = [...new Set(visitIds)]
      for (let i = 0; i < list.length; i += 400) {
        const part = list.slice(i, i + 400)
        for (const r of await db.all<Row>(`SELECT * FROM visit_facts WHERE visit_id IN (${marks(part.length)})`, part)) { const f = toFacts(r); out.set(f.visitId, f) }
      }
      return out
    },
    async breakdown(field, q) {
      const col = COL[field]
      const w = whereOf(q.filter)
      return (await db.all<Row>(`SELECT ${col} AS v, COUNT(*) AS visits, COUNT(DISTINCT user_id) AS people FROM visit_facts
        WHERE started_at >= ?${w.sql} AND ${col} IS NOT NULL AND ${col} <> '' GROUP BY ${col} ORDER BY visits DESC, v LIMIT ?`, [q.since, ...w.args, q.limit]))
        .map((r) => ({ value: String(r.v), visits: Number(r.visits), people: Number(r.people) }))
    },
    async totals(q) {
      const w = whereOf(q.filter)
      const r = (await db.get<Row>(`SELECT COUNT(*) AS visits, COUNT(DISTINCT user_id) AS people, COUNT(DISTINCT ip) AS ips,
        COUNT(DISTINCT CASE WHEN city <> '' THEN country || '/' || city END) AS cities, COUNT(DISTINCT CASE WHEN country <> '' THEN country END) AS countries
        FROM visit_facts WHERE started_at >= ?${w.sql}`, [q.since, ...w.args]))!
      return { visits: Number(r.visits), people: Number(r.people), ips: Number(r.ips), cities: Number(r.cities), countries: Number(r.countries) }
    },
    async visitIds(q) {
      const w = whereOf(q.filter)
      const more: string[] = []
      const args: unknown[] = []
      if (q.since != null) { more.push(' AND started_at >= ?'); args.push(q.since) }
      if (q.before != null) { more.push(' AND started_at < ?'); args.push(q.before) }
      return (await db.all<Row>(`SELECT visit_id, started_at FROM visit_facts WHERE 1 = 1${more.join('')}${w.sql} ORDER BY started_at DESC, visit_id LIMIT ?`, [...args, ...w.args, q.limit]))
        .map((r) => ({ visitId: String(r.visit_id), startedAt: Number(r.started_at) }))
    },

    async addEvent(e) {
      await db.run('INSERT INTO feature_events (visit_id, user_id, feature, step, detail, path, at, day) VALUES (?,?,?,?,?,?,?,?)', [e.visitId, e.userId, e.feature, e.step, e.detail, e.path, e.at, e.day])
    },
    async stepCounts(q) {
      const toCount = (r: Row): StepCount => ({ feature: String(r.feature), step: String(r.step), events: Number(r.events), visits: Number(r.visits), people: Number(r.people), firstAt: Number(r.first_at), lastAt: Number(r.last_at) })
      const raw = (await db.all<Row>(`SELECT feature, step, COUNT(*) AS events, COUNT(DISTINCT visit_id) AS visits, COUNT(DISTINCT user_id) AS people, MIN(at) AS first_at, MAX(at) AS last_at
        FROM feature_events WHERE at >= ? GROUP BY feature, step`, [q.since])).map(toCount)
      // the steps that have left the raw window, as their daily sums
      const old = (await db.all<Row>(`SELECT feature, step, SUM(events) AS events, SUM(visits) AS visits, 0 AS people, MIN(first_at) AS first_at, MAX(last_at) AS last_at
        FROM feature_daily WHERE day >= ? GROUP BY feature, step`, [dayOf(q.since)])).map(toCount)
      return mergeSteps(raw, old)
    },
    async events(q) {
      const where: string[] = []
      const args: unknown[] = []
      if (q.feature != null) { where.push('feature = ?'); args.push(q.feature) }
      if (q.visitId != null) { where.push('visit_id = ?'); args.push(q.visitId) }
      if (q.userId != null) { where.push('user_id = ?'); args.push(q.userId) }
      if (q.before != null) { where.push('id < ?'); args.push(q.before) }
      return (await db.all<Row>(`SELECT * FROM feature_events${where.length ? ` WHERE ${where.join(' AND ')}` : ''} ORDER BY id DESC LIMIT ?`, [...args, q.limit])).map(toEvent)
    },

    async weight() {
      const n = async (sql: string) => Number(Object.values((await db.get<Row>(sql)) ?? { n: 0 })[0] ?? 0)
      const bytes = await db.sizeBytes()
      return { bytes, pageViews: await n('SELECT COUNT(*) AS n FROM page_views'), visits: await n('SELECT COUNT(*) AS n FROM visit_facts'), events: await n('SELECT COUNT(*) AS n FROM feature_events') }
    },
    async clearReader(userId) {
      await db.tx([{ sql: 'DELETE FROM visit_facts WHERE user_id = ?', args: [userId] }, { sql: 'DELETE FROM feature_events WHERE user_id = ?', args: [userId] }])
    },
    async prune(q) {
      const fold = (member: 0 | 1) => `INSERT INTO feature_daily (day, feature, step, member, events, visits, first_at, last_at)
        SELECT day, feature, step, ${member}, COUNT(*), COUNT(DISTINCT visit_id), MIN(at), MAX(at)
        FROM feature_events WHERE user_id IS ${member ? 'NOT NULL' : 'NULL'} AND at < ? GROUP BY day, feature, step
        ON CONFLICT (day, feature, step, member) DO UPDATE SET events = feature_daily.events + excluded.events, visits = feature_daily.visits + excluded.visits,
          first_at = CASE WHEN excluded.first_at < feature_daily.first_at THEN excluded.first_at ELSE feature_daily.first_at END,
          last_at = CASE WHEN excluded.last_at > feature_daily.last_at THEN excluded.last_at ELSE feature_daily.last_at END`
      await db.tx([
        { sql: fold(0), args: [q.guestBefore] },
        { sql: 'DELETE FROM feature_events WHERE user_id IS NULL AND at < ?', args: [q.guestBefore] },
        { sql: fold(1), args: [q.memberBefore] },
        { sql: 'DELETE FROM feature_events WHERE user_id IS NOT NULL AND at < ?', args: [q.memberBefore] },
      ])
      return (await db.run('DELETE FROM visit_facts WHERE user_id IS NULL AND started_at < ?', [q.guestBefore]))
        + (await db.run('DELETE FROM visit_facts WHERE user_id IS NOT NULL AND started_at < ?', [q.memberBefore]))
    },
  }
}
