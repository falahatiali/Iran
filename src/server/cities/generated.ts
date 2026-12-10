/** «زادگاه من» for every Iranian city: a dig built only from sourced records.
 *  - the city's Wikidata item (population, coordinates, province), from src/data/cities/generated/index.json
 *  - national-heritage sites that Wikidata places in or near the city, in the layer of their architectural
 *    style (P149) when that style names a layer of the dig, else in «دورهٔ نامعلوم»
 *  - this site's own timeline events, place pages and dynasties that name the city as a whole word
 * Nothing is written here that those records do not say. A hand-written city file (Borazjan) always wins. */
import index from '../../data/cities/generated/index.json'
import { cities as curated, getCity as getCurated } from '../../data/cities'
import type { City, CityFind, CityPeriodId, CitySource } from '../../data/cities/types'
import { dynasties } from '../../data/dynasties'
import { places } from '../../data/places'
import { getProvince } from '../../data/provinces'
import { mentions } from '../provinces'
import { fa } from '../../lib/format'

type Row = [slug: string, name: string, latin: string, province: string | null, qid: number, lat: number | null, lon: number | null, pop: number | null, sites: number, alts?: string[]]
type SiteRow = [qid: number, name: string, layer: string | null]

export interface CityIndexEntry { slug: string; name: string; latin: string; province: string | null; qid: number; lat: number | null; lon: number | null; pop: number | null; sites: number; alts: string[]; curated: boolean }

const curatedSlugs = new Set(curated.map((c) => c.slug))

export const cityIndex: readonly CityIndexEntry[] = (index.cities as Row[]).map(([slug, name, latin, province, qid, lat, lon, pop, sites, alts]) => ({
  slug, name, latin, province, qid, lat, lon, pop, sites, alts: alts ?? [], curated: curatedSlugs.has(slug),
}))
const bySlug = new Map(cityIndex.map((c) => [c.slug, c]))

export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
export const isKnownCitySlug = (slug: string) => SLUG_RE.test(slug) && slug.length <= 80 && (curatedSlugs.has(slug) || bySlug.has(slug))

type Chunk = Record<string, SiteRow[]>
const chunk = (p: Promise<unknown>) => p as Promise<{ default: Chunk }>
/** One lazily loaded chunk per province (Vite splits each JSON into its own chunk), so a city page never carries every site. */
const chunks: Record<string, () => Promise<{ default: Chunk }>> = {
  'alborz': () => chunk(import('../../data/cities/generated/sites/alborz.json')),
  'ardabil': () => chunk(import('../../data/cities/generated/sites/ardabil.json')),
  'bushehr': () => chunk(import('../../data/cities/generated/sites/bushehr.json')),
  'chaharmahal-bakhtiari': () => chunk(import('../../data/cities/generated/sites/chaharmahal-bakhtiari.json')),
  'east-azerbaijan': () => chunk(import('../../data/cities/generated/sites/east-azerbaijan.json')),
  'fars': () => chunk(import('../../data/cities/generated/sites/fars.json')),
  'gilan': () => chunk(import('../../data/cities/generated/sites/gilan.json')),
  'golestan': () => chunk(import('../../data/cities/generated/sites/golestan.json')),
  'hamadan': () => chunk(import('../../data/cities/generated/sites/hamadan.json')),
  'hormozgan': () => chunk(import('../../data/cities/generated/sites/hormozgan.json')),
  'ilam': () => chunk(import('../../data/cities/generated/sites/ilam.json')),
  'isfahan': () => chunk(import('../../data/cities/generated/sites/isfahan.json')),
  'kerman': () => chunk(import('../../data/cities/generated/sites/kerman.json')),
  'kermanshah': () => chunk(import('../../data/cities/generated/sites/kermanshah.json')),
  'khuzestan': () => chunk(import('../../data/cities/generated/sites/khuzestan.json')),
  'kohgiluyeh-boyerahmad': () => chunk(import('../../data/cities/generated/sites/kohgiluyeh-boyerahmad.json')),
  'kurdistan': () => chunk(import('../../data/cities/generated/sites/kurdistan.json')),
  'lorestan': () => chunk(import('../../data/cities/generated/sites/lorestan.json')),
  'markazi': () => chunk(import('../../data/cities/generated/sites/markazi.json')),
  'mazandaran': () => chunk(import('../../data/cities/generated/sites/mazandaran.json')),
  'north-khorasan': () => chunk(import('../../data/cities/generated/sites/north-khorasan.json')),
  'qazvin': () => chunk(import('../../data/cities/generated/sites/qazvin.json')),
  'qom': () => chunk(import('../../data/cities/generated/sites/qom.json')),
  'razavi-khorasan': () => chunk(import('../../data/cities/generated/sites/razavi-khorasan.json')),
  'semnan': () => chunk(import('../../data/cities/generated/sites/semnan.json')),
  'sistan-baluchestan': () => chunk(import('../../data/cities/generated/sites/sistan-baluchestan.json')),
  'south-khorasan': () => chunk(import('../../data/cities/generated/sites/south-khorasan.json')),
  'tehran': () => chunk(import('../../data/cities/generated/sites/tehran.json')),
  'west-azerbaijan': () => chunk(import('../../data/cities/generated/sites/west-azerbaijan.json')),
  'yazd': () => chunk(import('../../data/cities/generated/sites/yazd.json')),
  'zanjan': () => chunk(import('../../data/cities/generated/sites/zanjan.json')),
  'unknown': () => chunk(import('../../data/cities/generated/sites/unknown.json')),
}

async function sitesOf(entry: CityIndexEntry): Promise<SiteRow[]> {
  const load = chunks[entry.province ?? 'unknown']
  if (!load) return []
  return (await load()).default[entry.slug] ?? []
}

const LAYERS = new Set<CityPeriodId>(['today', 'pahlavi', 'qajar', 'zand', 'safavid', 'early-islamic', 'sasanian', 'achaemenid', 'prehistoric'])
const layerOf = (l: string | null): CityPeriodId => (l && LAYERS.has(l as CityPeriodId) ? (l as CityPeriodId) : 'unknown')

/** dynasties of this site -> layer of the dig; dynasties that straddle two layers or fit none are «دورهٔ نامعلوم» */
const DYNASTY_LAYER: Record<string, CityPeriodId> = {
  pahlavis: 'pahlavi', qajars: 'qajar', zands: 'zand', safavids: 'safavid',
  caliphate: 'early-islamic', tahirids: 'early-islamic', saffarids: 'early-islamic', samanids: 'early-islamic', ziyarids: 'early-islamic',
  buyids: 'early-islamic', ghaznavids: 'early-islamic', seljuks: 'early-islamic', khwarazmshahs: 'early-islamic', ilkhanids: 'early-islamic',
  timurids: 'early-islamic',
  sasanians: 'sasanian', achaemenids: 'achaemenid', medes: 'prehistoric', elam: 'prehistoric',
}

const wd = (q: number | string): CitySource => ({ label: `ویکی‌داده، ${typeof q === 'number' ? `Q${q}` : q}`, url: `https://www.wikidata.org/wiki/${typeof q === 'number' ? `Q${q}` : q}` })

function yearLabel(y: number): string {
  return y < 0 ? `${fa(-y)} پ.م` : `${fa(y)} م`
}

/** names of the city as whole words; very short names are skipped so they do not match inside other words */
const namesOf = (e: CityIndexEntry) => [e.name, ...e.alts.filter((a) => /[\u0600-\u06FF]/.test(a))].filter((n) => n.length >= 3)

function siteFinds(sites: SiteRow[]): { finds: CityFind[]; more: Partial<Record<CityPeriodId, number>> } {
  const perLayer = new Map<CityPeriodId, SiteRow[]>()
  for (const s of sites) {
    const l = layerOf(s[2])
    perLayer.set(l, [...(perLayer.get(l) ?? []), s])
  }
  const finds: CityFind[] = []
  const more: Partial<Record<CityPeriodId, number>> = {}
  const CAP = 12
  for (const [layer, rows] of perLayer) {
    for (const [qid, name] of rows.slice(0, CAP)) {
      finds.push({
        id: `wd-${qid}`, period: layer, type: 'building', verified: true,
        title: name,
        when: layer === 'unknown' ? 'دوره در ویکی‌داده نیامده' : 'اثر ثبت‌شده در فهرست آثار ملی ایران',
        summary: layer === 'unknown'
          ? `«${name}» در فهرست آثار ملی ایران ثبت شده است. در ویکی‌داده دورهٔ ساخت آن نیامده، پس اینجا در گروه «دورهٔ نامعلوم» است.`
          : `«${name}» در فهرست آثار ملی ایران ثبت شده است و ویکی‌داده سبک معماری آن را از همین دوره می‌داند.`,
        sources: [wd(qid), { label: 'ویکی‌داده: آثار ثبت‌شده در فهرست آثار ملی ایران', url: 'https://www.wikidata.org/wiki/Q5958900' }],
      })
    }
    if (rows.length > CAP) more[layer] = rows.length - CAP
  }
  return { finds, more }
}

function sitePageFinds(entry: CityIndexEntry): CityFind[] {
  const names = namesOf(entry)
  const out: CityFind[] = []
  for (const d of dynasties) {
    if (!mentions(d.capital, names)) continue
    out.push({
      id: `dynasty-${d.slug}`, period: DYNASTY_LAYER[d.slug] ?? 'unknown', type: 'event', verified: true,
      title: `${entry.name} پایتخت ${d.name}`,
      when: `${yearLabel(d.start)} تا ${d.end == null ? 'امروز' : yearLabel(d.end)}`,
      summary: `در فهرست دودمان‌های این سایت، پایتخت ${d.name} «${d.capital}» آمده است.`,
      sources: [{ label: `تاریخ ایران، دودمان ${d.name}`, url: `https://iiraan.com/dynasty/${d.slug}` }],
      links: [{ href: `/dynasty/${d.slug}`, label: `دودمان ${d.name}` }],
    })
  }
  for (const d of dynasties) {
    for (const e of d.events) {
      if (!mentions(`${e.title} ${e.description ?? ''}`, names)) continue
      out.push({
        id: `event-${e.id}`, period: DYNASTY_LAYER[d.slug] ?? 'unknown', type: 'event', verified: true,
        title: e.title, when: yearLabel(e.year),
        summary: e.description ? e.description : `رویدادی از گاه‌شمار ${d.name} در این سایت که نام ${entry.name} در آن آمده است.`,
        sources: [{ label: `تاریخ ایران، گاه‌شمار ${d.name}`, url: `https://iiraan.com/dynasty/${d.slug}` }],
      })
    }
  }
  for (const p of Object.values(places)) {
    if (!mentions(`${p.name.fa} ${p.aliases.join(' ')}`, names)) continue
    out.push({
      id: `place-${p.slug}`, period: 'unknown', type: 'building', verified: true,
      title: p.name.fa, when: 'صفحهٔ مکان در این سایت', summary: p.lede.fa,
      sources: [{ label: `تاریخ ایران، ${p.name.fa}`, url: `https://iiraan.com/place/${p.slug}` }],
      links: [{ href: `/place/${p.slug}`, label: p.name.fa }],
    })
  }
  return out
}

export async function loadCity(slug: string): Promise<City | null> {
  const hand = getCurated(slug)
  if (hand) return { ...hand, origin: 'curated', moreSites: {} }
  if (!SLUG_RE.test(slug) || slug.length > 80) return null
  const entry = bySlug.get(slug)
  if (!entry) return null
  const province = entry.province ? getProvince(entry.province) : undefined
  const citySrc = wd(entry.qid)
  const sites = await sitesOf(entry)
  const { finds: heritage, more } = siteFinds(sites)
  const own = sitePageFinds(entry)
  const facts: City['facts'][number][] = []
  if (province) facts.push({ label: 'استان', value: province.name, source: citySrc })
  if (entry.pop != null) facts.push({ label: 'جمعیت', value: `${fa(entry.pop)} نفر (ویکی‌داده)`, source: citySrc })
  const provName = province ? `استان ${province.name}` : ''
  const lede = `${entry.name}${provName ? `، ${provName}` : ''}: کاوشی که از داده‌های منبع‌دار ساخته شده است؛ آثار ثبت ملی در ویکی‌داده و صفحه‌های همین سایت که نام این شهر در آن‌ها آمده.`
  const thin = heritage.length + own.length < 3
  return {
    slug: entry.slug, name: entry.name, latin: entry.latin || entry.slug, province: entry.province ?? '',
    lede, facts,
    coord: { lat: entry.lat ?? 0, lon: entry.lon ?? 0, source: citySrc },
    finds: [...own, ...heritage],
    posterLines: {},
    openQuestions: [{
      id: 'thin-data',
      title: thin ? `داده‌های منبع‌دار ما برای ${entry.name} هنوز کم است` : `کاوش ${entry.name} هنوز کامل نیست`,
      body: `این صفحه فقط از رکوردهای منبع‌دار ساخته شده: آثار ثبت‌شده در فهرست آثار ملی ایران در ویکی‌داده، و صفحه‌های همین سایت. لایه‌ای که خالی است یعنی هنوز منبعی برایش به دست ما نرسیده، نه اینکه آنجا چیزی نیست. اگر منبعی دربارهٔ تاریخ ${entry.name} می‌شناسی، در گیت‌هاب به ما بگو.`,
      sources: [citySrc],
    }],
    skyline: 'palms-caravanserai',
    origin: 'generated',
    wikidata: `Q${entry.qid}`,
    moreSites: more,
  }
}


