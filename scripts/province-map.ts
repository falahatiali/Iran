/** Builds src/data/provinces/map.ts: the outline of Iran's 31 provinces for the map on /provinces.
 *
 * Source: geoBoundaries IRN-ADM1 (geoboundaries.org), built on OpenStreetMap data, © OpenStreetMap contributors,
 * Open Database License 1.0. It has today's borders (Tabas in South Khorasan, Alborz apart from Tehran).
 * The file used is the copy in the npm package @code-plate/iran-cities 2.0.1 (dist/data/iran-provinces.geojson),
 * one feature per province, already simplified there at 0.01°.
 * Steps (run by hand when the source changes; the result is committed, CI never runs this):
 *   1. npm pack @code-plate/iran-cities@2.0.1 and unpack it
 *   2. npx mapshaper iran-provinces.geojson -simplify 45% weighted keep-shapes -filter-islands min-area=8km2 -clean -o precision=0.001 iran-simple.geojson
 *   3. npx tsx scripts/province-map.ts iran-simple.geojson
 * Simplifying with mapshaper keeps shared borders shared, so neighbours never overlap or leave gaps. */
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

type Ring = [number, number][]
interface Feature { properties: { en: string }; geometry: { type: 'Polygon' | 'MultiPolygon'; coordinates: Ring[] | Ring[][] } }

/** the source's province id -> this site's province slug, where the two differ */
const SLUG: Record<string, string> = {
  'chaharmahal-and-bakhtiari': 'chaharmahal-bakhtiari', 'kohgiluyeh-and-boyer-ahmad': 'kohgiluyeh-boyerahmad', 'sistan-and-baluchestan': 'sistan-baluchestan',
}
const slugOf = (f: Feature) => SLUG[f.properties.en] ?? f.properties.en

/** Equirectangular with its standard parallel through the middle of Iran, so shapes keep their proportions. */
const LON0 = 43.6, LAT0 = 40.2, SCALE = 50, PARALLEL = 32.5
const COS = Math.cos((PARALLEL * Math.PI) / 180)
const WIDTH = 860, HEIGHT = 780
const project = ([lon, lat]: [number, number]): [number, number] => [(lon - LON0) * SCALE * COS, (LAT0 - lat) * SCALE]
const r1 = (n: number) => Math.round(n * 10) / 10
const num = (n: number) => String(r1(n)).replace(/^(-?)0\./, '$1.')

function ringPath(ring: Ring): string {
  const pts = ring.map(project).map(([x, y]) => [r1(x), r1(y)] as const)
  let out = `M${num(pts[0][0])},${num(pts[0][1])}l`
  let [px, py] = pts[0]
  const steps: string[] = []
  for (const [x, y] of pts.slice(1, -1)) {
    const dx = r1(x - px), dy = r1(y - py)
    if (dx === 0 && dy === 0) continue
    steps.push(`${num(dx)},${num(dy)}`)
    px = r1(px + dx); py = r1(py + dy)
  }
  out += steps.join(' ').replace(/ -/g, '-') + 'z'
  return out
}

const area = (ring: [number, number][]) => Math.abs(ring.reduce((s, [x, y], i) => { const [nx, ny] = ring[(i + 1) % ring.length]; return s + x * ny - nx * y }, 0) / 2)

function inside([x, y]: [number, number], ring: [number, number][]): boolean {
  let hit = false
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i], [xj, yj] = ring[j]
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit
  }
  return hit
}

function edgeDistance([x, y]: [number, number], ring: [number, number][]): number {
  let best = Infinity
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [ax, ay] = ring[j], [bx, by] = ring[i]
    const dx = bx - ax, dy = by - ay
    const t = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)))
    best = Math.min(best, Math.hypot(x - (ax + t * dx), y - (ay + t * dy)))
  }
  return best
}

/** The point of the shape farthest from its border: where the name sits. Wide rooms win over tall ones, names are written sideways. */
function labelPoint(ring: [number, number][]): [number, number] {
  const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1])
  const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys)
  let best: [number, number] = [(x0 + x1) / 2, (y0 + y1) / 2], score = -1
  const N = 60
  for (let i = 1; i < N; i++) for (let j = 1; j < N; j++) {
    const p: [number, number] = [x0 + ((x1 - x0) * i) / N, y0 + ((y1 - y0) * j) / N]
    if (!inside(p, ring)) continue
    const wide = Math.min(edgeDistance([p[0] - 6, p[1]], ring), edgeDistance([p[0] + 6, p[1]], ring), edgeDistance(p, ring))
    const s = inside([p[0] - 6, p[1]], ring) && inside([p[0] + 6, p[1]], ring) ? wide + 3 : edgeDistance(p, ring)
    if (s > score) { score = s; best = p }
  }
  return best
}

const file = process.argv[2]
if (!file) throw new Error('usage: tsx scripts/province-map.ts <simplified iran geojson>')
const features = (JSON.parse(readFileSync(file, 'utf8')) as { features: Feature[] }).features
if (features.length !== 31) throw new Error(`expected 31 provinces, found ${features.length}`)

const rows: string[] = []
for (const f of features.sort((a, b) => slugOf(a).localeCompare(slugOf(b)))) {
  const slug = slugOf(f)
  const polys = (f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates) as Ring[][]
  const d = polys.map((poly) => poly.map(ringPath).join('')).join('')
  const outers = polys.map((poly) => poly[0].map(project))
  const main = outers.reduce((a, b) => (area(b) > area(a) ? b : a))
  // the box of the mainland part only: a far island must not pull the zoom away from the province
  const xs = main.map((p) => p[0]), ys = main.map((p) => p[1])
  const box = [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)].map(r1)
  const at = labelPoint(main).map(r1)
  rows.push(`  '${slug}': { d: '${d}', box: [${box.join(', ')}], at: [${at.join(', ')}] },`)
}

const out = `// Generated by scripts/province-map.ts. Do not edit by hand.
// Province outlines: geoBoundaries IRN-ADM1, built on OpenStreetMap data, © OpenStreetMap contributors (ODbL 1.0); simplified with mapshaper.
/** Equirectangular, standard parallel ${PARALLEL}°N: x = (lon - lon0) · scale · cos, y = (lat0 - lat) · scale. */
export const PROVINCE_MAP = { width: ${WIDTH}, height: ${HEIGHT}, lon0: ${LON0}, lat0: ${LAT0}, scale: ${SCALE}, cos: ${COS} } as const

export interface ProvinceShape {
  /** SVG path of the province, islands included */
  d: string
  /** x, y, width, height of its mainland part */
  box: readonly [number, number, number, number]
  /** where its name is written */
  at: readonly [number, number]
}

export const PROVINCE_SHAPES: Record<string, ProvinceShape> = {
${rows.join('\n')}
}
`
const target = path.join(path.dirname(fileURLToPath(import.meta.url)), '../src/data/provinces/map.ts')
writeFileSync(target, out)
console.log(`wrote ${target}: ${out.length} bytes`)
