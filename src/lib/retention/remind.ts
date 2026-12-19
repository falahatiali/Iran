/* «یادآوری تولد» and «امروز در تاریخ ایران» by email or Telegram, and «یادآوری سالگردها» (the anniversaries of a
 * signed-in reader's followed entries, by email): the shapes the page and the server share. */

export type ReminderKind = 'birthday' | 'daily' | 'anniversary'
/** the reminders anyone can ask for with an address (email double opt-in, or the Mini App); «سالگردها» needs a site
 * account, whose followed list it reads */
export type OptInKind = Exclude<ReminderKind, 'anniversary'>
export type ReminderChannel = 'email' | 'telegram'

/** Which channels this server can send on. Both false: every subscription form stays hidden. */
export interface ReminderOptions {
  email: boolean
  telegram: boolean
  /** the Mini App's direct link, where a reader on the web subscribes by Telegram; null when there is none */
  miniApp: string | null
}

export const NO_REMINDERS: ReminderOptions = { email: false, telegram: false, miniApp: null }

/** What one Telegram user receives, for the Mini App's switches. */
export interface TelegramReminders {
  birthday: { m: number; d: number } | null
  daily: boolean
}

export const isOptInKind = (v: unknown): v is OptInKind => v === 'birthday' || v === 'daily'
export const isReminderKind = (v: unknown): v is ReminderKind => isOptInKind(v) || v === 'anniversary'

/** «یادآوری سالگردها» for the reader on /following: offered when email reminders are on; kept for a signed-in reader */
export interface AnniversaryReminderState { available: boolean; signedIn: boolean; on: boolean; /** signed in, but the account has no email yet */ noEmail?: boolean }

/** A Solar Hijri month and day that exists in some year (Esfand 30 only in leap years). */
export const isJalaliDay = (m: unknown, d: unknown): boolean =>
  Number.isInteger(m) && Number.isInteger(d) && (m as number) >= 1 && (m as number) <= 12 && (d as number) >= 1 && (d as number) <= ((m as number) <= 6 ? 31 : 30)
