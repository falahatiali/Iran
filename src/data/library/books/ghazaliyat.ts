import type { ReadyBook } from '../types'

/** Saadi's Divan & Ghazaliyat: all 637 ghazals (6,293 couplets) from Ganjoor, with Focus Book-Reader. */
export const ghazaliyat: ReadyBook = {
  slug: 'ghazaliyat',
  status: 'ready',
  title: 'غزلیات سعدی',
  author: 'سعدی',
  shelf: 2,
  order: 4,
  spine: { leather: '#115e59', width: 52, height: 202 },
  href: '/library/ghazaliyat',
  genre: 'غزل · تغزل و حکمت',
  authorFull: 'شیخ مصلح‌الدین سعدی شیرازی',
  era: 'سدهٔ هفتم هجری',
  blurb: 'دیوان کامل ۶۳۷ غزل سعدی شیرازی، بیت‌به‌بیت در حالت کتاب‌خوان و فوکوس با معنی، واژه‌نامه و وزن عروضی.',
  cover: '/media/library/cover-ghazaliyat',
  headpiece: {
    src: '/media/library/ghazaliyat-shiraz-960.webp',
    srcSet: '/media/library/ghazaliyat-shiraz-640.webp 640w, /media/library/ghazaliyat-shiraz-960.webp 960w, /media/library/ghazaliyat-shiraz-1280.webp 1280w',
    avifSrcSet: '/media/library/ghazaliyat-shiraz-640.avif 640w, /media/library/ghazaliyat-shiraz-960.avif 960w, /media/library/ghazaliyat-shiraz-1280.avif 1280w',
  },
  incipit: ['اوّلِ دفتر به نام ایزدِ دانا', 'صانِع، پروردگار، حیِّ توانا'],
  arrivalMarker: 'ghazaliyat',
}
