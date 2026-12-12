import { META_MAX, META_MIN } from '../persianStyle/meta'

/** Whole sentences of a text, in order, without a trailing ellipsis. */
const sentences = (text: string): string[] =>
  (text.match(/[^.!؟?]+[.!؟?]/g) ?? []).map((s) => s.trim()).filter((s) => s && !s.endsWith('…'))

const TAILS = [
  'برگ این روز از تاریخ ایران، با منبع؛ و زادروزها، رویدادها و درگذشت‌های همین روز.',
  'برگ این روز از تاریخ ایران، با منبع و رویدادهای همین روز.',
  'برگ این روز از تاریخ ایران، با منبع.',
  'با منبع، در برگ امروز.',
]

/** The meta description of a day's leaf: the lead, then as many whole sentences of its text and then the longest closing
 * line as fit between META_MIN and META_MAX characters. Always a finished sentence, never cut mid-word. */
export function leafDescription(day: string, title: string, date: string, text?: string | null): string {
  let head = `${day} در تاریخ ایران: ${title} (${date}).`
  if (head.length > META_MAX) head = `${day} در تاریخ ایران: ${title}.`
  if (head.length > META_MAX) {
    const cut = head.slice(0, META_MAX - 1)
    head = `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s:،؛.]+$/, '')}.`
  }
  let out = head
  for (const s of sentences(text ?? '')) {
    if (`${out} ${s}`.length > META_MAX) break
    out = `${out} ${s}`
  }
  for (const tail of TAILS) {
    if (`${out} ${tail}`.length <= META_MAX) { out = `${out} ${tail}`; break }
  }
  return out.length >= META_MIN ? out : `${out} برگ این روز از تاریخ ایران، با منبع.`.slice(0, META_MAX)
}
