/* Share cards of «گذرنامهٔ تاریخ»: one for the page (/og/passport/cover.jpg) and one per count of dynasty stamps
 * (/og/passport/<n>.jpg), since a shared link carries only that count. */
import type { OgCard } from '../../lib/og/card'
import { fa } from '../../lib/format'
import { dynastyCount } from '../../lib/passport/catalog'
import { passportCatalog } from './catalog'

const ACCENT = '#d9b45a'

export function passportCards(): OgCard[] {
  const c = passportCatalog()
  const total = dynastyCount(c)
  const eras = c.eras.map((e) => e.name).join('، ')
  const cover: OgCard = {
    kind: 'passport', id: 'cover', accent: ACCENT,
    kicker: 'گذرنامهٔ تاریخ ایران',
    title: 'هر دودمانی که بخوانی، یک مُهر',
    sub: `${fa(total)} دودمان و دوره در پنج دوران: ${eras}. هر دوران را کامل کنی، نشانش را می‌گیری.`,
    chips: ['بی‌نیاز از ثبت‌نام', 'iiraan.com/passport'],
  }
  const counts = Array.from({ length: total + 1 }, (_, have): OgCard => ({
    kind: 'passport', id: String(have), accent: ACCENT,
    kicker: 'گذرنامهٔ تاریخ ایران',
    title: `${fa(have)} مُهر از ${fa(total)}`,
    sub: have > 0 ? `مُهر ${fa(have)} دودمان از تاریخ ایران در این گذرنامه خورده است. گذرنامهٔ تو چند مُهر دارد؟` : 'گذرنامه‌ای تازه: نخستین مُهرش با خواندن نخستین دودمان می‌خورد.',
    chips: [`${fa(Math.round((have / total) * 100))}٪ دودمان‌ها`, 'iiraan.com/passport'],
  }))
  return [cover, ...counts]
}
