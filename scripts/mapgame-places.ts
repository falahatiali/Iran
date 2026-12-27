/** Builds the larger lists of /mapgame, each its own chunk:
 *   src/data/mapgame/counties.ts  every county (شهرستان), shown at its centre town
 *   src/data/mapgame/towns.ts     the smaller towns
 *   src/data/mapgame/villages.ts  the better-known villages
 *
 *   npx tsx scripts/mapgame-places.ts [--raw DIR]   (DIR keeps the downloaded CSV files and reuses them)
 *
 * Counties: Wikidata (CC0), items of «county of Iran» (Q137535) plus items of a province whose Persian name starts
 * with «شهرستان» but are typed otherwise (the large counties of Razavi Khorasan). A county whose centre has no
 * coordinates there is placed only when the site's city index has a town of the same name in that province; no
 * coordinate is ever guessed. Towns: the site's own Wikidata city index (scripts/cities-dataset.py).
 * Villages: Wikidata villages of Iran (Q532) that have coordinates and a population of 1500 or more; the figures may
 * be old, so this is a selection of the better-known ones, not a census. */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../src/data/provinces/map'
import { provinces } from '../src/data/provinces'
import { MAP_CITIES } from '../src/data/mapgame/cities'
import { distanceOutside } from '../src/lib/mapgame/geo'

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const LABELS = 'SERVICE wikibase:label { bd:serviceParam wikibase:language "fa,en". }'
const FIELDS = 'SELECT ?c ?cLabel ?cap ?capLabel ?coord ?prov ?provLabel WHERE'
const QUERIES = {
  counties: `${FIELDS} { ?c wdt:P31 wd:Q137535 . OPTIONAL { ?c wdt:P36 ?cap . OPTIONAL { ?cap wdt:P625 ?coord } } OPTIONAL { ?c wdt:P131 ?prov } ${LABELS} }`,
  extra: `${FIELDS} { ?prov wdt:P31 wd:Q1344695 . ?c wdt:P131 ?prov ; rdfs:label ?l . FILTER(lang(?l)="fa" && STRSTARTS(STR(?l),"شهرستان ")) FILTER NOT EXISTS { ?c wdt:P31 wd:Q137535 } OPTIONAL { ?c wdt:P36 ?cap . OPTIONAL { ?cap wdt:P625 ?coord } } ${LABELS} }`,
  villages: `SELECT ?v ?vLabel ?coord ?pop ?adm ?admLabel WHERE { ?v wdt:P31 wd:Q532 ; wdt:P17 wd:Q794 ; wdt:P625 ?coord ; wdt:P1082 ?pop . FILTER(?pop >= 1500) OPTIONAL { ?v wdt:P131 ?adm } ${LABELS} }`,
}
/** Wikidata still lists it beside the counties it was split into (same point as شاهین‌شهر) */
const OUTDATED = new Set(['Q3924532'])
/** towns this large are not «small» */
const SMALL_BELOW = 100_000
/** two dots nearer than this cannot be told apart with a finger */
const TOWN_GAP_KM = 4
const VILLAGE_GAP_KM = 2
/** entries Wikidata files as villages that are districts, barracks, prisons or industrial estates */
const NOT_A_VILLAGE = /^(بخش |دهستان |پادگان|زندان|پایگاه|شهرک صنعتی|مجتمع |کارخانه|اردوگاه|نیروگاه|پالایشگاه|فرودگاه)|شهرستان/
/** how far (map units, about 2 km each) a place may fall off the simplified outline of its province */
const SLACK = 3

const plain = (s: string) => s.replaceAll('\u200c', '').replaceAll(' ', '').replaceAll('ي', 'ی').replaceAll('ك', 'ک')
function csv(text: string): Record<string, string>[] {
  const [head, ...rows] = text.trim().split(/\r?\n/).map((l) => (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) ?? []).map((c) => c.replace(/,$/, '').replace(/^"|"$/g, '').replaceAll('""', '"')))
  return rows.map((r) => Object.fromEntries(head.map((h, i) => [h, r[i] ?? ''])))
}
const rawDir = process.argv.includes('--raw') ? process.argv[process.argv.indexOf('--raw') + 1] : ''
async function fetchRows(name: keyof typeof QUERIES) {
  const file = rawDir && path.join(rawDir, `${name}.csv`)
  if (file && existsSync(file)) return csv(readFileSync(file, 'utf8'))
  const res = await fetch(`https://query.wikidata.org/sparql?query=${encodeURIComponent(QUERIES[name])}`, { headers: { accept: 'text/csv', 'user-agent': 'mapgame-dataset-script/1.0' } })
  if (!res.ok) throw new Error(`${name}: ${res.status}`)
  const text = await res.text()
  if (file) { mkdirSync(rawDir, { recursive: true }); writeFileSync(file, text) }
  return csv(text)
}

const { lon0, lat0, scale, cos } = PROVINCE_MAP
const r1 = (n: number) => Math.round(n * 10) / 10
const project = (lat: number, lon: number) => [r1((lon - lon0) * scale * cos), r1((lat0 - lat) * scale)] as const

type Row = [string, string, string, string | null, number, number | null, number | null, number | null, ...unknown[]]
const index = (JSON.parse(readFileSync(path.join(root, 'src/data/cities/generated/index.json'), 'utf8')) as { cities: Row[] }).cities
  .filter((r) => r[3] && r[5] != null && r[6] != null)
const townOf = (province: string, name: string) => index.find((r) => r[3] === province && plain(r[1]) === plain(name))
const slugOfProvince = new Map(provinces.map((p) => [plain(p.name), p.slug]))
const off: string[] = []
const inProvince = (province: string, x: number, y: number) => distanceOutside(x, y, PROVINCE_SHAPES[province].d) <= SLACK

/** [city slug or '', county, its centre, x, y] per province */
const counties: Record<string, [string, string, string, number, number][]> = {}
const seen = new Set<string>()
const missing: string[] = []
for (const r of [...(await fetchRows('counties')), ...(await fetchRows('extra'))]) {
  const q = r.c.split('/').pop()!
  if (seen.has(q) || OUTDATED.has(q) || !r.cLabel.startsWith('شهرستان ')) continue
  const province = slugOfProvince.get(plain(r.provLabel.replace(/^استان /, '')))
  if (!province) continue
  const name = r.cLabel.slice('شهرستان '.length).trim()
  const point = r.coord.match(/Point\(([-\d.]+) ([-\d.]+)\)/)
  // a centre label that is only an item id has no Persian name
  const centre = /[\u0600-\u06ff]/.test(r.capLabel) ? r.capLabel.trim() : ''
  const town = townOf(province, centre || name)
  let at = point ? project(Number(point[2]), Number(point[1])) : undefined
  if (!at || !inProvince(province, at[0], at[1])) at = town ? project(town[5]!, town[6]!) : undefined
  if (!at || !inProvince(province, at[0], at[1])) { if (point) off.push(name); continue }
  seen.add(q)
  ;(counties[province] ??= []).push([town?.[0] ?? '', name, centre || town![1], at[0], at[1]])
}
for (const r of await fetchRows('counties')) {
  if (r.cLabel.startsWith('شهرستان ') && !seen.has(r.c.split('/').pop()!) && !OUTDATED.has(r.c.split('/').pop()!)) missing.push(`${r.cLabel.slice(8)} (${r.provLabel.replace('استان ', '') || '؟'})`)
}

/** [city slug, name, x, y] per province, larger towns first */
const towns: Record<string, [string, string, number, number][]> = {}
const big = new Set(MAP_CITIES.map((c) => c[0]))
const centres = new Set(Object.values(counties).flat().map((c) => c[0]))
const KM = 111.2 / scale
for (const r of [...index].sort((a, b) => (b[7] ?? 0) - (a[7] ?? 0))) {
  const province = r[3]!
  if (big.has(r[0]) || centres.has(r[0]) || (r[7] ?? 0) >= SMALL_BELOW || !PROVINCE_SHAPES[province]) continue
  const [x, y] = project(r[5]!, r[6]!)
  if (!inProvince(province, x, y)) { off.push(r[1]); continue }
  const near = [...(towns[province] ?? []).map((t) => [t[2], t[3]]), ...(counties[province] ?? []).map((c) => [c[3], c[4]])]
  if (near.some(([a, b]) => Math.hypot(a - x, b - y) * KM < TOWN_GAP_KM)) continue
  ;(towns[province] ??= []).push([r[0], r[1], x, y])
}

/** [name, دهستان or '', x, y] per province, larger first */
const villages: Record<string, [string, string, number, number][]> = {}
const best = new Map<string, { name: string; rural: string; pop: number; lat: number; lon: number }>()
for (const r of await fetchRows('villages')) {
  const point = r.coord.match(/Point\(([-\d.]+) ([-\d.]+)\)/)
  // «گویم (شیراز)» is written «گویم»; a label that is not Persian is only an item id or a foreign name
  const name = r.vLabel.replace(/\s*[(（].*$/, '').trim()
  if (!point || !/^[\u0600-\u06ff\u200c ]+$/.test(name) || NOT_A_VILLAGE.test(name)) continue
  const rural = r.admLabel.startsWith('دهستان ') ? r.admLabel.slice('دهستان '.length).replace(/\s*\(.*$/, '').trim() : ''
  const was = best.get(r.v)
  if (!was) best.set(r.v, { name, rural, pop: Number(r.pop), lat: Number(point[2]), lon: Number(point[1]) })
  else { was.pop = Math.max(was.pop, Number(r.pop)); was.rural ||= rural }
}
const taken = [
  ...index.map((r) => project(r[5]!, r[6]!)),
  ...Object.values(counties).flat().map((c) => [c[3], c[4]] as const),
]
const named = new Set([...index.map((r) => `${r[3]}:${plain(r[1])}`), ...Object.entries(counties).flatMap(([p, l]) => l.flatMap((c) => [`${p}:${plain(c[1])}`, `${p}:${plain(c[2])}`]))])
let abroad = 0, now = 0, twins = 0
for (const v of [...best.values()].sort((a, b) => b.pop - a.pop || a.name.localeCompare(b.name, 'fa'))) {
  const [x, y] = project(v.lat, v.lon)
  const near = provinces.map((p) => [p.slug, distanceOutside(x, y, PROVINCE_SHAPES[p.slug].d)] as const).sort((a, b) => a[1] - b[1])[0]
  if (near[1] > SLACK) { abroad++; continue }
  const province = near[0]
  // now a city, or standing where one does
  if (named.has(`${province}:${plain(v.name)}`) || taken.some(([a, b]) => Math.hypot(a - x, b - y) * KM < VILLAGE_GAP_KM)) { now++; continue }
  const list = (villages[province] ??= [])
  // two dots a finger cannot part, or two questions that read the same
  if (list.some((o) => Math.hypot(o[2] - x, o[3] - y) * KM < VILLAGE_GAP_KM || (plain(o[0]) === plain(v.name) && o[1] === v.rural))) { twins++; continue }
  list.push([v.name, v.rural, x, y])
}

const write = (file: string, doc: string, name: string, type: string, data: Record<string, unknown[][]>) => {
  const body = Object.keys(data).sort().map((p) => `  '${p}': ${JSON.stringify(data[p])},`).join('\n')
  writeFileSync(path.join(root, 'src/data/mapgame', file), `// Generated by scripts/mapgame-places.ts. Do not edit by hand.\n// ${doc}\nexport const ${name}: Readonly<Record<string, readonly (${type})[]>> = {\n${body}\n}\n`)
  return Object.values(data).flat().length
}
const nc = write('counties.ts', 'Counties and their centres: Wikidata (CC0). By province: city slug or empty, county, centre, x, y.', 'MAP_COUNTIES', 'readonly [string, string, string, number, number]', counties)
const nt = write('towns.ts', 'Smaller towns: Wikidata (CC0). By province: city slug, name, x, y.', 'MAP_TOWNS', 'readonly [string, string, number, number]', towns)
const nv = write('villages.ts', 'Better-known villages (population 1500 or more): Wikidata (CC0). By province: name, دهستان or empty, x, y.', 'MAP_VILLAGES', 'readonly [string, string, number, number]', villages)
console.log(`${nc} counties, ${nt} towns, ${nv} villages (of ${best.size}; outside every province ${abroad}, a city now or beside one ${now}, twins ${twins})`)
console.log('per province (ours / table):', provinces.map((p) => `${p.name} ${counties[p.slug]?.length ?? 0}/${p.counties}`).filter((s) => { const [a, b] = s.split(' ').at(-1)!.split('/'); return a !== b }).join(' · '))
console.log('counties left out:', missing.join('، '))
console.log('off the outline:', off.length, off.slice(0, 30).join('، '))
