/* «پروندهٔ هفته»: one piece a week. A member reads it from its day of release; seven days later it opens to
 * everyone (and to search engines). The words themselves live on the server (server/weekly/pieces.ts) and are sent
 * only to a reader who may read them, so the wait is real. The admin can switch the wait off (door `weekly-early`
 * in lib/gates.ts): then every released piece is open to all. */

export const WEEKLY_EARLY_DAYS = 7
const DAY = 86_400_000

export interface WeeklySource { label: string; url?: string }
export interface WeeklySection { title: string; paras: readonly string[] }
export interface WeeklyPiece {
  slug: string
  /** the day members may read it, as YYYY-MM-DD in Tehran */
  release: string
  kicker: string
  title: string
  /** two or three sentences everyone sees */
  lead: string
  sections: readonly WeeklySection[]
  sources: readonly WeeklySource[]
  /** pages of the site to go on with */
  more: readonly { href: string; label: string }[]
}

export type WeeklyState = 'scheduled' | 'early' | 'public'
/** what everyone may know of a piece */
export interface WeeklyCard { slug: string; kicker: string; title: string; lead: string; release: string; state: Exclude<WeeklyState, 'scheduled'>; /** when it opens to everyone (ms) */ publicAt: number; minutes: number }
export interface WeeklyBody { sections: readonly WeeklySection[]; sources: readonly WeeklySource[]; more: readonly { href: string; label: string }[] }

export const WEEKLY_SLUG = /^[a-z0-9]+(?:-[a-z0-9]+){0,7}$/
/** midnight in Tehran (UTC+3:30, no daylight time since 2022) at the start of that day */
export const releaseAt = (release: string): number => Date.parse(`${release}T00:00:00+03:30`)
export const publicAt = (release: string): number => releaseAt(release) + WEEKLY_EARLY_DAYS * DAY

export function weeklyState(release: string, now: number, earlyOn: boolean): WeeklyState {
  if (now < releaseAt(release)) return 'scheduled'
  return earlyOn && now < publicAt(release) ? 'early' : 'public'
}

/** whole days left until a piece opens to everyone, at least 1 while it is still early */
export const daysUntilPublic = (at: number, now: number): number => Math.max(1, Math.ceil((at - now) / DAY))

/** an unhurried reading, in minutes */
export const readingMinutes = (p: Pick<WeeklyPiece, 'sections'>): number => Math.max(1, Math.round(p.sections.flatMap((s) => s.paras).join(' ').split(/\s+/).length / 180))

export const weeklyPath = (slug: string) => `/weekly/${slug}`

/* «رأی اعضا»: members choose what the next piece is about. One open poll at a time (server/weekly/pieces.ts);
 * everyone sees the count, only a member votes, and a vote can be changed while the poll is open. */
export interface WeeklyPollOption { id: string; label: string; hint: string }
export interface WeeklyPoll { id: string; question: string; /** the last day to vote, YYYY-MM-DD in Tehran */ until: string; options: readonly WeeklyPollOption[] }
export interface WeeklyPollView { id: string; question: string; open: boolean; closesAt: number; options: (WeeklyPollOption & { votes: number })[]; total: number }
export const POLL_ID = /^[a-z0-9]+(?:-[a-z0-9]+){0,5}$/
/** the end of the last voting day in Tehran */
export const pollClosesAt = (until: string): number => releaseAt(until) + DAY
export const pollOpen = (until: string, now: number): boolean => now < pollClosesAt(until)
/** the share of an option, as a whole percent */
export const pollShare = (votes: number, total: number): number => (total > 0 ? Math.round((votes / total) * 100) : 0)
