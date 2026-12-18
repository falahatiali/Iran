import type { ReadyBook } from '../types'

/** Rumi's Masnavi-ye Ma'navi: all 6 Daftars (972 sections, 25,637 couplets) from Ganjoor, with Focus Book-Reader. */
export const masnavi: ReadyBook = {
  slug: 'masnavi',
  status: 'ready',
  title: 'مثنوی معنوی',
  author: 'مولوی',
  shelf: 1,
  order: 2,
  spine: { leather: '#7a3a12', width: 56, height: 206 },
  href: '/library/masnavi',
  genre: 'مثنوی · عرفان و تمثیل',
  authorFull: 'مولانا جلال‌الدین محمد بلخی',
  era: 'سدهٔ هفتم هجری',
  blurb: 'متن کامل شش دفتر مثنوی معنوی (۹۷۲ بخش و ۲۵٬۶۳۷ بیت) در حالت کتاب‌خوان و فوکوس بیت‌به‌بیت با معنی، واژه‌نامهٔ عرفانی و جست‌وجوی حکایت‌ها.',
  cover: '/media/library/cover-masnavi',
  headpiece: {
    src: '/media/library/masnavi-konya-960.webp',
    srcSet: '/media/library/masnavi-konya-640.webp 640w, /media/library/masnavi-konya-960.webp 960w, /media/library/masnavi-konya-1280.webp 1280w',
    avifSrcSet: '/media/library/masnavi-konya-640.avif 640w, /media/library/masnavi-konya-960.avif 960w, /media/library/masnavi-konya-1280.avif 1280w',
  },
  incipit: ['بشنو این نی چون شکایت می‌کند', 'از جدایی‌ها حکایت می‌کند'],
  arrivalMarker: 'masnavi',
}
