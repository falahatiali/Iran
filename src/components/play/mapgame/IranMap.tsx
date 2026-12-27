/* The map itself: province outlines, city dots, zoom and pan by buttons, pinch, drag and ctrl+wheel. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../../data/provinces/map'
import { provinces } from '../../../data/provinces'
import type { MapCity } from '../../../data/mapgame/cities'
import { fa } from '../../../lib/format'
import { pickSpot, placeLabels } from '../../../lib/mapgame/labels'
import { MAX_ZOOM, clampView, viewBox, wholeMap, zoomAt, type View } from '../../../lib/mapgame/view'

export type Mark = 'right' | 'wrong'

interface Props {
  /** empty until loaded, or while provinces are asked (a capital's dot would give its province away) */
  cities: readonly MapCity[]
  /** 'province': a province is tapped; 'city': a dot is tapped; 'explore': dots carry names */
  mode: 'province' | 'city' | 'explore'
  marks: Record<string, Mark>
  chosen?: string
  /** a new value returns the map to the whole country */
  resetKey: number
  onProvince: (slug: string) => void
  onCity: (slug: string) => void
  onCrowded: () => void
}

const { width: W } = PROVINCE_MAP
const SHAPES = provinces.filter((p) => PROVINCE_SHAPES[p.slug])

export function IranMap({ cities, mode, marks, chosen, resetKey, onProvince, onCity, onCrowded }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [view, setView] = useState<View>(() => wholeMap(PROVINCE_MAP))
  const [px, setPx] = useState(600)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const moved = useRef(0)
  const touch = useRef(false)
  const box = viewBox(view, PROVINCE_MAP)
  /** map units in one screen pixel */
  const unit = box.w / px

  useEffect(() => { setView(wholeMap(PROVINCE_MAP)) }, [resetKey])
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const ro = new ResizeObserver(() => setPx(el.clientWidth || 600))
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const toMap = useCallback((clientX: number, clientY: number, v: View) => {
    const r = svg.current!.getBoundingClientRect(), b = viewBox(v, PROVINCE_MAP)
    return { x: b.x + ((clientX - r.left) / r.width) * b.w, y: b.y + ((clientY - r.top) / r.height) * b.h }
  }, [])

  // a pinch on a trackpad arrives as ctrl+wheel; a plain wheel keeps scrolling the page
  useEffect(() => {
    const el = svg.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return
      e.preventDefault()
      setView((v) => { const p = toMap(e.clientX, e.clientY, v); return zoomAt(v, Math.exp(-e.deltaY / 200), p.x, p.y, PROVINCE_MAP) })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [toMap])

  const down = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return
    if (pointers.current.size === 0) moved.current = 0
    touch.current = e.pointerType !== 'mouse'
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
  }
  const move = (e: React.PointerEvent) => {
    const all = pointers.current, was = all.get(e.pointerId)
    if (!was) return
    const now = { x: e.clientX, y: e.clientY }
    const other = [...all.entries()].find(([id]) => id !== e.pointerId)?.[1]
    moved.current += Math.abs(now.x - was.x) + Math.abs(now.y - was.y)
    all.set(e.pointerId, now)
    if (moved.current < 8 && !other) return
    // captured only once it is a drag, so that a plain tap still reaches the shape under it
    svg.current!.setPointerCapture(e.pointerId)
    setView((v) => {
      if (other) {
        moved.current += 8
        const before = Math.hypot(was.x - other.x, was.y - other.y), after = Math.hypot(now.x - other.x, now.y - other.y)
        const mid = toMap((now.x + other.x) / 2, (now.y + other.y) / 2, v)
        return before > 0 ? zoomAt(v, after / before, mid.x, mid.y, PROVINCE_MAP) : v
      }
      const per = viewBox(v, PROVINCE_MAP).w / svg.current!.clientWidth
      return clampView({ k: v.k, cx: v.cx - (now.x - was.x) * per, cy: v.cy - (now.y - was.y) * per }, PROVINCE_MAP)
    })
  }
  const up = (e: React.PointerEvent) => { pointers.current.delete(e.pointerId) }

  const spots = useMemo(() => cities.map((c) => ({ x: c[3], y: c[4] })), [cities])
  const names = useMemo(() => cities.map((c) => c[1]), [cities])
  // names are placed again when the zoom or the width changes, never on a drag
  const named = useMemo(() => new Set(mode === 'explore' ? placeLabels(spots, names, view.k, W / view.k / px) : []), [mode, spots, names, view.k, px])

  const click = (e: React.MouseEvent) => {
    if (moved.current >= 8) return
    if (mode === 'province') {
      const s = (e.target as SVGElement).getAttribute('data-province')
      if (s) onProvince(s)
      return
    }
    const p = toMap(e.clientX, e.clientY, view)
    const hit = pickSpot(spots, p.x, p.y, (touch.current ? 24 : 14) * unit, (touch.current ? 9 : 4) * unit)
    if (!hit) return
    if (hit.crowded && view.k < MAX_ZOOM) { setView(zoomAt(view, 2.2, p.x, p.y, PROVINCE_MAP)); onCrowded(); return }
    onCity(cities[hit.index][0])
  }
  const key = (e: React.KeyboardEvent, run: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run() }
  }
  const zoom = (f: number) => setView((v) => zoomAt(v, f, v.cx, v.cy, PROVINCE_MAP))

  return (
    <div className="mg-frame">
      <svg ref={svg} className="mg-map" data-mode={mode} data-zoomed={view.k > 1} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="group" aria-label="نقشهٔ ایران"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}>
        {SHAPES.map((p) => (
          <path key={p.slug} className="mg-land" d={PROVINCE_SHAPES[p.slug].d} data-province={p.slug} data-state={mode === 'province' ? marks[p.slug] : undefined}
            {...(mode === 'province' ? { role: 'button', tabIndex: 0, 'aria-label': p.name, onKeyDown: (e: React.KeyboardEvent) => key(e, () => onProvince(p.slug)) } : {})} />
        ))}
        {mode !== 'province' && cities.map(([slug, name, , x, y], i) => (
          <circle key={slug} className="mg-dot" data-city={slug} data-state={marks[slug]} data-chosen={chosen === slug || undefined} cx={x} cy={y} r={(marks[slug] || chosen === slug ? 7 : i < 14 ? 4.5 : 3.5) * unit}
            role="button" tabIndex={0} aria-label={name} onKeyDown={(e) => key(e, () => onCity(slug))} />
        ))}
        {/* names are a layer of their own, above every dot */}
        {mode !== 'province' && cities.map(([slug, name, , x, y], i) => (named.has(i) || marks[slug] || chosen === slug) && (
          <text key={slug} className="mg-name" data-state={marks[slug]} x={x} y={y - 9 * unit} fontSize={(marks[slug] || chosen === slug ? 14 : 12) * unit} strokeWidth={3 * unit}>{name}</text>
        ))}
        {mode === 'province' && SHAPES.filter((p) => marks[p.slug]).map((p) => (
          <text key={p.slug} className="mg-name" data-state={marks[p.slug]} x={PROVINCE_SHAPES[p.slug].at[0]} y={PROVINCE_SHAPES[p.slug].at[1]} fontSize={14 * unit} strokeWidth={3 * unit}>{p.name}</text>
        ))}
      </svg>
      <div className="mg-zoom" role="group" aria-label="بزرگ‌نمایی">
        <button type="button" aria-label="بزرگ‌تر" disabled={view.k >= MAX_ZOOM} onClick={() => zoom(1.8)}>+</button>
        <button type="button" aria-label="کوچک‌تر" disabled={view.k <= 1} onClick={() => zoom(1 / 1.8)}>−</button>
        <button type="button" aria-label="همهٔ ایران" disabled={view.k <= 1} onClick={() => setView(wholeMap(PROVINCE_MAP))}>⟲</button>
      </div>
      <span className="mg-scale" data-testid="mg-zoom-level" aria-hidden="true">{view.k > 1 ? `×${fa(Math.round(view.k * 10) / 10)}` : ''}</span>
    </div>
  )
}
