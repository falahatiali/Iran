/* «انجمن»: the rules of a post, shared by the browser (to guide the writer) and the server (to enforce them). */

export const LIMITS = {
  bodyMax: 500,
  /** replies can go this deep; a thread is never cut, but nobody can pile on without end */
  depthMax: 60,
  tagsMax: 5,
  tagMax: 30,
  linksMax: 2,
  /** posts per page of a feed, replies per page of a thread, and how many answers a reply shows under itself */
  feedPage: 20,
  replyPage: 12,
  preview: 2,
  reasonMax: 300,
} as const

export type Token =
  | { t: 'text'; v: string }
  | { t: 'tag'; v: string }
  | { t: 'mention'; v: string }
  | { t: 'link'; v: string; label: string }

/** the one pattern the browser and the server share: a link, a #tag, or an @name, never glued to a word before it */
const PIECES = /(https?:\/\/[^\s<>"'،؛]+)|(?<![\p{L}\p{N}_/.@#])#([\p{L}\p{N}_‌]{2,30})|(?<![\p{L}\p{N}_/.@#])@([a-z0-9_]{3,24})(?![a-z0-9_])/gu
const TRAILING = /[.,;:!?)\]}»،؛؟…]+$/

/** the text of a post cut into plain pieces, hashtags, mentions and links, in order */
export function tokenize(body: string): Token[] {
  const out: Token[] = []
  let last = 0
  for (const m of body.matchAll(PIECES)) {
    const at = m.index ?? 0
    if (at > last) out.push({ t: 'text', v: body.slice(last, at) })
    let consumed = m[0].length
    if (m[1]) {
      const url = m[1].replace(TRAILING, '')
      consumed = url.length
      out.push({ t: 'link', v: url, label: shortLink(url) })
    } else if (m[2]) out.push({ t: 'tag', v: normalizeTag(m[2]) })
    else if (m[3]) out.push({ t: 'mention', v: m[3] })
    last = at + consumed
    PIECES.lastIndex = last
  }
  if (last < body.length) out.push({ t: 'text', v: body.slice(last) })
  return out
}

function shortLink(url: string): string {
  try {
    const u = new URL(url)
    const rest = (u.pathname === '/' ? '' : u.pathname) + u.search
    const s = u.host.replace(/^www\./, '') + rest
    return s.length > 38 ? s.slice(0, 37) + '…' : s
  } catch { return url.slice(0, 38) }
}

/** a tag is one word: Persian letters normalised (ي→ی, ك→ک), no diacritics, no stray half-spaces, lower-case Latin */
export function normalizeTag(raw: string): string {
  return raw
    .normalize('NFKC')
    .replace(/ي/g, 'ی').replace(/ك/g, 'ک')
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/^[_‌]+|[_‌]+$/g, '')
    .toLowerCase()
    .slice(0, LIMITS.tagMax)
}

export const tagsOf = (body: string): string[] =>
  [...new Set(tokenize(body).filter((t) => t.t === 'tag').map((t) => t.v).filter((t) => t.length >= 2))].slice(0, LIMITS.tagsMax)

export const linksOf = (body: string): string[] => tokenize(body).filter((t) => t.t === 'link').map((t) => t.v)

/** true for a body that is one character, or a short run, repeated: «ههههههه…» is spam, a laugh is not */
export function looksLikeFlood(body: string): boolean {
  const s = body.replace(/\s+/g, '')
  if (s.length < 25) return false
  return new Set(s).size <= 3 || /(.{1,6})\1{9,}/u.test(s)
}

/** a page of this site a post can be about: '/king/cyrus-ii', never a query or an outside address */
export function cleanTopic(input: unknown): string {
  if (typeof input !== 'string') return ''
  const p = input.trim().replace(/\/+$/, '')
  return /^\/[a-z0-9][a-z0-9._-]*(?:\/[a-z0-9][a-z0-9._-]*){0,3}$/.test(p) && p.length <= 120 ? p : ''
}

/** whole characters as a reader counts them (an emoji is one), for the counter beside the box */
export const lengthOf = (s: string): number => [...s].length

export const REPORT_REASONS = {
  spam: 'تبلیغ یا هرزنامه',
  abuse: 'توهین یا آزار',
  hate: 'نفرت‌پراکنی',
  false: 'ادعای نادرست دربارهٔ تاریخ',
  other: 'چیز دیگر',
} as const
export type ReportReason = keyof typeof REPORT_REASONS
export const REPORT_IDS = Object.keys(REPORT_REASONS) as ReportReason[]

/** «۳ دقیقه پیش»: short and in Persian digits */
export function ago(ts: number, now: number): string {
  const s = Math.max(0, Math.round((now - ts) / 1000))
  const f = (n: number) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[+d])
  if (s < 45) return 'همین حالا'
  if (s < 3600) return `${f(Math.max(1, Math.round(s / 60)))} دقیقه پیش`
  if (s < 86400) return `${f(Math.round(s / 3600))} ساعت پیش`
  if (s < 86400 * 30) return `${f(Math.round(s / 86400))} روز پیش`
  return new Date(ts).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })
}
