import { dynasties } from '../dynasties'

export interface RecordRow { label: string; value: string; note?: string; href?: string }

const rulers = dynasties.flatMap((d) => d.rulers.map((r) => ({ ...r, dynasty: d.name })))

export function longestReigns(n = 8): RecordRow[] {
  return rulers
    .filter((r) => r.end !== null && r.end > r.start)
    .map((r) => ({ r, years: (r.end as number) - r.start }))
    .sort((a, b) => b.years - a.years || a.r.start - b.r.start)
    .slice(0, n)
    .map(({ r, years }) => ({ label: r.name, value: `${years}`, note: r.dynasty, href: `/king/${r.id}` }))
}

export function longestDynasties(n = 8): RecordRow[] {
  return dynasties
    .filter((d) => d.end !== null)
    .map((d) => ({ d, years: (d.end as number) - d.start }))
    .sort((a, b) => b.years - a.years)
    .slice(0, n)
    .map(({ d, years }) => ({ label: d.name, value: `${years}`, href: `/dynasty/${d.slug}` }))
}

export function mostRulers(n = 6): RecordRow[] {
  return [...dynasties].sort((a, b) => b.rulers.length - a.rulers.length).slice(0, n).map((d) => ({ label: d.name, value: `${d.rulers.length}`, href: `/dynasty/${d.slug}` }))
}

/** events per Gregorian century (negative = BCE) */
export function busiestCenturies(n = 6): RecordRow[] {
  const counts = new Map<number, number>()
  for (const d of dynasties) for (const e of d.events) {
    const c = e.year < 0 ? -Math.ceil(-e.year / 100) : Math.floor(e.year / 100) + 1
    counts.set(c, (counts.get(c) ?? 0) + 1)
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0]).slice(0, n).map(([c, k]) => ({ label: c < 0 ? `سدهٔ ${-c}‌ام پ.م.` : `سدهٔ ${c}ام م.`, value: `${k}` }))
}

export const RECORD_COUNTS = { rulers: rulers.length, dynasties: dynasties.length, events: dynasties.reduce((a, d) => a + d.events.length, 0) }
