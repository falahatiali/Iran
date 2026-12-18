import type { ReadyBook } from '../types'

/** Rumi's Divan-e Shams: all 3,230 ghazals (34,661 couplets) from Ganjoor, with Focus Book-Reader. */
export const shams: ReadyBook = {
  slug: 'shams',
  status: 'ready',
  title: 'دیوان شمس',
  author: 'مولوی',
  shelf: 1,
  order: 5,
  spine: { leather: '#8c1d35', width: 54, height: 204 },
  href: '/library/shams',
  genre: 'غزل · شور و سماع',
  authorFull: 'مولانا جلال‌الدین محمد بلخی',
  era: 'سدهٔ هفتم هجری',
  blurb: 'مجموعهٔ کامل ۳٬۲۳۰ غزل دیوان شمس تبریزی (۳۴٬۶۶۱ بیت) در حالت کتاب‌خوان و فوکوس بیت‌به‌بیت با معنی، واژه‌نامهٔ عرفانی، ردیف حروف و تفأل.',
  cover: '/media/library/cover-shams',
  headpiece: {
    src: '/media/library/shams-sama-960.webp',
    srcSet: '/media/library/shams-sama-640.webp 640w, /media/library/shams-sama-960.webp 960w, /media/library/shams-sama-1280.webp 1280w',
    avifSrcSet: '/media/library/shams-sama-640.avif 640w, /media/library/shams-sama-960.avif 960w, /media/library/shams-sama-1280.avif 1280w',
  },
  incipit: ['مُرده بُدم زنده شدم، گریه بُدم خنده شدم', 'دولت عشق آمد و من دولت پاینده شدم'],
  arrivalMarker: 'shams',
}
