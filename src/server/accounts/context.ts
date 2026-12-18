/* What the account and library services receive from the comments service that composes them. */
import type { Storage, User } from '../comments/storage/types'
import type { Mailer } from '../comments/mailer'
import type { CommentsConfig } from '../comments/config'
import type { RateLimiter } from '../comments/rateLimit'
import type { LIMITS, RequestFacts } from '../comments/service'

export type MailBody = { subject: string; text: string; html: string }

export interface AccountContext {
  db: Storage
  mailer: Mailer
  config: CommentsConfig
  now: () => number
  rl: RateLimiter
  ipKey: (ip: string) => string
  startSession: (user: User, method: 'code' | 'password' | 'link' | 'google' | 'telegram' | 'github', req: RequestFacts) => Promise<{ token: string; expiresAt: number; persistent: boolean }>
  /** best effort: a notice must not fail the request */
  notify: (to: string, mail: MailBody) => Promise<void>
  /** the request depends on this mail */
  sendOrFail: (to: string, mail: MailBody) => Promise<void>
  limits: typeof LIMITS
}
