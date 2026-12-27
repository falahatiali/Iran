/** Builds src/data/mapgame/borders/<province>.json: the county borders drawn on /mapgame, one small file per province.
 *
 *   npx tsx scripts/mapgame-borders.ts [--raw FILE]   (FILE keeps the downloaded answer and reuses it)
 *
 * Source: OpenStreetMap, the boundary relations of admin_level 5 (شهرستان) in Iran, © OpenStreetMap contributors,
 * Open Database License 1.0, read through the Overpass API. A border is a chain of ways that two counties share;
 * each way is simplified once, so neighbours never overlap or leave gaps. A county of counties.ts gets the relation
 * of the same name that holds its centre; where there is none it keeps its dot only. Nothing is drawn by hand. */
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../src/data/provinces/map'
import { MAP_COUNTIES } from '../src/data/mapgame/counties'
import { distanceOutside } from '../src/lib/mapgame/geo'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const out = path.join(root, 'src/data/mapgame/borders')
const QUERY = '[out:json][timeout:280];area["ISO3166-1"="IR"][admin_level=2]->.ir;relation(area.ir)["boundary"="administrative"]["admin_level"="5"];out body;way(r);out geom qt;'
/** map units (about 2 km each) a simplified line may stray from the source */
const TOLERANCE = 0.4
/** our name -> the name OpenStreetMap writes, where only the spelling differs */
const ALIAS: Record<string, string> = {
  مراغه: 'ویژه مراغه', انزلی: 'بندر انزلی', تالش: 'طوالش', گز: 'بندر گز', 'علیآباد': 'علی آباد کتول', لنگه: 'بندر لنگه',
  نایین: 'نائین', ماهشهر: 'بندر ماهشهر', 'شاهینشهر': 'شاهین شهر و میمه', چنارشاهیجان: 'کوه‌چنار', 'سوادکوه شمالی سوادکوه': 'سوادکوه شمالی',
}

type Point = [number, number]
type Element =
  | { type: 'relation'; id: number; tags: Record<string, string>; members: { type: string; ref: number; role: string }[] }
  | { type: 'way'; id: number; geometry: { lat: number; lon: number }[] }

const raw = process.argv.includes('--raw') ? process.argv[process.argv.indexOf('--raw') + 1] : ''
async function download(): Promise<Element[]> {
  if (raw && existsSync(raw)) return (JSON.parse(readFileSync(raw, 'utf8')) as { elements: Element[] }).elements
  const res = await fetch('https://overpass-api.de/api/interpreter', { method: 'POST', body: new URLSearchParams({ data: QUERY }), headers: { 'user-agent': 'mapgame-dataset-script/1.0' } })
  if (!res.ok) throw new Error(`overpass: ${res.status}`)
  const text = await res.text()
  if (raw) writeFileSync(raw, text)
  return (JSON.parse(text) as { elements: Element[] }).elements
}

const { lon0, lat0, scale, cos } = PROVINCE_MAP
const project = (p: { lat: number; lon: number }): Point => [(p.lon - lon0) * scale * cos, (lat0 - p.lat) * scale]

/** Douglas-Peucker; the two ends always stay, so chains still meet */
function simplify(line: Point[]): Point[] {
  if (line.length < 3) return line
  const [a, b] = [line[0], line[line.length - 1]]
  const dx = b[0] - a[0], dy = b[1] - a[1], len = dx * dx + dy * dy
  let far = 0, at = 0
  for (let i = 1; i < line.length - 1; i++) {
    const t = len ? Math.max(0, Math.min(1, ((line[i][0] - a[0]) * dx + (line[i][1] - a[1]) * dy) / len)) : 0
    const d = Math.hypot(line[i][0] - a[0] - t * dx, line[i][1] - a[1] - t * dy)
    if (d > far) { far = d; at = i }
  }
  // a way that closes on itself has no chord to measure from: it is cut at its far point whatever the distance
  if (far <= TOLERANCE && len > 0) return [a, b]
  return [...simplify(line.slice(0, at + 1)).slice(0, -1), ...simplify(line.slice(at))]
}

const same = (a: Point, b: Point) => Math.abs(a[0] - b[0]) < 1e-6 && Math.abs(a[1] - b[1]) < 1e-6
/** joins the ways of one relation end to end into closed rings */
function stitch(ways: Point[][]): Point[][] {
  const left = [...ways], rings: Point[][] = []
  while (left.length) {
    let ring = left.shift()!
    while (!same(ring[0], ring[ring.length - 1])) {
      const end = ring[ring.length - 1]
      const i = left.findIndex((w) => same(w[0], end) || same(w[w.length - 1], end))
      if (i < 0) break
      const [w] = left.splice(i, 1)
      ring = [...ring, ...(same(w[0], end) ? w : [...w].reverse()).slice(1)]
    }
    rings.push(ring)
  }
  return rings
}

/** the format of the province outlines: M x,y l dx,dy … z, in tenths of a unit */
const num = (tenths: number) => String(tenths / 10).replace(/^(-?)0\./, '$1.')
function ringPath(ring: Point[]): string {
  const pts = ring.map(([x, y]) => [Math.round(x * 10), Math.round(y * 10)])
  let [px, py] = pts[0]
  const steps: string[] = []
  for (const [x, y] of pts.slice(1, -1)) {
    if (x === px && y === py) continue
    steps.push(`${num(x - px)},${num(y - py)}`)
    ;[px, py] = [x, y]
  }
  return steps.length < 2 ? '' : `M${num(pts[0][0])},${num(pts[0][1])}l${steps.join(' ').replace(/ -/g, '-')}z`
}
const area = (r: Point[]) => Math.abs(r.reduce((s, [x, y], i) => { const [nx, ny] = r[(i + 1) % r.length]; return s + x * ny - nx * y }, 0) / 2)
const plain = (s: string) => s.replaceAll('شهرستان ', '').replaceAll('\u200c', '').replaceAll(' ', '').replaceAll('ي', 'ی').replaceAll('ك', 'ک')

const elements = await download()
const ways = new Map(elements.flatMap((e) => (e.type === 'way' ? [[e.id, simplify(e.geometry.map(project))] as const] : [])))
const relations = elements.flatMap((e) => {
  if (e.type !== 'relation') return []
  const name = (e.tags['name:fa'] ?? e.tags.name ?? '').replace(/^شهرستان /, '').trim()
  const rings = stitch(e.members.filter((m) => m.type === 'way' && m.role !== 'inner' && ways.has(m.ref)).map((m) => ways.get(m.ref)!)).sort((a, b) => area(b) - area(a))
  const d = rings.map(ringPath).join('')
  return d ? [{ name, rings, d }] : []
})

const byProvince: Record<string, Record<string, string>> = {}
const used = new Set<(typeof relations)[number]>()
const missing: string[] = []
for (const [province, list] of Object.entries(MAP_COUNTIES)) {
  for (const [, county, , x, y] of list) {
    const hit = relations.filter((r) => !used.has(r) && plain(r.name) === plain(ALIAS[county] ?? county))
      .map((r) => [r, distanceOutside(x, y, r.d)] as const).sort((a, b) => a[1] - b[1])[0]
    if (!hit || hit[1] > 4) {
      const holds = relations.filter((r) => distanceOutside(x, y, r.d) === 0).map((r) => r.name).join('/')
      missing.push(`${county} (${province}; its centre lies in: ${holds || 'none'}${hit ? `; same name ${Math.round(hit[1])} units away` : ''})`)
      continue
    }
    used.add(hit[0])
    ;(byProvince[province] ??= {})[county] = hit[0].d
  }
}
// counties OpenStreetMap has and our list does not (no checkable centre): drawn too, so a province is fully tiled
const extra: string[] = []
for (const r of relations) {
  if (used.has(r) || !r.name) continue
  const ring = r.rings[0]
  const cx = ring.reduce((s, p) => s + p[0], 0) / ring.length, cy = ring.reduce((s, p) => s + p[1], 0) / ring.length
  const province = Object.keys(PROVINCE_SHAPES).find((p) => distanceOutside(cx, cy, PROVINCE_SHAPES[p].d) === 0)
  if (!province || byProvince[province]?.[r.name]) continue
  ;(byProvince[province] ??= {})[r.name] = r.d
  extra.push(`${r.name} (${province})`)
}

rmSync(out, { recursive: true, force: true })
mkdirSync(out, { recursive: true })
for (const [province, shapes] of Object.entries(byProvince)) writeFileSync(path.join(out, `${province}.json`), `${JSON.stringify(shapes)}\n`)
console.log(`${relations.length} relations; ${used.size} counties with a border, ${missing.length} without, ${extra.length} borders with no dot`)
console.log('without:', missing.join('\n  '))
console.log('no dot:', extra.join('، '))
