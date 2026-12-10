/* A small made-up catalog for the passport's unit tests (the real one is server/passport/catalog.ts). */
import type { PassportCatalog } from './catalog'

/** a small history: two ancient, one classical, three medieval, one early-modern, one modern dynasty */
const d = (slug: string, era: PassportCatalog['eras'][number]['id'], start: number) => ({ slug, name: slug, era, start, end: start + 10, accent: '#000' })
export const CATALOG: PassportCatalog = {
  eras: [
    { id: 'ancient', name: 'ایران باستان', dynasties: [d('elam', 'ancient', -3000), d('medes', 'ancient', -700)] },
    { id: 'classical', name: 'دوران کلاسیک', dynasties: [d('sasanians', 'classical', 224)] },
    { id: 'medieval', name: 'سده‌های میانه', dynasties: [d('samanids', 'medieval', 819), d('buyids', 'medieval', 934), d('seljuks', 'medieval', 1040)] },
    { id: 'early-modern', name: 'آغاز دوران نو', dynasties: [d('safavids', 'early-modern', 1501)] },
    { id: 'modern', name: 'دوران معاصر', dynasties: [d('qajars', 'modern', 1789)] },
  ],
  figures: Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`king-${i}`, `فرمانروا ${i}`])),
}
