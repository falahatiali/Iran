/** The posters of «زادگاه من», as jobs for the build-time card renderer (scripts/og.ts): per city one 1200×630
 * link preview and the three share sizes. Every line is read from the city's data. */
import { cities, type City } from '../../data/cities'
import { cityPeriod } from '../../data/cities/periods'
import { getProvince } from '../../data/provinces'
import { digLayers, underfootLine, yearsUnderfoot } from '../../lib/city/dig'
import { POSTER_ORDER, posterSvg, type PosterCanvas, type PosterModel } from '../../lib/city/poster'
import type { Measure } from '../../lib/og/card'

export function posterModel(city: City, nowYear: number): PosterModel {
  const layers = digLayers(city)
    .filter((l) => l.finds.length > 0 && city.posterLines[l.period.id])
    .map((l) => {
      const p = cityPeriod(l.period.id)
      const { line, find } = city.posterLines[l.period.id]!
      const icon = (l.finds.find((f) => f.id === find) ?? l.finds[0]).type
      return { name: p.name, span: p.span, line, soil: p.soil.base, ink: p.soil.ink, icon }
    })
  return {
    city: city.name,
    province: `استان ${getProvince(city.province)?.name ?? ''}`.trim(),
    headline: underfootLine(yearsUnderfoot(city, nowYear)),
    layers,
    question: city.openQuestions[0]?.title,
    url: `iiraan.com/city/${city.slug}`,
  }
}

export interface PosterJob { rel: string; canvas: PosterCanvas; model: PosterModel; svg: (measure: Measure) => string }

/** og/city/<slug>.jpg (link preview) and og/city/<slug>-<size>.jpg (share posters) */
export function cityPosterJobs(nowYear: number): PosterJob[] {
  return cities.flatMap((c) => {
    const model = posterModel(c, nowYear)
    const canvases: { canvas: PosterCanvas; rel: string }[] = [{ canvas: 'og', rel: `city/${c.slug}.jpg` }, ...POSTER_ORDER.map((s) => ({ canvas: s, rel: `city/${c.slug}-${s}.jpg` }))]
    return canvases.map(({ canvas, rel }) => ({ rel, canvas, model, svg: (m: Measure) => posterSvg(model, canvas, m) }))
  })
}
