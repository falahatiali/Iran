/** Head tags for the festival pages: SEO meta and schema.org JSON-LD (CollectionPage, Article about an Event). */
import { startIn, toGregorian } from '../../data/festivals/calendar'
import type { Festival, FestivalSummary } from '../../data/festivals/types'
import { REFERENCE_YEAR } from '../../data/festivals/upcoming'
import { SITE_URL, seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const LANDING_TITLE = 'جشن‌های ایرانی: از نوروز و سده تا مهرگان و یلدا'
export const LANDING_DESCRIPTION = 'دانشنامهٔ مصور جشن‌های ایرانی: نوروز، سیزده‌به‌در، تیرگان، مهرگان، یلدا، سده، چهارشنبه‌سوری و جشن‌های ماهانهٔ کهن، با گردونهٔ سال، شمارش معکوس و منبع.'
export const festivalPath = (slug: string) => `/festivals/${slug}`
const CRUMB = { name: 'جشن‌های ایرانی', path: '/festivals' }
const pad = (n: number) => String(n).padStart(2, '0')

/** ISO date of the festival's start in a Solar Hijri year, or null when it has no single date. */
export function isoStart(f: FestivalSummary, y = REFERENCE_YEAR): string | null {
  const s = startIn(f.date, y)
  if (!s) return null
  const g = toGregorian(s)
  return `${g.y}-${pad(g.m)}-${pad(g.d)}`
}

export function landingHead(items: readonly FestivalSummary[], image?: string) {
  return {
    ...seo({ title: LANDING_TITLE, description: LANDING_DESCRIPTION, path: '/festivals', image }),
    scripts: [ldScript([
      breadcrumbList([{ name: 'خانه', path: '/' }, CRUMB]),
      {
        '@type': 'CollectionPage', name: LANDING_TITLE, description: LANDING_DESCRIPTION, url: SITE_URL + '/festivals', inLanguage: 'fa',
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((f, i) => ({ '@type': 'ListItem', position: i + 1, name: f.name, url: SITE_URL + festivalPath(f.slug) })) },
      },
    ])],
  }
}

export function festivalHead(f: Festival) {
  const path = festivalPath(f.slug)
  const title = `${f.name}: ${f.tagline.replace(/[.؛]$/, '')}`
  const image = f.photos[0]?.src
  const start = isoStart(f)
  const event = start
    ? {
        '@type': 'Event', name: f.name, alternateName: [f.latin, ...(f.aka ?? [])], description: f.description, startDate: start,
        eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled',
        location: { '@type': 'Place', name: 'ایران', address: { '@type': 'PostalAddress', addressCountry: 'IR' } },
        ...(image ? { image: SITE_URL + image } : {}),
        ...(f.unesco ? { sameAs: f.unesco.url } : {}),
      }
    : { '@type': 'Thing', name: f.name, alternateName: f.latin, description: f.description }
  return {
    ...seo({ title, description: f.description, path, image }),
    scripts: [ldScript([
      breadcrumbList([{ name: 'خانه', path: '/' }, CRUMB, { name: f.name, path }]),
      {
        '@type': 'Article', headline: f.name, description: f.description, url: SITE_URL + path, inLanguage: 'fa',
        ...(image ? { image: SITE_URL + image } : {}),
        about: event,
      },
    ])],
  }
}
