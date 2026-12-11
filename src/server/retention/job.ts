/* The sender: once the Tehran clock passes the send hour, every daily subscriber gets the day's event, every
 * subscriber whose birthday is today gets the day's page, and every anniversary subscriber whose followed entries have
 * an anniversary today gets those (key `anniversary:<Solar Hijri date>`; none today, no message). Run it as often as you like, from as many processes as
 * you like: each message is claimed in the database before it is sent (key `daily:<Solar Hijri date>` or
 * `birthday:<Solar Hijri year>`), so a restart, an overlapping run or the second blue/green container never sends it
 * twice. A failed send gives its claim back for the next run; a crash between sending and recording loses at most
 * that one message rather than repeating it (at-most-once). */
import type { RetentionRepository, Subscription } from '../comments/storage/types'
import { dualLabel, tehranToday, toJalali, type YMD } from '../../lib/daily/calendar'
import { isLeapJalali } from '../../data/festivals/calendar'
import { RecipientGone, type Notifier, type Outbound } from './channels'
import { dailyPick } from './content'
import { dayHighlights } from './compare'
import { anniversaryMessage, birthdayMessage, dailyMessage } from './messages'
import type { TokenSigner } from './tokens'
import type { ReminderChannel } from '../../lib/retention/remind'
import type { Anniversary } from '../../lib/following/types'
import { createLogger } from '../log'

const jobLog = createLogger('retention')

export interface JobDeps {
  repo: RetentionRepository
  /** only the channels that are on; a subscription on another channel waits */
  notifiers: Partial<Record<ReminderChannel, Notifier>>
  tokens: TokenSigner
  siteUrl: string
  sendHour: number
  now?: () => number
  /** between two Telegram messages, to stay well inside its ~30 a second */
  sleep?: (ms: number) => Promise<void>
  log?: (line: string) => void
  /** the anniversaries that come round on this Gregorian day for the account with this address: null when there is
   * no such account any more (the subscription is then dropped). Without it, no anniversary messages are sent. */
  anniversaries?: (address: string, today: YMD) => Promise<Anniversary[] | null>
}

/** one subscriber's message, given its unsubscribe link */
type Letter = (unsubscribe: string) => Outbound

export interface RunReport { sent: number; failed: number; dropped: number }

const PAGE = 200
const TELEGRAM_GAP_MS = 50

export function tehranHour(at: number): number {
  return Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Tehran', hour: '2-digit', hourCycle: 'h23' }).format(at))
}

/** Today's birthdays: on 29 Esfand of a common year, those born on 30 Esfand too. */
export function birthdaysOn(j: YMD): { m: number; d: number }[] {
  const days = [{ m: j.m, d: j.d }]
  if (j.m === 12 && j.d === 29 && !isLeapJalali(j.y)) days.push({ m: 12, d: 30 })
  return days
}

const pad = (n: number) => String(n).padStart(2, '0')

export function retentionJob(deps: JobDeps) {
  const now = deps.now ?? Date.now
  const sleep = deps.sleep ?? ((ms: number) => new Promise<void>((r) => setTimeout(r, ms)))
  const log = deps.log ?? ((line: string) => jobLog.info(line))
  const stopLink = (s: Subscription) =>
    `${deps.siteUrl}/remind/stop?t=${deps.tokens.seal({ use: 'unsubscribe', kind: s.kind, channel: s.channel, address: s.address })}`

  /** `letter` is the subscriber's message, or null for nothing to send to this one today */
  async function deliver(subs: AsyncIterable<Subscription>, key: string, letter: (s: Subscription) => Promise<Letter | null>, report: RunReport) {
    for await (const s of subs) {
      const notifier = deps.notifiers[s.channel]
      if (!notifier) continue
      const compose = await letter(s)
      if (!compose || !(await deps.repo.claim(s.id, key, now()))) continue
      try {
        await notifier.send(s.address, compose(stopLink(s)))
        await deps.repo.markSent(s.id, key, now())
        report.sent++
      } catch (e) {
        if (e instanceof RecipientGone) {
          await deps.repo.remove(s.kind, s.channel, s.address)
          report.dropped++
        } else {
          await deps.repo.release(s.id, key)
          report.failed++
          log(`${key} via ${s.channel} failed: ${e instanceof Error ? e.message : String(e)}`)
        }
      }
      if (s.channel === 'telegram') await sleep(TELEGRAM_GAP_MS)
    }
  }

  async function* pages(q: Parameters<RetentionRepository['due']>[0]): AsyncIterable<Subscription> {
    for (let after = 0; ;) {
      const page = await deps.repo.due(q, after, PAGE)
      yield* page
      if (page.length < PAGE) return
      after = page[page.length - 1].id
    }
  }

  return {
    async run(): Promise<RunReport> {
      const report: RunReport = { sent: 0, failed: 0, dropped: 0 }
      const at = now()
      if (tehranHour(at) < deps.sendHour) return report
      const g = tehranToday(new Date(at))
      const j = toJalali(g)
      const date = `${j.y}-${pad(j.m)}-${pad(j.d)}`

      const pick = dailyPick(g)
      if (pick) {
        const label = dualLabel(g)
        await deliver(pages({ kind: 'daily' }), `daily:${date}`, async () => (unsubscribe) => dailyMessage({ siteUrl: deps.siteUrl, pick, label, unsubscribe }), report)
      }
      const day = await dayHighlights(j, j)
      await deliver(pages({ kind: 'birthday', days: birthdaysOn(j) }), `birthday:${j.y}`, async () => (unsubscribe) => birthdayMessage({ siteUrl: deps.siteUrl, day, unsubscribe }), report)
      const lookup = deps.anniversaries
      if (lookup) {
        const label = dualLabel(g)
        await deliver(pages({ kind: 'anniversary' }), `anniversary:${date}`, async (s) => {
          const items = await lookup(s.address, g)
          if (items === null) {
            // the account is gone (deleted, or its address changed): so is what this subscription hung on
            await deps.repo.remove(s.kind, s.channel, s.address)
            report.dropped++
            return null
          }
          return items.length ? (unsubscribe) => anniversaryMessage({ siteUrl: deps.siteUrl, items, label, year: g.y, unsubscribe }) : null
        }, report)
      }
      if (report.sent || report.failed || report.dropped) log(`${date}: sent ${report.sent}, failed ${report.failed}, dropped ${report.dropped}`)
      return report
    },
  }
}
