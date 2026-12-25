/* «مخاطبان» in memory: the same contract as the SQLite adapter, without persistence. */
import type { AudienceRepository, FactsFilter, FeatureEvent, StepCount, VisitFacts } from '../audienceTypes'
import { dayOf, mergeSteps } from '../logDays'

const KEYS = ['net', 'country', 'city', 'device', 'os', 'browser', 'lang', 'source', 'campaign', 'ip'] as const

export function memoryAudience() {
  const visits = new Map<string, VisitFacts>()
  const events: FeatureEvent[] = []
  let seq = 0
  /** the daily sums of steps that have left the raw log (the SQL adapter's `feature_daily`) */
  const old: (StepCount & { day: string })[] = []
  const count = (list: FeatureEvent[]): StepCount => ({
    feature: list[0].feature, step: list[0].step, events: list.length, visits: new Set(list.flatMap((e) => (e.visitId != null ? [e.visitId] : []))).size, people: people(list),
    firstAt: Math.min(...list.map((e) => e.at)), lastAt: Math.max(...list.map((e) => e.at)),
  })
  const match = (f: VisitFacts, q: FactsFilter) => {
    for (const k of KEYS) { const v = q[k]; if (v != null && v !== '' && f[k] !== v) return false }
    if (q.userId != null) return f.userId === q.userId
    return q.signedIn == null || (f.userId != null) === q.signedIn
  }
  const people = (list: { userId: number | null }[]) => new Set(list.flatMap((x) => (x.userId != null ? [x.userId] : []))).size

  const repo: AudienceRepository = {
    async saveVisit(f) {
      const had = visits.get(f.visitId)
      if (!had) visits.set(f.visitId, { ...f })
      else if (had.userId == null && f.userId != null) had.userId = f.userId
    },
    async facts(ids) { return new Map(ids.flatMap((id) => { const f = visits.get(id); return f ? [[id, { ...f }] as [string, VisitFacts]] : [] })) },
    async breakdown(field, q) {
      const m = new Map<string, VisitFacts[]>()
      for (const f of visits.values()) {
        const v = f[field]
        if (f.startedAt >= q.since && match(f, q.filter) && v != null && v !== '') m.set(v, [...(m.get(v) ?? []), f])
      }
      return [...m].map(([value, list]) => ({ value, visits: list.length, people: people(list) }))
        .sort((a, b) => b.visits - a.visits || (a.value < b.value ? -1 : 1)).slice(0, q.limit)
    },
    async totals(q) {
      const list = [...visits.values()].filter((f) => f.startedAt >= q.since && match(f, q.filter))
      return {
        visits: list.length, people: people(list), ips: new Set(list.flatMap((f) => (f.ip != null ? [f.ip] : []))).size,
        cities: new Set(list.flatMap((f) => (f.city ? [`${f.country}/${f.city}`] : []))).size, countries: new Set(list.flatMap((f) => (f.country ? [f.country] : []))).size,
      }
    },
    async visitIds(q) {
      return [...visits.values()].filter((f) => (q.since == null || f.startedAt >= q.since) && (q.before == null || f.startedAt < q.before) && match(f, q.filter))
        .sort((a, b) => b.startedAt - a.startedAt || (a.visitId < b.visitId ? -1 : 1)).slice(0, q.limit).map((f) => ({ visitId: f.visitId, startedAt: f.startedAt }))
    },

    async addEvent(e) { events.push({ id: ++seq, visitId: e.visitId, userId: e.userId, feature: e.feature, step: e.step, detail: e.detail, path: e.path, at: e.at }) },
    async stepCounts(q) {
      const m = new Map<string, FeatureEvent[]>()
      for (const e of events) if (e.at >= q.since) { const k = `${e.feature}\n${e.step}`; m.set(k, [...(m.get(k) ?? []), e]) }
      return mergeSteps([...m.values()].map(count), old.filter((x) => x.day >= dayOf(q.since)).map((x): StepCount => ({ feature: x.feature, step: x.step, events: x.events, visits: x.visits, people: 0, firstAt: x.firstAt, lastAt: x.lastAt })))
    },
    async events(q) {
      return events.filter((e) => (q.feature == null || e.feature === q.feature) && (q.visitId == null || e.visitId === q.visitId) && (q.userId == null || e.userId === q.userId) && (q.before == null || e.id < q.before))
        .sort((a, b) => b.id - a.id).slice(0, q.limit).map((e) => ({ ...e }))
    },

    async weight() { return { bytes: 0, pageViews: 0, visits: visits.size, events: events.length } },
    async clearReader(userId) { dropUser(userId) },
    async prune(q) {
      let n = 0
      for (const [id, f] of visits) if (f.startedAt < (f.userId == null ? q.guestBefore : q.memberBefore)) { visits.delete(id); n++ }
      const going = events.filter((e) => e.at < (e.userId == null ? q.guestBefore : q.memberBefore))
      const groups = new Map<string, FeatureEvent[]>()
      for (const e of going) { const k = `${dayOf(e.at)}\n${e.feature}\n${e.step}\n${e.userId == null ? 0 : 1}`; groups.set(k, [...(groups.get(k) ?? []), e]) }
      for (const list of groups.values()) old.push({ ...count(list), day: dayOf(list[0].at) })
      for (let i = events.length - 1; i >= 0; i--) if (going.includes(events[i])) events.splice(i, 1)
      return n
    },
  }
  /** the account is gone: so are its visits' facts and its steps (as the database's cascade does) */
  function dropUser(id: number) {
    for (const [k, f] of visits) if (f.userId === id) visits.delete(k)
    for (let i = events.length - 1; i >= 0; i--) if (events[i].userId === id) events.splice(i, 1)
  }
  return { repo, dropUser }
}
