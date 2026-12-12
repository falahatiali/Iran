/** Data health: counts that show where the site's records are thin, computed from the typed data itself.
 * `scripts/data-health.ts` prints them as docs/DATA_HEALTH.md; `health.test.ts` fails when one gets worse. */
import { dynasties } from './dynasties'
import { featuredKings } from './featured'

export interface Health {
  dynasties: number
  rulers: number
  events: number
  /** rulers whose description is under 40 words */
  rulersUnder40Words: number
  /** rulers whose description is under 20 words */
  rulersUnder20Words: number
  /** rulers with an extended dossier (a featured king) */
  rulersWithDossier: number
  /** events listed with a title only */
  eventsWithoutDescription: number
  /** dynasties with no ruler that has a dossier */
  dynastiesWithoutDossier: number
  /** featured kings that carry the plain-language story */
  kingsWithStory: number
  /** map events of featured kings that name no source */
  mapEventsWithoutSources: number
  /** map events of featured kings that carry a certainty label */
  mapEventsWithCertainty: number
  /** featured kings with no photo at all */
  kingsWithoutPhoto: number
  /** photos without a licence or an author credit */
  photosWithoutLicence: number
  /** source ids that a featured king cites but does not list */
  danglingSourceIds: number
}

const words = (s: string) => s.trim().split(/\s+/).filter(Boolean).length

export function computeHealth(): Health {
  const rulers = dynasties.flatMap((d) => d.rulers)
  const kings = Object.values(featuredKings)
  const mapEvents = kings.flatMap((k) => [...k.events, ...(k.campaign?.events ?? [])])
  const photos = kings.flatMap((k) => k.photos ?? [])
  let dangling = 0
  for (const k of kings) {
    const known = new Set(k.sources.map((s) => s.id))
    const cited = [
      ...k.events.flatMap((e) => e.sources),
      ...(k.campaign?.events.flatMap((e) => e.sources) ?? []),
      ...k.dossier.flatMap((s) => s.sources),
      ...k.synthesis.sources,
    ]
    dangling += cited.filter((id) => !known.has(id)).length
  }
  return {
    dynasties: dynasties.length,
    rulers: rulers.length,
    events: dynasties.reduce((n, d) => n + d.events.length, 0),
    rulersUnder40Words: rulers.filter((r) => words(r.description) < 40).length,
    rulersUnder20Words: rulers.filter((r) => words(r.description) < 20).length,
    rulersWithDossier: rulers.filter((r) => featuredKings[r.id]).length,
    eventsWithoutDescription: dynasties.reduce((n, d) => n + d.events.filter((e) => !e.description).length, 0),
    dynastiesWithoutDossier: dynasties.filter((d) => !d.rulers.some((r) => featuredKings[r.id])).length,
    kingsWithStory: kings.filter((k) => k.story).length,
    mapEventsWithoutSources: mapEvents.filter((e) => e.sources.length === 0).length,
    mapEventsWithCertainty: mapEvents.filter((e) => e.certainty).length,
    kingsWithoutPhoto: kings.filter((k) => !(k.photos?.length)).length,
    photosWithoutLicence: photos.filter((p) => !p.license || !p.author).length,
    danglingSourceIds: dangling,
  }
}

export const HEALTH_LABELS: Record<keyof Health, string> = {
  dynasties: 'دودمان',
  rulers: 'فرمانروا',
  events: 'رویداد',
  rulersUnder40Words: 'فرمانروا با شرح زیر ۴۰ واژه',
  rulersUnder20Words: 'فرمانروا با شرح زیر ۲۰ واژه',
  rulersWithDossier: 'فرمانروا با پروندهٔ ویژه',
  eventsWithoutDescription: 'رویداد بی‌شرح',
  dynastiesWithoutDossier: 'دودمان بدون پروندهٔ ویژه',
  kingsWithStory: 'پروندهٔ دارای «داستان ساده»',
  mapEventsWithoutSources: 'رویداد نقشه بی‌منبع',
  mapEventsWithCertainty: 'رویداد نقشه با درجهٔ اطمینان',
  kingsWithoutPhoto: 'پروندهٔ بی‌عکس',
  photosWithoutLicence: 'عکس بی‌مجوز یا بی‌نام صاحب اثر',
  danglingSourceIds: 'ارجاع به منبعِ فهرست‌نشده',
}

export function healthMarkdown(h: Health): string {
  const rows = (Object.keys(HEALTH_LABELS) as (keyof Health)[]).map((k) => `| ${HEALTH_LABELS[k]} | ${h[k]} |`)
  return [
    '# سلامت داده',
    '',
    'این فایل را `npm run data:health` می‌سازد. شمارش‌ها از خود دادهٔ تایپ‌شده می‌آیند، نه از حدس.',
    'آزمون `src/data/health.test.ts` اجازه نمی‌دهد عددهای بد بدتر شوند و عددهای خوب کمتر.',
    '',
    '| معیار | شمار |',
    '| --- | --- |',
    ...rows,
    '',
  ].join('\n')
}
