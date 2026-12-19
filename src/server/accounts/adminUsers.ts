/* The registered-readers list for the admin panel, with each reader's panel role (server/accounts/staff.ts). */
import type { SessionUser } from '../comments/service'
import type { AdminUserList, AdminUserStatus } from '../../lib/adminTypes'
import { isFullAdmin } from '../../lib/staff'
import { needPermission, resolveStaff } from './staff'
import type { AccountContext } from './context'

const DAY = 86_400_000
const PAGE = 25
const PAGE_MAX = 100
const SEARCH_MAX = 80
export const ADMIN_TIMEZONE = 'Asia/Tehran'

/** Midnight of the calendar day that `now` falls on in `timeZone`, as a UTC epoch. */
export function startOfDayInZone(now: number, timeZone: string): number {
  const parts = new Intl.DateTimeFormat('en-US', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(new Date(now))
  const g = (t: Intl.DateTimeFormatPartTypes) => Number(parts.find((p) => p.type === t)?.value)
  const guess = Date.UTC(g('year'), g('month') - 1, g('day'))
  const local = new Intl.DateTimeFormat('en-US', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(guess))
  const n = (t: Intl.DateTimeFormatPartTypes) => Number(local.find((p) => p.type === t)?.value)
  return guess - (Date.UTC(n('year'), n('month') - 1, n('day'), n('hour'), n('minute'), n('second')) - guess)
}

export function adminUsers(ctx: AccountContext) {
  const { db, config, now } = ctx
  const STATUSES: AdminUserStatus[] = ['blocked', 'verified', 'unverified']

  return {
    async listRegisteredUsers(user: SessionUser | null, q: { search?: unknown; status?: unknown; limit?: unknown; offset?: unknown } = {}): Promise<AdminUserList> {
      needPermission(user, 'users.view')
      const status = STATUSES.find((s) => s === q.status)
      const search = typeof q.search === 'string' ? q.search.trim().slice(0, SEARCH_MAX) : ''
      const limit = Math.min(PAGE_MAX, Math.max(1, Number(q.limit) || PAGE))
      const offset = Math.max(0, Math.floor(Number(q.offset) || 0))
      const t = now()
      const today = startOfDayInZone(t, ADMIN_TIMEZONE)
      const filter = search || undefined
      const narrowed = !!filter || !!status
      const [items, matched, all, todayCount, last7d, last30d] = await Promise.all([
        db.users.listForAdmin({ search: filter, status, limit, offset }),
        db.users.countForAdmin({ search: filter, status }),
        narrowed ? db.users.countForAdmin() : Promise.resolve(null),
        db.users.countForAdmin({ createdSince: today }),
        db.users.countForAdmin({ createdSince: t - 7 * DAY }),
        db.users.countForAdmin({ createdSince: t - 30 * DAY }),
      ])
      const rows = await db.staff.getMany(items.map((r) => r.id))
      return {
        items: items.map((row) => {
          const staff = resolveStaff(row.email ?? '', rows.get(row.id) ?? null, config)
          return { ...row, isAdmin: isFullAdmin(staff), role: staff?.role ?? null }
        }),
        total: matched, limit, offset,
        stats: { total: all ?? matched, today: todayCount, last7d, last30d },
      }
    },
  }
}
