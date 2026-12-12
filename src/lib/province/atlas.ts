/** Geometry of the map on /provinces: projecting cities onto it, framing one province, and deciding
 * which names fit. Pure functions, no DOM. Shapes come from src/data/provinces/map.ts. */
import { PROVINCE_MAP } from '../../data/provinces/map'

export type Box = readonly [x: number, y: number, w: number, h: number]

export const FULL_VIEW: Box = [0, 0, PROVINCE_MAP.width, PROVINCE_MAP.height]

/** lon/lat -> map units */
export const project = (lon: number, lat: number): [number, number] => [
  (lon - PROVINCE_MAP.lon0) * PROVINCE_MAP.scale * PROVINCE_MAP.cos,
  (PROVINCE_MAP.lat0 - lat) * PROVINCE_MAP.scale,
]

/** The window that shows one province: its box with a margin, widened to the map's own proportions and kept inside the map. */
export function frame(box: Box, margin = 0.22): Box {
  const ratio = PROVINCE_MAP.width / PROVINCE_MAP.height
  let w = box[2] * (1 + 2 * margin), h = box[3] * (1 + 2 * margin)
  if (w / h < ratio) w = h * ratio
  else h = w / ratio
  w = Math.min(w, PROVINCE_MAP.width); h = Math.min(h, PROVINCE_MAP.height)
  const x = Math.max(0, Math.min(PROVINCE_MAP.width - w, box[0] + box[2] / 2 - w / 2))
  const y = Math.max(0, Math.min(PROVINCE_MAP.height - h, box[1] + box[3] / 2 - h / 2))
  return [x, y, w, h]
}

export const mix = (a: Box, b: Box, t: number): Box => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, a[3] + (b[3] - a[3]) * t]
export const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

/** A province name on one line or two: long names break after «و» or at the last space. */
export function nameLines(name: string): string[] {
  if (name.length <= 7 || !name.includes(' ')) return [name]
  const and = name.indexOf(' و ')
  const cut = and > 0 ? and + 2 : name.lastIndexOf(' ')
  return [name.slice(0, cut).trim(), name.slice(cut).trim()]
}

/** rough width of Persian text in Vazirmatn, in units of the font size */
export const textWidth = (s: string) => s.replace(/‌/g, '').length * 0.5

/** How big a province's name may be written: `wide` shows on every screen, `mid` from tablets up, `small` on wide maps only. */
export function nameTier(name: string, box: Box): 'wide' | 'mid' | 'small' {
  const lines = nameLines(name)
  const need = Math.max(...lines.map(textWidth))
  const fits = (size: number) => need * size <= box[2] * 0.82 && lines.length * size * 1.25 <= box[3] * 0.7
  return fits(24) ? 'wide' : fits(15) ? 'mid' : 'small'
}

export interface Dot { slug: string; name: string; x: number; y: number; pop: number }
export interface Placed extends Dot { r: number; label: null | { x: number; y: number; anchor: 'start' | 'end' | 'middle' } }

/** Dots for a province's cities, biggest first, with a name beside each one that has room for it.
 * `unit` is one screen pixel in map units, so names keep one size at every zoom. */
export function placeCities(dots: readonly Dot[], unit: number, fontPx = 11.5, maxLabels = 18): Placed[] {
  const size = fontPx * unit
  const sorted = [...dots].sort((a, b) => b.pop - a.pop)
  const rOf = (pop: number) => (pop >= 500_000 ? 5 : pop >= 100_000 ? 4 : pop >= 20_000 ? 3.2 : 2.6) * unit
  // only the dots that can get a name keep other names off them; a name may lie over a small unnamed dot
  const taken: [number, number, number, number][] = sorted.map((d, i) => { const r = i < maxLabels ? rOf(d.pop) + unit : 0; return [d.x - r, d.y - r, d.x + r, d.y + r] })
  const free = (b: [number, number, number, number], self: number) => taken.every((t, i) => i === self || b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3])
  let labels = 0
  return sorted.map((d, i) => {
    const r = rOf(d.pop)
    if (labels >= maxLabels) return { ...d, r, label: null }
    const w = textWidth(d.name) * size + 2 * unit, gap = r + 3 * unit
    // SVG text in an RTL page: anchor "start" grows to the left of x, "end" to the right
    const tries: { x: number; y: number; anchor: 'start' | 'end' | 'middle'; box: [number, number, number, number] }[] = [
      { x: d.x - gap, y: d.y + size * 0.35, anchor: 'start', box: [d.x - gap - w, d.y - size * 0.6, d.x - gap, d.y + size * 0.6] },
      { x: d.x + gap, y: d.y + size * 0.35, anchor: 'end', box: [d.x + gap, d.y - size * 0.6, d.x + gap + w, d.y + size * 0.6] },
      { x: d.x, y: d.y - gap - size * 0.2, anchor: 'middle', box: [d.x - w / 2, d.y - gap - size * 1.2, d.x + w / 2, d.y - gap] },
      { x: d.x, y: d.y + gap + size * 0.85, anchor: 'middle', box: [d.x - w / 2, d.y + gap, d.x + w / 2, d.y + gap + size * 1.2] },
    ]
    // the biggest city always gets its name, even where the dots are crowded
    const ok = tries.find((t) => free(t.box, i)) ?? (i === 0 ? tries[2] : undefined)
    if (!ok) return { ...d, r, label: null }
    taken.push(ok.box)
    labels++
    return { ...d, r, label: { x: ok.x, y: ok.y, anchor: ok.anchor } }
  })
}

/** Outer rings of a generated path (`M x,y l dx,dy … z`), for tests and hit checks. */
export function rings(d: string): [number, number][][] {
  return d.split('z').filter(Boolean).map((part) => {
    const [head, tail] = part.slice(1).split('l')
    const nums = (s: string) => (s.match(/-?\d*\.?\d+/g) ?? []).map(Number)
    let [x, y] = nums(head)
    const ring: [number, number][] = [[x, y]]
    const steps = nums(tail ?? '')
    for (let i = 0; i + 1 < steps.length; i += 2) { x += steps[i]; y += steps[i + 1]; ring.push([x, y]) }
    return ring
  })
}

export function contains(ringList: [number, number][][], x: number, y: number): boolean {
  let hit = false
  for (const ring of ringList) {
    for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
      const [xi, yi] = ring[i], [xj, yj] = ring[j]
      if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
    }
  }
  return hit
}
