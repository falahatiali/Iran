/* Where a tap fell, in words the game can use: how far it is from the right place, in which direction, in which
 * province, and whether it landed in the sea, the desert or across the border. All positions are map units of
 * PROVINCE_MAP; the coasts and deserts below are rough outlines, good for a hint and a joke and nothing more. */
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { rings } from './geo'

const { lon0, lat0, scale, cos } = PROVINCE_MAP
/** one degree of latitude is about 111.2 km, and the map is drawn with the same scale both ways */
export const KM_PER_UNIT = 111.2 / scale
export const toMap = (lon: number, lat: number): [number, number] => [(lon - lon0) * scale * cos, (lat0 - lat) * scale]
export const kmBetween = (ax: number, ay: number, bx: number, by: number) => Math.hypot(ax - bx, ay - by) * KM_PER_UNIT

export type Compass = 'n' | 'ne' | 'e' | 'se' | 's' | 'sw' | 'w' | 'nw'
const WINDS: Compass[] = ['e', 'se', 's', 'sw', 'w', 'nw', 'n', 'ne']
export const COMPASS_FA: Record<Compass, string> = { n: 'شمال', ne: 'شمال شرق', e: 'شرق', se: 'جنوب شرق', s: 'جنوب', sw: 'جنوب غرب', w: 'غرب', nw: 'شمال غرب' }
/** the way to go from (ax, ay) to (bx, by); y grows to the south */
export function compass(ax: number, ay: number, bx: number, by: number): Compass {
  const a = Math.atan2(by - ay, bx - ax)
  return WINDS[((Math.round(a / (Math.PI / 4)) % 8) + 8) % 8]
}

interface Outline { rings: [number, number][][]; box: [number, number, number, number] }
let outlines: Map<string, Outline> | null = null
function shapes(): Map<string, Outline> {
  if (outlines) return outlines
  outlines = new Map()
  for (const [slug, s] of Object.entries(PROVINCE_SHAPES)) {
    const r = rings(s.d)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity
    for (const ring of r) for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
    outlines.set(slug, { rings: r, box: [x0, y0, x1, y1] })
  }
  return outlines
}
const inside = (x: number, y: number, o: Outline) => {
  if (x < o.box[0] || x > o.box[2] || y < o.box[1] || y > o.box[3]) return false
  let hit = false
  for (const r of o.rings) for (let i = 0, j = r.length - 1; i < r.length; j = i++) {
    const [ax, ay] = r[j], [bx, by] = r[i]
    if (by > y !== ay > y && x < ((ax - bx) * (y - by)) / (ay - by) + bx) hit = !hit
  }
  return hit
}
/** the province a point lies in, if any */
export function provinceAt(x: number, y: number): string | undefined {
  for (const [slug, o] of shapes()) if (inside(x, y, o)) return slug
  return undefined
}

const line = (pts: [number, number][]) => pts.map(([lon, lat]) => toMap(lon, lat))
/** the Iranian shore of the Persian Gulf, of the Sea of Oman and of the Caspian, west to east (lon, lat) */
const GULF = line([[48.6, 30], [50.15, 30.05], [50.5, 29.57], [50.83, 28.92], [51.93, 27.83], [52.6, 27.47], [54.88, 26.55], [55.6, 26.95], [56.28, 27.18]])
const OMAN = line([[56.28, 27.18], [56.9, 27.1], [57.1, 26.5], [57.77, 25.64], [60.38, 25.35], [60.64, 25.29], [61.5, 25.17]])
const CASPIAN = line([[48.87, 38.43], [48.95, 37.8], [49.47, 37.47], [50.3, 37.14], [50.67, 36.92], [51.42, 36.66], [52.65, 36.7], [53.5, 36.85], [54.07, 36.9]])
/** Dasht-e Kavir and Dasht-e Lut as plain boxes (lon and lat of two corners) */
const DESERTS: [number, number, number, number][] = [[52.5, 33.5, 57, 35.3], [57.5, 29.5, 59.8, 32.5]]

/** the nearest point of a line, with the distance to it */
function nearest(x: number, y: number, pts: [number, number][]): { d: number; px: number; py: number } {
  let best = { d: Infinity, px: 0, py: 0 }
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i]
    const t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2 || 1)))
    const px = ax + t * (bx - ax), py = ay + t * (by - ay), d = Math.hypot(x - px, y - py)
    if (d < best.d) best = { d, px, py }
  }
  return best
}

/** a place this near a shore is a seaside place */
const SHORE_KM = 30
export const isCoastal = (x: number, y: number) => [GULF, OMAN, CASPIAN].some((c) => nearest(x, y, c).d * KM_PER_UNIT <= SHORE_KM)
export function isDesert(x: number, y: number): boolean {
  return DESERTS.some(([lonA, latA, lonB, latB]) => { const [x0, y1] = toMap(lonA, latA), [x1, y0] = toMap(lonB, latB); return x >= x0 && x <= x1 && y >= y0 && y <= y1 })
}

export type Terrain = 'gulf' | 'oman' | 'caspian' | 'abroad' | 'desert' | 'land'
/** what lies under a point: one of the three seas or a neighbour's land when it is outside Iran, else desert or land */
export function terrainAt(x: number, y: number): Terrain {
  if (provinceAt(x, y)) return isDesert(x, y) ? 'desert' : 'land'
  const g = nearest(x, y, GULF), o = nearest(x, y, OMAN), c = nearest(x, y, CASPIAN)
  // south of a southern shore, or north of the Caspian shore, and not too far out
  if (g.d * KM_PER_UNIT < 260 && y > g.py && g.d <= o.d) return 'gulf'
  if (o.d * KM_PER_UNIT < 260 && y > o.py) return 'oman'
  if (c.d * KM_PER_UNIT < 260 && y < c.py && x > toMap(48.6, 0)[0] && x < toMap(54.3, 0)[0]) return 'caspian'
  return 'abroad'
}
