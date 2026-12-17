import type { OgCard } from '../../lib/og/card'

/** Link preview for /games/dooz, drawn with the other og cards at build time. */
export const morrisCard = (): OgCard => ({
  kind: 'game', id: 'dooz',
  kicker: 'بازی دو نفره · کهنِ ایران',
  title: 'دوز دوازده‌سنگه',
  sub: 'صفحهٔ ۲۴ گره با خط‌های مورب: آنلاین با دوست از راه لینک، با حریف تصادفی یا با رایانه بازی کن.',
  chips: ['۲۰ خط دوز · ۳ سطح رایانه', 'iiraan.com/games/dooz'],
})
