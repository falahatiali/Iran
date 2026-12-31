/** Every public, indexable URL path on the site, built from the data modules.
 * The sitemap is written from this list. Short ruler pages stay linkable but out of this list. */
import { civPath } from '../data/civilizations/catalog'
import { civilizations } from '../data/civilizations/repository'
import { festivals } from '../data/festivals/repository'
import { housePath } from '../data/houses/paths'
import { houses } from '../data/houses/repository'
import { NAMED_PROVINCES } from '../data/dey1404'
import { provinceHref } from '../data/dey1404/people'
import { dynasties } from '../data/dynasties'
import { FEATURED_KING_SLUGS, isFeaturedKing } from '../data/featured/slugs'
import { librarySitemapPaths } from '../data/library'
import { places } from '../data/places'
import { cities, cityPath } from '../data/cities'
import { shahnamehSitemapPaths } from '../data/shahnameh'
import { eraNames } from './format'
import { allProvinceViews } from '../server/provinces'
import { indexableBirthdayKeys } from '../server/birthday/day'
import { twinDays } from '../server/retention/twins'
import { tehranToday } from '../data/festivals/upcoming'
import { isEnglishPath, isLocaleEnabled } from './locales'
import { PAGE_PAIRS, STATIC_PATHS } from './sitePages'
import { names } from '../data/names'
import { namePath } from './names/labels'
import { YEAR_KEYS, leafPath } from './today/day'
import { DILEMMAS } from '../data/dilemmas'
import { VERSUS_PAIRS } from '../data/versus'
import { HERITAGE } from '../data/heritage'
import { MONUMENTS } from '../data/monuments'
import { WORDS } from '../data/words'
import { PERIODS } from '../data/everyday'
import { anchorYears, yearParam } from './contemporaries/contemporaries'
import { INSCRIPTIONS } from '../data/inscriptions'
import { DOORS } from '../data/doors'
import { WOMEN } from '../data/women'
import { LUMINARIES } from '../data/luminaries'
import { SERIES } from '../data/replay'
import { replayPath } from './replay/links'
import { ENTRIES } from '../data/rasti/entries'
import { CASE_FILES } from '../data/qabaleh/files'
import { allSectionPaths } from './safarnameh/model'
import { allWeddingPaths } from './weddings/model'
import { rastiPath } from './rasti/model'

/** Ruler pages that exist and can be linked, including short pages kept out of the sitemap. */
export function kingPaths(): string[] {
  return dynasties.flatMap((d) => d.rulers.map((r) => `/king/${r.id}`))
}

function allIndexablePaths(): string[] {
  return [...new Set([
    ...STATIC_PATHS,
    ...Object.keys(eraNames).map((era) => `/era/${era}`),
    '/en/kings',
    ...librarySitemapPaths(),
    ...shahnamehSitemapPaths(),
    ...dynasties.map((d) => `/dynasty/${d.slug}`),
    ...kingPaths().filter((p) => isFeaturedKing(p.slice('/king/'.length))),
    ...FEATURED_KING_SLUGS.map((s) => `/en/king/${s}`),
    ...Object.keys(places).flatMap((s) => [`/place/${s}`, `/en/place/${s}`]),
    ...NAMED_PROVINCES.map(provinceHref),
    ...civilizations.list().map((c) => civPath(c.slug)),
    ...festivals.list().map((f) => `/festivals/${f.slug}`),
    ...houses.list().map((h) => housePath(h.slug)),
    // «کارت تبریک»: one studio per occasion (docs/greeting.md)
    '/greeting/yalda', '/greeting/nowruz',
    // «نام تو در تاریخ»: every name of the sourced dataset has its page
    ...names.map((n) => namePath(n.slug)),
    // birthday days with an entry or a festival of their own; the rest are noindex
    ...indexableBirthdayKeys(tehranToday(new Date())).map((k) => `/birthday/${k}`),
    // twin pages of the days someone notable was born on; the rest show the nearest days and are noindex
    ...twinDays(tehranToday(new Date())).map((t) => `/birthday/twin/${t.key}`),
    // thin province pages are noindex until someone fills them (docs/ROADMAP.md)
    ...allProvinceViews().filter((v) => !v.thin).map((v) => `/province/${v.province.slug}`),
    // «برگ امروز»: one leaf per day of the year, each with dated, sourced items of that very day
    ...YEAR_KEYS.map(leafPath),
    // «دوراهی تاریخ»: one page per choice
    ...DILEMMAS.map((d) => `/dilemma/${d.slug}`),
    // «بناهای سه‌بعدی ایران»: interactive 3D monuments (today & reconstructed)
    ...MONUMENTS.map((m) => `/monuments/${m.slug}`),
    // «گنج‌نامهٔ میراث»: one page per UNESCO property of Iran
    ...HERITAGE.map((h) => `/heritage/${h.slug}`),
    // «واژه‌نامهٔ تاریخ»: one page per word
    ...WORDS.map((w) => `/words/${w.slug}`),
    // «بانوان ایران‌زمین»: one page per woman
    ...WOMEN.map((w) => `/women/${w.slug}`),
    // «مشاهیر و دانشمندان ایران»: one full profile page per luminary
    ...LUMINARIES.map((l) => `/luminary/${l.slug}`),
    // «سنگ‌نبشته‌ها»: one page per inscription
    ...INSCRIPTIONS.map((i) => `/inscriptions/${i.slug}`),
    // «گنجینه‌ها»: one page per entry of every catalogue door
    ...DOORS.flatMap((d) => d.entries.map((e) => `${d.path}/${e.slug}`)),
    // «هم‌روزگاران»: the years that have an event of their own (other years are noindex)
    ...anchorYears().map((y) => `/contemporaries/${yearParam(y)}`),
    // «روزگار مردم»: one page per period
    ...PERIODS.map((p) => `/everyday/${p.slug}`),
    // «رویاروی»: the chosen pairs (other pairs are noindex)
    ...VERSUS_PAIRS.map((p) => `/versus/${p.a}/${p.b}`),
    // «نامه می‌رسد»: one page per series
    ...SERIES.map((s) => replayPath(s.id)),
    // «قباله‌خانه»: one page per case file
    ...CASE_FILES.map((c) => `/qabaleh/${c.slug}`),
    ...allSectionPaths(),
    // «عروسی در هفت اقلیم»: one page per region
    ...allWeddingPaths(),
    // «راستش را بگو»: one page per checked sentence
    ...ENTRIES.map((e) => rastiPath(e.id)),
    // «زادگاه من»: one dig per city (its poster links are noindex)
    ...cities.map((c) => cityPath(c.slug)),
  ])]
}

export function publicPaths(): string[] {
  const all = allIndexablePaths()
  return isLocaleEnabled('en') ? all : all.filter((p) => !isEnglishPath(p))
}

export interface HrefLangAlternate { hrefLang: string; path: string }

/** fa / en / x-default for every URL that has a translated mirror. Both paths of a pair share the same set. */
export function languageAlternates(): Record<string, readonly HrefLangAlternate[]> {
  if (!isLocaleEnabled('en')) return {}
  const map: Record<string, readonly HrefLangAlternate[]> = {}
  const add = (fa: string, en: string) => {
    const set: HrefLangAlternate[] = [
      { hrefLang: 'fa', path: fa },
      { hrefLang: 'en', path: en },
      { hrefLang: 'x-default', path: fa },
    ]
    map[fa] = set
    map[en] = set
  }
  for (const [fa, en] of PAGE_PAIRS) add(fa, en)
  for (const slug of FEATURED_KING_SLUGS) add(`/king/${slug}`, `/en/king/${slug}`)
  for (const slug of Object.keys(places)) add(`/place/${slug}`, `/en/place/${slug}`)
  return map
}

/** Legacy paths that answer with a redirect: valid link targets, but not listed in the sitemap. */
const LEGACY_REDIRECTS = ['/darius', '/en/darius'] as const

/** Legacy redirects, plus every English URL when that locale is temporarily off. */
export const REDIRECT_PATHS: readonly string[] = isLocaleEnabled('en')
  ? LEGACY_REDIRECTS
  : [...new Set([...LEGACY_REDIRECTS, ...allIndexablePaths().filter(isEnglishPath)])]

/** Routes that exist but are not for search engines (noindex, kept out of the sitemap). */
export const PRIVATE_PATHS: readonly string[] = [
  '/admin', '/admin/comments', '/admin/users', '/admin/pages', '/admin/visits', '/admin/reader', '/admin/audience', '/admin/features', '/admin/games', '/admin/birthdays', '/admin/cities', '/admin/contributions', '/admin/retention', '/admin/campaigns', '/unsubscribe/campaign', '/admin/roles', '/admin/health', '/me',
  // the reader's own book of leaves, kept in the browser (lib/today/day.ts)
  '/today/daftar',
  // a subscriber's own confirm and unsubscribe links (docs/retention.md)
  '/remind/confirm', '/remind/stop',
  '/account/login', '/account/register', '/account/forgot', '/account/reset', '/account/verify', '/account/confirm-email',
  // the Telegram Mini App: the site's own content inside Telegram (docs/telegram-miniapp.md)
  '/tg', '/tg/chistan', '/tg/birthday',
  // each reader's own followed list, read in the browser (docs/following.md)
  '/following',
  // the reader's own underlined sentences, kept in the browser («دفتر من»)
  '/notebook',
  // a reader's own correction proposals (docs/medals.md)
  '/contribute',
  // readers' own words: the feed, notices and the admin's queue (docs/agora.md)
  '/anjoman', '/anjoman/notices', '/anjoman/mod',
  // each traveller's own road in «گنج‌نامه» and the admin's view of it (docs/ganjnameh.md)
  '/ganjnameh/rah', '/admin/ganjnameh', '/admin/gates',
  // «پروندهٔ هفته»: answered at request time, because a piece opens to everyone by the calendar (lib/weekly.ts)
  '/weekly',
  // «از راوی بپرس»: a member's own questions (lib/narrator.ts)
  '/ask',
]
/** dynamic routes that are reachable only from inside the site, never from the sitemap (reader profiles, shared
 * passports and shared birthday cards are noindex) */
export const PRIVATE_PREFIXES: readonly string[] = ['/weekly/', '/invite/', '/u/', '/passport/s/', '/birthday/card/', '/greeting/card/', '/seen/map/', '/corners/r/', '/replay/n/', '/whoami/r/', '/duel/', '/where/', '/life/', '/cup/', '/minute/', '/class/', '/year/r/', '/medals/', '/anjoman/p/', '/games/nard/', '/games/dooz/', '/games/moshaereh/']
