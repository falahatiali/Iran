/* The map itself: province outlines, city dots, zoom and pan by buttons, pinch, drag and ctrl+wheel. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../../data/provinces/map'
import { provinces } from '../../../data/provinces'
import type { Place } from '../../../lib/mapgame/places'
import { fa } from '../../../lib/format'
import { pickSpot, placeLabels } from '../../../lib/mapgame/labels'
import { distanceOutside } from '../../../lib/mapgame/geo'
import { MAX_ZOOM, clampView, fitBox, viewBox, wholeMap, zoomAt, type View } from '../../../lib/mapgame/view'

export type Mark = 'right' | 'wrong'
export type Borders = Readonly<Record<string, Readonly<Record<string, string>>>>
export interface Pt { x: number; y: number }
/** the ring drawn where an answer landed; a new `key` draws it again */
export interface Fx extends Pt { key: number; kind: Mark }
/** what the rules of «ایرانِ بی‌پایان» lay over the map */
export interface Veil {
  /** 1: only the outline of the country is left; 2: the outline goes too and `refs` are the only landmarks */
  invisible: 0 | 1 | 2
  refs: readonly Place[]
  /** the sand cloud: a new number sets it somewhere else; null for none */
  sand: number | null
  /** the share of the map under water, from the south */
  flood: number
  /** burnt provinces: they take no tap */
  scorched: readonly string[]
}

interface Props {
  /** the dots that may be drawn, most important first; none while provinces are asked */
  places: readonly Place[]
  /** 'province': a province is tapped; 'quiz': a dot is tapped; 'explore': dots appear and are named with zoom */
  mode: 'province' | 'quiz' | 'explore'
  marks: Record<string, Mark>
  chosen?: string
  /** the province a county or town question is about: the map opens on it */
  focus?: string
  /** county borders by province and county name, as far as they are loaded */
  borders: Borders
  /** a county question: the county's own area answers it, not only its dot */
  areas: boolean
  /** a new value returns the map to its opening view */
  resetKey: number
  /** places missed earlier in the round: they stay faintly marked */
  ghosts?: ReadonlySet<string>
  fx?: Fx
  veil?: Veil
  /** «ایرانِ من»: provinces (by slug) and counties (by id) coloured by level */
  tint?: Readonly<Record<string, 1 | 2 | 3>>
  /** a new number shakes the map once */
  shake?: number
  /** with the point tapped, in map units (none for an answer by keyboard) */
  onProvince: (slug: string, at?: Pt) => void
  onPlace: (id: string, at?: Pt) => void
  /** while provinces are asked: a tap that fell on no province */
  onMiss?: (at: Pt) => void
  onCrowded: () => void
  /** the zoom, and the provinces now in the window (comma separated) */
  onView: (k: number, provinces: string) => void
  /** drawn over the map, inside its frame */
  children?: React.ReactNode
}

const { width: W, height: H } = PROVINCE_MAP
const SHAPES = provinces.filter((p) => PROVINCE_SHAPES[p.slug])

export function IranMap({ places, mode, marks, chosen, focus, borders, areas, resetKey, ghosts, fx, veil, shake, tint, onProvince, onPlace, onMiss, onCrowded, onView, children }: Props) {
  const svg = useRef<SVGSVGElement>(null)
  const [view, setView] = useState<View>(() => wholeMap(PROVINCE_MAP))
  const [px, setPx] = useState(600)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const moved = useRef(0)
  const touch = useRef(false)
  const box = viewBox(view, PROVINCE_MAP)
  /** map units in one screen pixel */
  const unit = box.w / px

  const home = useCallback(() => (focus ? fitBox(PROVINCE_SHAPES[focus].box, PROVINCE_MAP) : wholeMap(PROVINCE_MAP)), [focus])
  useEffect(() => { setView(home()) }, [resetKey, home])
  const inView = SHAPES.filter((p) => {
    const [x, y, w, h] = PROVINCE_SHAPES[p.slug].box
    return x < box.x + box.w && x + w > box.x && y < box.y + box.h && y + h > box.y
  }).map((p) => p.slug).join()
  useEffect(() => { onView(view.k, inView) }, [view.k, inView, onView])
  // one question's province, or on the free map (zoomed in) every province in the window
  const bordered = (focus ? [focus] : mode === 'explore' && view.k >= 3 ? inView.split(',') : []).filter((p) => borders[p])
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

  // on the free map only what this zoom shows, and only inside the window (with a margin for names)
  const shown = mode === 'explore'
    ? places.filter((p) => p.from <= view.k && p.x > box.x - 30 && p.x < box.x + box.w + 30 && p.y > box.y - 30 && p.y < box.y + box.h + 30)
    : places
  const shownIds = shown.map((p) => p.id).join()
  // names are placed again when the zoom, the width or the dots change
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const named = useMemo(() => new Set(mode === 'explore' ? placeLabels(shown, shown.map((p) => p.name), view.k, W / view.k / px).map((i) => shown[i].id) : []), [mode, shownIds, view.k, px])

  const click = (e: React.MouseEvent) => {
    if (moved.current >= 8) return
    const p = toMap(e.clientX, e.clientY, view)
    if (mode === 'province') {
      const s = (e.target as SVGElement).getAttribute('data-province')
      if (!s) onMiss?.(p)
      else if (!veil?.scorched.includes(s)) onProvince(s, p)
      return
    }
    const radius = (touch.current ? 24 : 14) * unit, slack = (touch.current ? 9 : 4) * unit
    if (areas && focus) {
      // a county without a border of its own lies inside another's area, so its dot is asked for first
      const bare = shown.filter((q) => !borders[focus]?.[q.county ?? ''])
      const near = pickSpot(bare, p.x, p.y, radius, 0)
      const el = e.target as SVGElement
      const direct = el.getAttribute('data-city') ?? el.getAttribute('data-county')
      if (near) { onPlace(bare[near.index].id, p); return }
      if (direct) { onPlace(direct, p); return }
    }
    const hit = pickSpot(shown, p.x, p.y, radius, slack)
    if (!hit) return
    if (hit.crowded && view.k < MAX_ZOOM) { setView(zoomAt(view, 2.2, p.x, p.y, PROVINCE_MAP)); onCrowded(); return }
    onPlace(shown[hit.index].id, p)
  }
  const key = (e: React.KeyboardEvent, run: () => void) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); run() }
  }
  const zoom = (f: number) => setView((v) => zoomAt(v, f, v.cx, v.cy, PROVINCE_MAP))

  return (
    <div className="mg-frame" data-shake={shake ? (shake % 2 ? 'a' : 'b') : undefined}>
      <svg ref={svg} className="mg-map" data-mode={mode} data-zoomed={view.k > 1} data-invisible={veil?.invisible || undefined} viewBox={`${box.x} ${box.y} ${box.w} ${box.h}`} role="group" aria-label="نقشهٔ ایران"
        onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onClick={click}>
        {/* «ایرانِ نامرئی»: a thick line under the provinces, of which only the outer half shows */}
        {veil?.invisible === 1 && <g className="mg-outline">{SHAPES.map((p) => <path key={p.slug} d={PROVINCE_SHAPES[p.slug].d} />)}</g>}
        {SHAPES.map((p) => (
          <path key={p.slug} className="mg-land" d={PROVINCE_SHAPES[p.slug].d} data-province={p.slug} data-focus={focus === p.slug || undefined} data-state={mode === 'province' ? marks[p.slug] : undefined}
            data-ghost={(mode === 'province' && !marks[p.slug] && ghosts?.has(p.slug)) || undefined} data-scorched={veil?.scorched.includes(p.slug) || undefined} data-tint={tint?.[p.slug]}
            {...(mode === 'province' ? { role: 'button', tabIndex: 0, 'aria-label': p.name, onKeyDown: (e: React.KeyboardEvent) => key(e, () => { if (!veil?.scorched.includes(p.slug)) onProvince(p.slug) }) } : {})} />
        ))}
        {bordered.map((province) => (
          <g key={province}>
            <clipPath id={`mg-clip-${province}`}><path d={PROVINCE_SHAPES[province].d} /></clipPath>
            <g clipPath={`url(#mg-clip-${province})`}>
              {Object.entries(borders[province]).map(([county, d]) => {
                const id = `c:${province}:${county}`
                // in a town or village round, the county that holds the answer is lit with it
                const home = !areas && mode === 'quiz' && shown.some((p) => marks[p.id] === 'right' && distanceOutside(p.x, p.y, d) === 0)
                return (
                  <path key={county} className="mg-county" d={d} data-state={areas ? marks[id] : undefined} data-home={home || undefined} data-ghost={(areas && !marks[id] && ghosts?.has(id)) || undefined} data-tint={tint?.[id]}
                    {...(areas ? { 'data-county': id, role: 'button', tabIndex: 0, 'aria-label': county, onKeyDown: (e: React.KeyboardEvent) => key(e, () => onPlace(id)) } : {})} />
                )
              })}
            </g>
          </g>
        ))}
        {focus && <path className="mg-edge" d={PROVINCE_SHAPES[focus].d} />}
        {shown.map((p) => (
          <circle key={p.id} className="mg-dot" data-city={p.id} data-state={marks[p.id]} data-ghost={(!marks[p.id] && ghosts?.has(p.id)) || undefined} data-chosen={chosen === p.id || undefined} cx={p.x} cy={p.y} r={(marks[p.id] || chosen === p.id ? 7 : 3.5) * unit}
            role="button" tabIndex={0} aria-label={p.name} onKeyDown={(e) => key(e, () => onPlace(p.id))} />
        ))}
        {veil?.invisible === 2 && veil.refs.map((p) => <circle key={p.id} className="mg-ref" cx={p.x} cy={p.y} r={3 * unit} />)}
        {veil && veil.flood > 0 && (
          <g className="mg-flood" style={{ transform: `translateY(${(H * (1 - veil.flood)).toFixed(1)}px)` }}>
            <rect x={-W} y={0} width={W * 3} height={H * 2} />
            <path d={`M${-W},0H${W * 2}`} />
          </g>
        )}
        {veil && veil.sand != null && (
          <g className="mg-sand" style={{ '--mg-w': `${box.w.toFixed(1)}px` } as React.CSSProperties}>
            <ellipse cx={box.x + box.w * (0.3 + 0.4 * ((veil.sand * 0.618) % 1))} cy={box.y + box.h * (0.25 + 0.5 * ((veil.sand * 0.382) % 1))} rx={box.w * 0.3} ry={box.h * 0.22} fill="url(#mg-sand-fill)" />
            <defs><radialGradient id="mg-sand-fill"><stop offset="0" stopColor="#d8b676" stopOpacity=".98" /><stop offset=".62" stopColor="#c9a05c" stopOpacity=".95" /><stop offset="1" stopColor="#c9a05c" stopOpacity="0" /></radialGradient></defs>
          </g>
        )}
        {veil?.invisible === 2 && veil.refs.map((p) => <text key={p.id} className="mg-name mg-ref-name" x={p.x} y={p.y - 8 * unit} fontSize={12 * unit} strokeWidth={3 * unit}>{p.name}</text>)}
        {/* names are a layer of their own, above every dot */}
        {shown.map((p) => (named.has(p.id) || marks[p.id] || chosen === p.id) && (
          <text key={p.id} className="mg-name" data-state={marks[p.id]} x={p.x} y={p.y - 9 * unit} fontSize={(marks[p.id] || chosen === p.id ? 14 : 12) * unit} strokeWidth={3 * unit}>{p.name}</text>
        ))}
        {mode === 'province' && SHAPES.filter((p) => marks[p.slug]).map((p) => (
          <text key={p.slug} className="mg-name" data-state={marks[p.slug]} x={PROVINCE_SHAPES[p.slug].at[0]} y={PROVINCE_SHAPES[p.slug].at[1]} fontSize={14 * unit} strokeWidth={3 * unit}>{p.name}</text>
        ))}
        {fx && (
          <g key={fx.key} className="mg-ripple" data-kind={fx.kind} aria-hidden="true">
            <circle cx={fx.x} cy={fx.y} r={34 * unit} strokeWidth={3 * unit} />
            <circle cx={fx.x} cy={fx.y} r={20 * unit} strokeWidth={2 * unit} />
          </g>
        )}
      </svg>
      {children}
      <div className="mg-zoom" role="group" aria-label="بزرگ‌نمایی">
        <button type="button" aria-label="بزرگ‌تر" disabled={view.k >= MAX_ZOOM} onClick={() => zoom(1.8)}>+</button>
        <button type="button" aria-label="کوچک‌تر" disabled={view.k <= 1} onClick={() => zoom(1 / 1.8)}>−</button>
        <button type="button" aria-label="همهٔ ایران" disabled={view.k <= 1} onClick={() => setView(wholeMap(PROVINCE_MAP))}>⟲</button>
      </div>
      <span className="mg-scale" data-testid="mg-zoom-level" aria-hidden="true">{view.k > 1 ? `×${fa(Math.round(view.k * 10) / 10)}` : ''}</span>
    </div>
  )
}
