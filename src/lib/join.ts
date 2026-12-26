/* «مُهرت را نگه دار»: when a guest has just earned something (a stamp, a solved riddle, a run of days), the site
 * offers once to keep it on an account. The rules live here, apart from the screen, so they can be tested:
 *  - only a guest is asked, never on the account pages, the panel or the admin;
 *  - a reader who closed the offer is not asked again for a week; one who only let it pass, not for a day;
 *  - at most one offer per page load.
 * What a guest collects stays in the browser (docs/passport.md) and joins the account on sign-in, so the offer
 * promises nothing the site does not already do. */

export type JoinReason = 'stamp' | 'riddle' | 'streak'

export interface JoinMemory {
  /** when the offer was last shown */
  shownAt: number
  /** when the reader last closed it by hand */
  closedAt: number
}

export const JOIN_STORE_KEY = 'ih.join.v1'
/** the reader went to sign in from the offer; read back after the sign-in to close the funnel */
export const JOIN_PENDING_KEY = 'ih.join.pending'
export const EMPTY_JOIN: JoinMemory = { shownAt: 0, closedAt: 0 }

const DAY = 86_400_000
export const JOIN_RULES = { afterShown: DAY, afterClosed: 7 * DAY, pendingFor: 60 * 60_000 } as const

const QUIET = /^\/(?:account|admin|me|tg)(?:\/|$)/

export function parseJoinMemory(raw: string | null): JoinMemory {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<JoinMemory>) : null
    const at = (x: unknown) => (typeof x === 'number' && Number.isFinite(x) && x > 0 ? x : 0)
    return v && typeof v === 'object' ? { shownAt: at(v.shownAt), closedAt: at(v.closedAt) } : EMPTY_JOIN
  } catch { return EMPTY_JOIN }
}

/** May the offer be shown now? `signedIn` is null while the session is not known yet: then nobody is asked. */
export function mayOffer(m: JoinMemory, now: number, path: string, signedIn: boolean | null): boolean {
  if (signedIn !== false || QUIET.test(path)) return false
  if (m.closedAt && now - m.closedAt < JOIN_RULES.afterClosed) return false
  if (m.shownAt && now - m.shownAt < JOIN_RULES.afterShown) return false
  return true
}

/** The offer's two lines. `title` names what was earned (a dynasty, a ruler); it is the page's own title. */
export function joinText(reason: JoinReason, title?: string): { head: string; body: string } {
  const what = title?.trim()
  if (reason === 'riddle') return { head: 'چیستان امروز را گشودی!', body: 'با حساب، بُردها و روزهای پیاپی‌ات برای همیشه می‌ماند.' }
  if (reason === 'streak') return { head: 'سه روز پیاپی آمدی!', body: 'با حساب، این رشته روی هر گوشی و مرورگری با تو می‌آید.' }
  return { head: what ? `مُهر «${what}» مال توست.` : 'نخستین مُهرت را گرفتی.', body: 'الان فقط در همین مرورگر است. با حساب، برای همیشه می‌ماند.' }
}

/** `why` is an earned moment, or `wall-<door>` when the reader came from a members-only wall (lib/gates.ts) */
export interface JoinPending { why: string; how: 'google' | 'email'; at: number }

export function parseJoinPending(raw: string | null, now: number): JoinPending | null {
  try {
    const v = raw ? (JSON.parse(raw) as Partial<JoinPending>) : null
    if (!v || typeof v.at !== 'number' || now - v.at > JOIN_RULES.pendingFor || now < v.at) return null
    if (typeof v.why !== 'string' || !/^[a-z][a-z0-9-]{1,39}$/.test(v.why)) return null
    return { why: v.why, how: v.how === 'google' ? 'google' : 'email', at: v.at }
  } catch { return null }
}

/** Member numbers: the account's own number, in the order of joining. The first thousand are the founders. */
export const FOUNDERS = 1000
export const isFounder = (memberNo: number | null | undefined): boolean => !!memberNo && memberNo >= 1 && memberNo <= FOUNDERS
