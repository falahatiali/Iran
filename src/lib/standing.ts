/* «امتیاز و پایه»: one number for everything a reader has done on the site, and the rank it gives. Pure: the server
 * counts the deeds from what the account already holds (reading, the passport, medals, comments, posts, accepted
 * corrections, days on the road), so the number can always be traced back, line by line, and never drifts. */

export interface Deeds {
  /** pages read to the end */
  completed: number
  /** pages begun and not finished */
  started: number
  /** passport stamps */
  stamps: number
  /** dynasty medals held, by grade */
  bronze: number; silver: number; gold: number
  /** published comments under pages */
  comments: number
  /** shown posts and answers in «انجمن» */
  posts: number
  /** likes those posts received */
  likes: number
  /** corrections an admin accepted */
  contributions: number
  /** different days with a visit */
  days: number
}

export const NO_DEEDS: Deeds = { completed: 0, started: 0, stamps: 0, bronze: 0, silver: 0, gold: 0, comments: 0, posts: 0, likes: 0, contributions: 0, days: 0 }

/** what each deed is worth; the order is the order of the table the reader sees */
export const WORTH: { key: keyof Deeds; label: string; each: number; hint: string }[] = [
  { key: 'completed', label: 'صفحهٔ تا پایان خوانده', each: 10, hint: 'هر صفحه‌ای که تا پایانش خوانده‌ای' },
  { key: 'started', label: 'صفحهٔ نیمه‌خوانده', each: 2, hint: 'شروع کرده‌ای و هنوز تمام نشده' },
  { key: 'stamps', label: 'مُهر گذرنامه', each: 15, hint: 'مُهر دودمان‌ها و فرمانروایان' },
  { key: 'bronze', label: 'نشان مفرغ', each: 20, hint: 'نشان دودمانی، پایهٔ مفرغ' },
  { key: 'silver', label: 'نشان سیم', each: 40, hint: 'نشان دودمانی، پایهٔ سیم' },
  { key: 'gold', label: 'نشان زر', each: 80, hint: 'نشان دودمانی، پایهٔ زر' },
  { key: 'comments', label: 'نظر منتشرشده', each: 5, hint: 'نظری که زیر صفحه‌ای منتشر شده' },
  { key: 'posts', label: 'نوشته در انجمن', each: 3, hint: 'پست‌ها و پاسخ‌های تو' },
  { key: 'likes', label: 'پسندِ دیگران', each: 1, hint: 'پسندهایی که نوشته‌هایت گرفته‌اند' },
  { key: 'contributions', label: 'پیشنهاد اصلاح پذیرفته', each: 50, hint: 'اصلاحی که پذیرفته شد' },
  { key: 'days', label: 'روز همراهی', each: 2, hint: 'هر روزی که به سایت سر زده‌ای' },
]

export interface Rank { level: number; title: string; from: number }
/** the ranks of the road, lowest first */
export const RANKS: Rank[] = [
  { level: 1, title: 'رهگذر', from: 0 },
  { level: 2, title: 'مسافر', from: 50 },
  { level: 3, title: 'کاروانی', from: 150 },
  { level: 4, title: 'راه‌بلد', from: 400 },
  { level: 5, title: 'راوی', from: 900 },
  { level: 6, title: 'دبیر', from: 1800 },
  { level: 7, title: 'مورخ', from: 3500 },
  { level: 8, title: 'فرزانه', from: 7000 },
]

export interface Standing {
  points: number
  rank: Rank
  /** the next rank, or null at the top */
  next: Rank | null
  /** 0..100 of the way from this rank to the next (100 at the top) */
  progress: number
  /** points still needed for the next rank (0 at the top) */
  toNext: number
  lines: { key: keyof Deeds; label: string; hint: string; count: number; each: number; points: number }[]
}

const whole = (n: unknown) => (typeof n === 'number' && Number.isFinite(n) && n > 0 ? Math.floor(n) : 0)

export function standingOf(deeds: Partial<Deeds>): Standing {
  const lines = WORTH.map((w) => { const count = whole(deeds[w.key]); return { key: w.key, label: w.label, hint: w.hint, count, each: w.each, points: count * w.each } })
  const points = lines.reduce((a, l) => a + l.points, 0)
  let i = 0
  while (i + 1 < RANKS.length && points >= RANKS[i + 1].from) i++
  const rank = RANKS[i]
  const next = RANKS[i + 1] ?? null
  const progress = next ? Math.min(100, Math.floor(((points - rank.from) / (next.from - rank.from)) * 100)) : 100
  return { points, rank, next, progress, toNext: next ? next.from - points : 0, lines }
}
