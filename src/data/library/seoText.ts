/** Search titles and meta descriptions for library pages. Titles that share a generic name («حکایت») get the opening
 * words to make each one unique; descriptions quote only the poet's text (Ganjoor), never the AI meanings. */
import { firstFitting, quotedOpening, type Part } from '../../lib/metaDescription'

type Block = { p: string } | { l: readonly string[] }

/** The first misra of a verse block, or the first `words` words of a prose block with an ellipsis. */
export function opening(b: Block, words = 7): string {
  if ('l' in b) return b.l[0]
  const w = b.p.replace(/\s+/g, ' ').trim().split(' ')
  return w.length > words ? `${w.slice(0, words).join(' ')}…` : w.join(' ')
}

/** «باب دوم در احسان» → «باب دوم»; a chapter without «در» stays whole. */
export const chapterShort = (title: string) => title.split(' در ')[0]

/** e.g. «یکی در بیابان سگی تشنه یافت · حکایت، باب دوم بوستان سعدی» */
export function saadiSectionTitle(book: string, section: string, chapter: string, first: Block): string {
  const ch = chapterShort(chapter)
  return `${opening(first)} · ${section}${section === ch ? '' : `، ${ch}`} ${book}`
}

/** «مصراع یکم / مصراع دوم» */
export const coupletQuote = (l: readonly string[]) => `«${l[0]} / ${l[1]}»`

const faNum = (n: number) => n.toLocaleString('fa-IR')

/** «باب دوم در اخلاق درویشان» in «گلستان سعدی» → «باب دوم گلستان سعدی (در اخلاق درویشان)»; «دیباچه» → «بخش «دیباچه» از گلستان سعدی». */
export function chapterPlace(book: string, chapter: string): string {
  if (!chapter.startsWith('باب ')) return `بخش «${chapter}» از ${book}`
  const short = chapterShort(chapter)
  return short === chapter ? `${short} ${book}` : `${short} ${book} (${chapter.slice(short.length + 1)})`
}

/** How a section is named after «آغاز»: a bare «حکایت» is «حکایتی»; a numbered one stays; any other title is quoted. */
const sectionName = (title: string) => (title === 'حکایت' ? 'حکایتی' : /^(حکایتِ?|حکمت) شمارهٔ/.test(title) ? title : `«${title}»`)

type Section = { title: string; blocks: readonly Block[]; summary: unknown }

/** A Golestan or Bustan section. */
export const saadiSectionDescription = (book: string, chapter: string, s: Section) => sectionDescription(`در ${chapterPlace(book, chapter)}`, s)

/** A section of a prose-and-verse book: its opening words (Ganjoor's text), where it sits («در …»), and what the page offers. */
export function sectionDescription(where: string, s: Section): Part[] {
  const first = s.blocks[0]
  const prose = s.blocks.filter((b) => 'p' in b).length
  const verse = s.blocks.length - prose
  const counts = [prose && `${faNum(prose)} بند نثر`, verse && `${faNum(verse)} بیت`].filter(Boolean).join(' و ')
  return [
    'p' in first ? (room: number) => quotedOpening(first.p, room) : coupletQuote(first.l),
    `آغاز ${sectionName(s.title)} ${where}.`,
    `متن کامل با معنی ${'p' in first ? 'بند به بند' : 'بیت به بیت'}${s.summary ? ' و خلاصه' : ''}.`,
    { fill: `این بخش ${counts} دارد.` },
    { fill: 'متن از گنجور است.' },
  ]
}

/** A Golestan or Bustan chapter: its place, its size, and the opening of its first section. */
export function saadiChapterDescription(book: string, chapter: string, unit: string, sections: readonly { first: string; count: number }[]): Part[] {
  const lead = `آغاز نخستین ${unit}: `
  const first = sections[0]?.first
  const blocks = sections.reduce((a, x) => a + x.count, 0)
  return [
    `${chapterPlace(book, chapter)}: فهرست ${faNum(sections.length)} ${unit} با متن کامل و معنی.`,
    { fill: (room: number) => { const q = first ? quotedOpening(first.replace(/…$/, ''), room - lead.length - 1, 3) : null; return q ? `${lead}${q}.` : null } },
    { fill: `${chapter.startsWith('باب ') ? 'این باب' : 'این بخش'} روی هم ${faNum(blocks)} بند و بیت دارد.` },
    { fill: 'متن از گنجور است.' },
  ]
}

/** A poem known by its first couplet: the couplet, what the page offers, then size and the next couplet if room is left. */
export function poemDescription(o: { couplets: readonly (readonly string[])[]; what: string; offers: string; metre?: string | null }): Part[] {
  const [a, b] = o.couplets
  return [
    a && `${coupletQuote(a)}؛ ${o.what}.`,
    firstFitting(o.offers, 'متن کامل با معنی بیت به بیت.'),
    { fill: `این شعر ${faNum(o.couplets.length)} بیت دارد.` },
    o.metre && { fill: `وزن: ${o.metre}.` },
    { fill: (room: number) => (b && coupletQuote(b).length + 13 <= room ? `بیت دوم: ${coupletQuote(b)}.` : null) },
    { fill: 'متن از گنجور است.' },
  ]
}
