import type { OgCard } from '../../lib/og/card'

/** Link preview for /games/nard, drawn with the other og cards at build time. */
export const nardCard = (): OgCard => ({
  kind: 'game', id: 'nard',
  kicker: 'بازی دو نفره · هر جای دنیا',
  title: 'تخته‌نرد آنلاین',
  sub: 'بازیِ بزرگمهر: با دوستت در آن سوی دنیا، با یک ناشناس، یا با رایانه بازی کن.',
  chips: ['با داستان و جدول امتیاز', 'iiraan.com/games/nard'],
})
