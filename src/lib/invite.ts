/* «دعوت دوستان»: every member has a link, /invite/<member number>. A friend who opens it and then makes an account
 * counts for the member who invited them, once their address is proven. Three friends earn the badge «میزبان».
 * The browser remembers the link for a while (`INVITE_KEY`), so the friend may look around before signing up. */

export const INVITE = {
  /** friends for the badge «میزبان» */
  hostAt: 3,
  /** how long a browser remembers an opened invitation */
  keepDays: 30,
  /** only an account this young can still be counted as invited */
  claimDays: 7,
} as const
export const INVITE_KEY = 'ih.invite'
const DAY = 86_400_000

export interface InvitePending { no: number; at: number }
export const invitePath = (memberNo: number) => `/invite/${memberNo}`
export const memberNoOf = (raw: unknown): number | null => {
  const n = typeof raw === 'number' ? raw : typeof raw === 'string' && /^[1-9]\d{0,8}$/.test(raw) ? Number(raw) : NaN
  return Number.isInteger(n) && n > 0 ? n : null
}

/** the invitation this browser still remembers, or null (unreadable, or too old) */
export function parseInvite(raw: string | null, now: number): InvitePending | null {
  try {
    const v = JSON.parse(raw ?? 'null') as Partial<InvitePending> | null
    const no = memberNoOf(v?.no)
    return no && typeof v?.at === 'number' && v.at <= now && now - v.at < INVITE.keepDays * DAY ? { no, at: v.at } : null
  } catch { return null }
}

/** may this account still be counted as someone's guest? */
export const mayClaim = (accountCreatedAt: number, now: number) => now - accountCreatedAt < INVITE.claimDays * DAY
export const isHost = (friends: number | null | undefined) => (friends ?? 0) >= INVITE.hostAt
