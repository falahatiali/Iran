/* What the daily game asks of the page around it. The website and the Telegram Mini App render the same
 * ChistanPage; only these few seams differ (where the archive links go, how a result is shared, what a guess feels like). */
import type { DayResult } from '../../lib/chistan/game'

export type ChistanFeeling = 'wrong' | 'win' | 'lose'

export interface ChistanHost {
  /** the route the archive links open */
  route: '/chistan' | '/tg/chistan'
  /** shares a finished result; resolves true once handled, false to fall back to Web Share or the clipboard */
  share?: (date: string, result: DayResult, streak: number) => boolean | Promise<boolean>
  /** a guess was judged (the Mini App answers with haptics) */
  feel?: (f: ChistanFeeling) => void
  /** the share action, once the game is over (null before), so the host can also offer it natively */
  onShareReady?: (share: (() => void) | null) => void
}

export const WEB_HOST: ChistanHost = { route: '/chistan' }
