import type { ReadyBook } from '../types'

/** Nezami Ganjavi's Khamseh (5 Ganj / 6 parts, 378 sections, 27,792 couplets) from Ganjoor, with Focus Book-Reader. */
export const khamseh: ReadyBook = {
  slug: 'khamseh',
  status: 'ready',
  title: 'خمسهٔ نظامی',
  author: 'نظامی',
  shelf: 1,
  order: 1,
  spine: { leather: '#5b2a5e', width: 52, height: 200 },
  href: '/library/khamseh',
  genre: 'پنج گنج · مثنوی و داستان‌پردازی',
  authorFull: 'حکیم نظامی گنجوی',
  era: 'سدهٔ ششم هجری',
  blurb: 'متن کامل پنج گنج نظامی (مخزن‌الاسرار، خسرو و شیرین، لیلی و مجنون، هفت‌پیکر و اسکندرنامه) در ۳۷۸ بخش و ۲۷٬۷۹۲ بیت با حالت کتاب‌خوان فوکوس و معنی هر بیت.',
  cover: '/media/library/cover-khamseh',
  headpiece: {
    src: '/media/library/khamseh-ganjeh-960.webp',
    srcSet: '/media/library/khamseh-ganjeh-640.webp 640w, /media/library/khamseh-ganjeh-960.webp 960w, /media/library/khamseh-ganjeh-1280.webp 1280w',
    avifSrcSet: '/media/library/khamseh-ganjeh-640.avif 640w, /media/library/khamseh-ganjeh-960.avif 960w, /media/library/khamseh-ganjeh-1280.avif 1280w',
  },
  incipit: ['بسم‌الله الرحمن الرحیم', 'هست کلید در گنج حکیم'],
  arrivalMarker: 'khamseh',
}
