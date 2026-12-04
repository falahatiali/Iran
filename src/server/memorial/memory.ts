import type { MemorialRepo, Suggestion } from './types'

/** In-memory repo for tests and for running without a database file. */
export function memoryRepo(): MemorialRepo {
  const counts = new Map<string, number>()
  const marks = new Map<string, number>()
  const rows: Suggestion[] = []
  const events: { bucket: string; at: number }[] = []
  return {
    candles: {
      async counts(ids) { return Object.fromEntries(ids.map((id) => [id, counts.get(id) ?? 0])) },
      async total() { let n = 0; for (const v of counts.values()) n += v; return n },
      async light(id, mark, at) {
        if (marks.has(mark)) return false
        marks.set(mark, at)
        counts.set(id, (counts.get(id) ?? 0) + 1)
        return true
      },
    },
    suggestions: {
      async create(s) { const id = rows.length + 1; rows.push({ ...s, id, status: 'pending', reviewedAt: null }); return id },
      async list(status) { return rows.filter((r) => !status || r.status === status).map((r) => ({ ...r })) },
      async setStatus(id, status, at) { const r = rows.find((x) => x.id === id); if (!r) return false; r.status = status; r.reviewedAt = at; return true },
    },
    rate: {
      async count(bucket, since) { return events.filter((e) => e.bucket === bucket && e.at > since).length },
      async hit(bucket, at) { events.push({ bucket, at }) },
    },
    async prune(before) {
      for (const [k, at] of marks) if (at < before) marks.delete(k)
      for (let i = events.length - 1; i >= 0; i--) if (events[i].at < before) events.splice(i, 1)
    },
  }
}
