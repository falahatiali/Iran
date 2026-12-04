/** Every card the build draws, read from the same data modules the pages use. Nothing here is new text. */
import { dynasties } from '../../data/dynasties'
import { featuredKings } from '../../data/featured'
import type { DossierQuote, FeaturedKing } from '../../data/featured/types'
import { places } from '../../data/places'
import { page as mordad, photos as mordadPhotos } from '../../data/mordad28'
import { page as mashruteh } from '../../data/mashruteh'
import { page as jashn } from '../../data/jashn2500'
import { eraNames, fa, range, shRange } from '../format'
import { quoteId } from './quoteId'
import type { OgCard } from './card'

const firstSentence = (s: string) => {
  const m = s.match(/^.{40,}?[.!؟?](\s|$)/)
  return (m ? m[0] : s).trim()
}

export const QUOTE_NOTE = { en: 'ترجمهٔ انگلیسی منتشرشده؛ برگردان فارسی از ماست.', fr: 'ترجمهٔ فرانسوی منتشرشده؛ برگردان فارسی از ماست.' } as const

/** A featured king's quotes in page order: pull quotes, then the dossier's. */
export function kingQuotes(k: FeaturedKing): DossierQuote[] {
  const all = [...(k.pullQuotes?.quotes ?? []), ...k.dossier.flatMap((s) => s.quotes ?? [])]
  const seen = new Set<string>()
  return all.filter((q) => (seen.has(q.text) ? false : (seen.add(q.text), true)))
}

/** Only photos served from public/: the build never fetches. */
const local = (src?: string) => (src?.startsWith('/') ? src : undefined)
const heroPhoto = (k: FeaturedKing) => local(k.photos?.find((p) => p.id === k.hero)?.src) ?? k.photos?.map((p) => local(p.src)).find(Boolean)

function kingCards(): OgCard[] {
  return dynasties.flatMap((d) => d.rulers.map((r): OgCard => {
    const fk = featuredKings[r.id]
    const chips = [range(r.start, r.end), shRange(r.start, r.end)].filter((x): x is string => Boolean(x))
    return {
      kind: 'king', id: r.id, accent: d.accent,
      kicker: `${fk ? 'پروندهٔ ویژه' : 'فرمانروا'} · ${d.name}`,
      title: fk ? fk.title.fa : r.name,
      sub: fk ? firstSentence(fk.lede.fa) : r.description,
      chips, photo: fk ? heroPhoto(fk) : undefined,
    }
  }))
}

function dynastyCards(): OgCard[] {
  return dynasties.map((d) => ({
    kind: 'dynasty', id: d.slug, accent: d.accent,
    kicker: `دودمان · ${eraNames[d.era] ?? ''}`.replace(/ · $/, ''),
    title: d.name, sub: d.summary,
    chips: [range(d.start, d.end), `${fa(d.rulers.length)} فرمانروا`],
  }))
}

function eraCards(): OgCard[] {
  return Object.entries(eraNames).map(([era, name]) => {
    const list = dynasties.filter((d) => d.era === era)
    return { kind: 'era', id: era, kicker: 'دوره‌های تاریخ ایران', title: name, sub: list.map((d) => d.name).join('، '), chips: [`${fa(list.length)} دودمان`] }
  })
}

function placeCards(): OgCard[] {
  return Object.values(places).map((p) => ({ kind: 'place', id: p.slug, kicker: 'مکان تاریخی', title: p.name.fa, sub: p.lede.fa, photo: p.photos.map((x) => local(x.src)).find(Boolean) }))
}

function eventCards(): OgCard[] {
  return [
    { kind: 'event', id: '28-mordad', kicker: mordad.kicker.fa, title: mordad.title.fa, sub: mordad.description.fa, photo: local(mordadPhotos[0]?.src) },
    { kind: 'event', id: 'mashruteh', kicker: mashruteh.kicker.fa, title: mashruteh.title.fa, sub: mashruteh.description.fa, photo: '/media/mashruteh/first-majles.webp' },
    { kind: 'event', id: 'jashn-2500', kicker: jashn.kicker.fa, title: jashn.title.fa, sub: jashn.description.fa, photo: '/media/jashn2500/pasargadae-7.webp' },
  ]
}

function quoteCards(): OgCard[] {
  return Object.values(featuredKings).flatMap((k) => {
    const author = (id: string) => k.sources.find((x) => x.id === id)?.author.split(',')[0] ?? id
    return kingQuotes(k).filter((q) => q.fa).map((q): OgCard => ({
      kind: 'quote', id: quoteId(k.slug, q), kicker: 'گفته‌ای از منابع', title: k.name.fa,
      quote: { text: q.fa, cite: `${q.ref} · ${author(q.source)}`, note: QUOTE_NOTE[q.lang === 'fr' ? 'fr' : 'en'] },
    }))
  })
}

export interface GhazalIndexEntry { n: number; first: readonly [string, string] }
export interface SaadiIndex { chapters: { slug: string; title: string; sections: { n: number; title: string; first: string }[] }[] }

export function libraryCards(ghazals: readonly GhazalIndexEntry[], bustan: SaadiIndex, golestan: SaadiIndex): OgCard[] {
  const saadi = (kind: 'bustan' | 'golestan', book: string, idx: SaadiIndex) => idx.chapters.flatMap((c) => c.sections.map((s): OgCard => ({
    kind, id: `${c.slug}-${s.n}`, kicker: `${book} سعدی · ${c.title}`, title: s.title, sub: s.first,
  })))
  return [
    ...ghazals.map((g): OgCard => ({ kind: 'ghazal', id: String(g.n), kicker: 'دیوان حافظ', title: `غزل ${fa(g.n)}`, verse: g.first })),
    ...saadi('bustan', 'بوستان', bustan),
    ...saadi('golestan', 'گلستان', golestan),
  ]
}

/** The cards that need only the TypeScript data modules. */
export function historyCards(): OgCard[] {
  return [...kingCards(), ...dynastyCards(), ...eraCards(), ...placeCards(), ...eventCards(), ...quoteCards()]
}
