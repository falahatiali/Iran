/* What a reader can favorite and what we can suggest next, read from the site's own content data.
 * Server-only: the dynasty data never reaches the browser through this module. */
import { dynasties } from '../../data/dynasties'
import { isFeaturedKing } from '../../data/featured/slugs'
import { range } from '../../lib/format'
import type { FavoriteFigure } from '../../lib/accountTypes'

export interface Figure extends FavoriteFigure { dynastySlug: string; featured: boolean; start: number }

const figures = new Map<string, Figure>()
for (const d of dynasties) for (const r of d.rulers) {
  figures.set(r.id, { slug: r.id, name: r.name, dynasty: d.name, dynastySlug: d.slug, years: range(r.start, r.end), path: `/king/${r.id}`, featured: isFeaturedKing(r.id), start: r.start })
}

export const figureBySlug = (slug: string): Figure | undefined => figures.get(slug)
export const allFigures = (): Figure[] => [...figures.values()]
export const dynastyName = (slug: string): string | undefined => dynasties.find((d) => d.slug === slug)?.name

/** The landmark pages beyond the rulers: every one is a real route of the site. */
export const LANDMARKS: { path: string; title: string; kind: string; reason: string }[] = [
  { path: '/cylinder', title: 'استوانهٔ کوروش', kind: 'page', reason: 'متن استوانه، سطر به سطر' },
  { path: '/shahnameh', title: 'شاهنامهٔ فردوسی', kind: 'library', reason: 'داستان‌ها را بیت به بیت بخوانید' },
  { path: '/library/hafez', title: 'دیوان حافظ', kind: 'library', reason: 'غزل‌ها با خوانش آرام' },
  { path: '/library/golestan', title: 'گلستان سعدی', kind: 'library', reason: 'حکایت‌های کوتاه برای هر روز' },
  { path: '/library/khayyam', title: 'رباعیات خیام', kind: 'library', reason: 'چهارپاره‌هایی برای اندیشیدن' },
  { path: '/library/mantiq-al-tayr', title: 'منطق‌الطیر عطار', kind: 'library', reason: 'سفر مرغان به سوی سیمرغ' },
  { path: '/archives', title: 'بایگانی تخت‌جمشید', kind: 'page', reason: 'لوح‌های گلی و جیره‌ها' },
  { path: '/event/mashruteh', title: 'انقلاب مشروطه', kind: 'event', reason: 'یکی از رویدادهای سرنوشت‌ساز' },
  { path: '/event/28-mordad', title: '۲۸ مرداد ۱۳۳۲', kind: 'event', reason: 'یکی از رویدادهای سرنوشت‌ساز' },
  { path: '/event/dey-1404', title: 'جاویدنامان دی ۱۴۰۴', kind: 'event', reason: 'یاد جان‌باختگان' },
  { path: '/battle/carrhae', title: 'نبرد حران', kind: 'event', reason: 'پیروزی بزرگ اشکانیان' },
  { path: '/timeline', title: 'گاه‌شمار سراسری', kind: 'page', reason: 'همهٔ تاریخ ایران در یک نگاه' },
]

/** A readable title for a page the browser saw but did not name (progress saved before titles were kept). */
export function titleForPath(path: string): string {
  const king = /^\/king\/([^/]+)$/.exec(path)
  const fig = king ? figureBySlug(king[1]) : undefined
  if (fig) return fig.name
  const dyn = /^\/dynasty\/([^/]+)$/.exec(path)
  const dn = dyn ? dynastyName(dyn[1]) : undefined
  if (dn) return dn
  const lm = LANDMARKS.find((l) => l.path === path)
  if (lm) return lm.title
  return path
}
