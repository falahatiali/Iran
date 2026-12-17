import type { OgCard } from '../../lib/og/card'

/** Link preview for /games/moshaereh, drawn with the other og cards at build time. */
export const moshaerehCard = (): OgCard => ({
  kind: 'game', id: 'moshaereh',
  kicker: 'بازی دو نفره · حافظ، فردوسی و خیام',
  title: 'مشاعرهٔ زنده',
  sub: 'با لینک دعوت با دوستت مشاعره کن یا با رباتِ شاعر بنشین؛ بیش از ۱۸ هزار بیتِ اصیل، تایمر ۳۰ ثانیه‌ای و کارت اشتراک.',
  chips: ['حافظ · شاهنامه · خیام', 'iiraan.com/games/moshaereh'],
})
