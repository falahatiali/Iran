/* «ایرانِ من»: the reader's own map. A province found at the first tap is coloured, and so is each county inside
 * it (tap a province to see them): مفرغ, سیم, زر by how often. Kept in this browser only. */
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { provinces } from '../../../data/provinces'
import { PROVINCE_SHAPES } from '../../../data/provinces/map'
import { fa } from '../../../lib/format'
import { LEVEL_FA, levelOf, progress, type CountyIds, type Mine } from '../../../lib/mapgame/mine'
import type { Place } from '../../../lib/mapgame/places'
import { IranMap, type Borders } from './IranMap'

const NO_PLACES: Place[] = []
const NO_MARKS = {}
const provinceName = (slug: string) => provinces.find((p) => p.slug === slug)?.name ?? slug

export default function MineMap({ mine, countyIds, borders, loadBorders, slot, onStrengthen }: {
  mine: Mine
  /** empty until the county list has arrived */
  countyIds: CountyIds
  borders: Borders
  loadBorders: (province: string) => void
  slot: HTMLElement | null
  onStrengthen: () => void
}) {
  const [focus, setFocus] = useState<string>()
  const slugs = useMemo(() => provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s]), [])
  useEffect(() => { if (focus) loadBorders(focus) }, [focus, loadBorders])
  const tint = useMemo(() => {
    const out: Record<string, 1 | 2 | 3> = {}
    for (const [id, n] of [...Object.entries(mine.p), ...Object.entries(mine.c)]) { const l = levelOf(n); if (l) out[id] = l }
    return out
  }, [mine])
  const all = progress(mine, slugs, countyIds)
  const loaded = all.countyTotal > 0
  const inFocus = focus ? countyIds[focus] ?? [] : []
  const empty = all.provinces === 0 && all.counties === 0
  return (
    <div className="mg-bar">
      <p className="pl-target" data-testid="mg-mine-count">{fa(all.provinces)} از {fa(all.provinceTotal)} استان{loaded && <> · {fa(all.counties)} از {fa(all.countyTotal)} شهرستان</>}</p>
      <p className="mg-intro">{empty
        ? 'هنوز چیزی رنگ نشده است. هر استان یا شهرستانی را که در بازی بار اول درست بزنی، این‌جا رنگ می‌گیرد.'
        : 'هر استان یا شهرستانی که بار اول درست زده‌ای رنگ گرفته است. روی یک استان بزن تا شهرستان‌هایش را ببینی.'}</p>
      <p className="mg-legend">{([1, 2, 3] as const).map((l) => <span key={l} data-tint={l}>{LEVEL_FA[l]}</span>)}<small>یک بار، سه بار، شش بار</small></p>
      {focus && (
        <p className="mg-card" role="status">
          <b>{provinceName(focus)}</b>
          <span>{mine.p[focus] ? `استان: ${LEVEL_FA[levelOf(mine.p[focus])]}` : 'استان هنوز رنگ نشده'}{inFocus.length > 0 && ` · ${fa(inFocus.filter((c) => mine.c[c]).length)} از ${fa(inFocus.length)} شهرستان`}</span>
          <button type="button" className="pl-btn" onClick={() => setFocus(undefined)}>همهٔ ایران</button>
        </p>
      )}
      <button type="button" className="mg-again" onClick={onStrengthen}>این بخش را قوی کن</button>
      <p className="mg-optnote">نقشهٔ تو فقط در همین مرورگر نگه داشته می‌شود. دور تقویتی تمرینی است و در تالار حساب نمی‌شود.</p>
      {slot && createPortal(
        <IranMap places={NO_PLACES} mode="province" marks={NO_MARKS} focus={focus} borders={borders} areas={false} resetKey={0} tint={tint}
          onProvince={setFocus} onPlace={() => {}} onCrowded={() => {}} onView={() => {}} />, slot)}
    </div>
  )
}
