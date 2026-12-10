/** The posters of «زادگاه من», as jobs for the build-time card renderer (scripts/og.ts): per city one 1200×630
 * link preview and the three share sizes. Every line is read from the city's data. */
import { cities } from '../../data/cities'
import type { City } from '../../data/cities/types'
import { cityPeriod, UNKNOWN_PERIOD } from '../../data/cities/periods'
import { fa } from '../format'
import { getProvince } from '../../data/provinces'
import { digLayers, underfootLine, yearsUnderfoot } from './dig'
import { POSTER_ORDER, posterSvg, type PosterCanvas, type PosterModel } from '../../lib/city/poster'
import type { Measure } from '../../lib/og/card'

function shortLine(title: string, count: number): string {
  const t = title.length > 34 ? `${title.slice(0, 33).trim()}…` : title
  return count > 1 ? `${t} و ${fa(count - 1)} یافتهٔ دیگر` : t
}

export function posterModel(city: City, nowYear: number): PosterModel {
  const layers = digLayers(city)
    .filter((l) => l.finds.length > 0 && (city.posterLines[l.period.id] || city.origin === 'generated'))
    .map((l) => {
      const p = l.period.id === 'unknown' ? UNKNOWN_PERIOD : cityPeriod(l.period.id)
      // generated cities have no written poster lines: the line is the title of a find of that layer, as its source gives it
      const written = city.posterLines[l.period.id]
      const first = l.finds.find((f) => f.verified) ?? l.finds[0]
      const line = written ? written.line : shortLine(first.title, l.finds.length + (city.moreSites?.[l.period.id] ?? 0))
      const icon = (written && l.finds.find((f) => f.id === written.find)) || first
      return { name: p.name, span: p.span, line, soil: p.soil.base, ink: p.soil.ink, icon: icon.type }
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

/** Link preview of the digs of generated cities: one generic 1200×630 card (a server cannot pre-render every city,
 * and resvg is not in the production image). The reader's own poster is drawn in the browser. */
export function genericCityPosterJob(): PosterJob {
  const model: PosterModel = {
    city: 'زادگاه من', province: 'ایران', headline: 'شهرت را لایه‌به‌لایه بکاو',
    layers: [], url: 'iiraan.com/city',
  }
  return { rel: 'city/generated.jpg', canvas: 'og', model, svg: (m: Measure) => posterSvg(model, 'og', m) }
}
