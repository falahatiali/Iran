/* Deep links into the Mini App. Telegram passes the `startapp` value of a link such as
 * https://t.me/<bot>/<app>?startapp=festival-sadeh as `start_param` (and as the GET parameter tgWebAppStartParam).
 * Allowed characters are A-Z a-z 0-9 _ - and at most 64 of them (https://core.telegram.org/bots/features#deep-linking),
 * so every target here encodes into that alphabet. Pure: parsing, building and the page each target opens. */

export type MiniAppTarget =
  | { kind: 'home' }
  | { kind: 'chistan'; date?: string }
  | { kind: 'festival'; slug: string }
  | { kind: 'festivals' }
  | { kind: 'king'; slug: string }
  | { kind: 'dynasty'; slug: string }
  | { kind: 'kings' }
  | { kind: 'javidnaman' }
  /** «تولد تو در تاریخ ایران», optionally opened on a Solar Hijri day (MM-DD) */
  | { kind: 'birthday'; day?: string }

export const HOME: MiniAppTarget = { kind: 'home' }
const START_PARAM = /^[A-Za-z0-9_-]{1,64}$/
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const COMPACT_DATE = /^(\d{4})(\d{2})(\d{2})$/
/** a Solar Hijri MMDD: months 1–6 have 31 days, 7–11 have 30, Esfand up to 30 */
const COMPACT_DAY = /^(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])$/
const jalaliDayOk = (m: number, d: number) => d <= (m <= 6 ? 31 : 30)

export const isStartParam = (s: string) => START_PARAM.test(s)

/** `exists` lets the caller refuse slugs it has no page for; unknown or malformed values open the home screen. */
export function parseStartParam(raw: string | null | undefined, exists: (kind: 'festival' | 'king' | 'dynasty', slug: string) => boolean = () => true): MiniAppTarget {
  const s = (raw ?? '').trim()
  if (!s || !isStartParam(s)) return HOME
  switch (s) {
    case 'chistan': return { kind: 'chistan' }
    case 'festivals': return { kind: 'festivals' }
    case 'kings': return { kind: 'kings' }
    case 'javidnaman': return { kind: 'javidnaman' }
    case 'birthday': return { kind: 'birthday' }
    case 'home': return HOME
  }
  const dash = s.indexOf('-')
  if (dash < 0) return HOME
  const head = s.slice(0, dash)
  const rest = s.slice(dash + 1)
  if (head === 'chistan') {
    const m = COMPACT_DATE.exec(rest)
    if (!m) return { kind: 'chistan' }
    const [, y, mo, d] = m
    const t = new Date(Date.UTC(+y, +mo - 1, +d))
    const ok = t.getUTCFullYear() === +y && t.getUTCMonth() === +mo - 1 && t.getUTCDate() === +d
    return ok ? { kind: 'chistan', date: `${y}-${mo}-${d}` } : { kind: 'chistan' }
  }
  if (head === 'birthday') {
    const m = COMPACT_DAY.exec(rest)
    return m && jalaliDayOk(+m[1], +m[2]) ? { kind: 'birthday', day: `${m[1]}-${m[2]}` } : { kind: 'birthday' }
  }
  if ((head === 'festival' || head === 'king' || head === 'dynasty') && SLUG.test(rest) && exists(head, rest)) return { kind: head, slug: rest }
  return HOME
}

/** The `startapp` value for a target (empty for home). Round-trips through parseStartParam. */
export function toStartParam(t: MiniAppTarget): string {
  switch (t.kind) {
    case 'home': return ''
    case 'chistan': return t.date ? `chistan-${t.date.replace(/-/g, '')}` : 'chistan'
    case 'birthday': return t.day ? `birthday-${t.day.replace('-', '')}` : 'birthday'
    case 'festival': case 'king': case 'dynasty': return `${t.kind}-${t.slug}`.slice(0, 64)
    default: return t.kind
  }
}

/** Where a target lives: the Mini App's own screens under /tg, the site's pages for everything else. */
export function targetHref(t: MiniAppTarget): string {
  switch (t.kind) {
    case 'home': return '/tg'
    case 'chistan': return t.date ? `/tg/chistan?d=${t.date}` : '/tg/chistan'
    case 'festival': return `/festivals/${t.slug}`
    case 'festivals': return '/festivals'
    case 'king': return `/king/${t.slug}`
    case 'dynasty': return `/dynasty/${t.slug}`
    case 'kings': return '/kings'
    case 'javidnaman': return '/event/dey-1404'
    case 'birthday': return t.day ? `/tg/birthday?d=${t.day}` : '/tg/birthday'
  }
}

/** A direct Mini App link (https://t.me/<bot>/<app>, set by the site owner) that opens a target. */
export function miniAppLink(base: string, t: MiniAppTarget): string {
  const p = toStartParam(t)
  return p ? `${base}?startapp=${p}` : base
}
