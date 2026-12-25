/** Head tags for the houses pages: SEO meta and schema.org JSON-LD. */
import { LANDING_TITLE } from '../../data/houses/landing'
import { HOUSES_PATH, housePath } from '../../data/houses/paths'
import type { House, HouseSummary } from '../../data/houses/types'
import { SITE_URL, seo } from '../../lib/seo'
import { breadcrumbList, ldScript } from '../../lib/structuredData'

export const LANDING_DESCRIPTION = 'هفت خاندان بزرگ ایران از هخامنشیان تا ساسانیان: سورن، کارن، مهران، اسپهبدان، وراز، اسپندیاد و زیک. سند و افسانه جدا از هم، با نقشه، عکس و منبع.'
const CRUMB = { name: 'خاندان‌های بزرگ ایران', path: HOUSES_PATH }

export function landingHead(items: readonly HouseSummary[], image?: string) {
  return {
    ...seo({ title: LANDING_TITLE, description: LANDING_DESCRIPTION, path: HOUSES_PATH, image }),
    scripts: [ldScript([
      breadcrumbList([{ name: 'خانه', path: '/' }, CRUMB]),
      {
        '@type': 'CollectionPage', name: LANDING_TITLE, description: LANDING_DESCRIPTION, url: SITE_URL + HOUSES_PATH, inLanguage: 'fa',
        mainEntity: { '@type': 'ItemList', itemListElement: items.map((h, i) => ({ '@type': 'ListItem', position: i + 1, name: `خاندان ${h.name}`, url: SITE_URL + housePath(h.slug) })) },
      },
    ])],
  }
}

export function houseHead(house: House) {
  const path = housePath(house.slug)
  const image = house.photos[0]?.src
  return {
    ...seo({ title: `خاندان ${house.name}: ${house.tagline.replace(/[.؛]$/, '')}`, description: house.description, path, image }),
    scripts: [ldScript([
      breadcrumbList([{ name: 'خانه', path: '/' }, CRUMB, { name: `خاندان ${house.name}`, path }]),
      {
        '@type': 'Article', headline: `خاندان ${house.name}`, description: house.description, url: SITE_URL + path, inLanguage: 'fa',
        ...(image ? { image: SITE_URL + image } : {}),
        about: { '@type': 'Thing', name: `خاندان ${house.name}`, alternateName: [house.latin, ...house.alias.split('، ')] },
      },
    ])],
  }
}
