/* «عروسی در هفت اقلیم»: reading the data by region and stage, comparing two regions, and checking the data itself. Pure. */
import { LABELS, REGIONS, SOURCES, STAGES, source, type Custom, type Region, type Source, type StageId } from '../../data/weddings/weddings'
import { faNum } from '../safarnameh/model'

export const regionPath = (slug: string) => `/weddings/${slug}`
export const allWeddingPaths = (): string[] => REGIONS.map((r) => regionPath(r.slug))

export interface StageGroup { stage: (typeof STAGES)[number]; customs: Custom[] }
/** a region's customs grouped by stage, in the order of a wedding, empty stages left out */
export function byStage(r: Region): StageGroup[] {
  return STAGES.map((stage) => ({ stage, customs: r.customs.filter((c) => c.stage === stage.id) })).filter((g) => g.customs.length)
}
export const stagesOf = (r: Region): StageId[] => byStage(r).map((g) => g.stage.id)

export interface CompareRow { stage: (typeof STAGES)[number]; a: Custom[]; b: Custom[] }
/** the stages where at least one of the two regions has a custom, in wedding order */
export function compare(a: Region, b: Region): CompareRow[] {
  return STAGES.map((stage) => ({ stage, a: a.customs.filter((c) => c.stage === stage.id), b: b.customs.filter((c) => c.stage === stage.id) })).filter((r) => r.a.length || r.b.length)
}
/** the stages that both regions describe: where a real comparison is possible */
export const sharedStages = (a: Region, b: Region): number => compare(a, b).filter((r) => r.a.length && r.b.length).length

export const labelName = (s: Source) => LABELS[s.kind].name
export function descriptionFor(r: Region): string {
  const n = r.customs.length
  return `آیین‌های عروسی ${r.name}: ${faNum(n)} رسم از ${faNum(byStage(r).length)} مرحله، هر رسم با برچسب منبع و نشانی بخش مقالهٔ ایرانیکا؛ بر پایهٔ منبع مکتوب، نه شنیده‌های بی‌نشانی.`
}

/** why a source may not be shown, or null: web and social sources need a link and the day they were read; none may be used without a link */
export function sourceProblem(s: Source): string | null {
  if (!/^https:\/\//.test(s.url)) return `${s.id}: no link`
  if ((s.kind === 'web' || s.kind === 'social') && !/^\d{4}-\d{2}-\d{2}$/.test(s.seen ?? '')) return `${s.id}: ${s.kind} source without the day it was seen`
  return null
}
/** everything wrong with the data, for the unit test */
export function dataProblems(): string[] {
  const out: string[] = []
  for (const s of SOURCES) { const p = sourceProblem(s); if (p) out.push(p) }
  const slugs = new Set<string>()
  for (const r of REGIONS) {
    if (slugs.has(r.slug)) out.push(`${r.slug}: twice`); slugs.add(r.slug)
    if (!r.customs.length) out.push(`${r.slug}: no customs`)
    for (const c of r.customs) {
      try { source(c.src) } catch { out.push(`${r.slug}: unknown source ${c.src}`) }
      if (!c.where.trim()) out.push(`${r.slug}: custom without a locator`)
      if (c.text.length < 25) out.push(`${r.slug}: too short: ${c.text}`)
      if (/[«»"]/.test(c.text) && /["]/.test(c.text)) out.push(`${r.slug}: straight quote`)
    }
  }
  return out
}
