/* The panel's team: who holds which role, what each may do to whom, and the audit log of every change.
 * The rules (docs/accounts.md, "Roles and permissions"):
 * - there is always exactly one super admin, the deployment's bootstrap email; nobody can demote, block, delete or
 *   strip them, and nobody can make a second one (the database refuses it too);
 * - only the super admin gives or takes the admin role and edits an admin's rights;
 * - an admin with users.manage handles moderators, editors and readers, and can hand out only rights they hold;
 * - nobody changes their own role. */
import { realEmail } from '../../lib/accountEmail'
import { AppError } from '../comments/errors'
import { cleanLine, cleanText, normalizeEmail } from '../comments/sanitize'
import type { SessionUser } from '../comments/service'
import type { CommentsConfig } from '../comments/config'
import type { AuditEntry, StaffRow, Storage, User } from '../comments/storage/types'
import { SuperAdminProtected } from '../comments/storage/staffTypes'
import type { AdminAuditRow, AuditValue, AdminInsights, AdminMay, AdminTeam, AdminUserDetail } from '../../lib/adminTypes'
import {
  ASSIGNABLE_ROLES, PERMISSIONS, ROLE_DEFAULTS, STAFF_ROLES, can, cleanPermissions, isAssignableRole, isFullAdmin,
  type AssignableRole, type Permission, type Staff, type StaffRole,
} from '../../lib/staff'
import { validUsername } from './usernames'
import type { AccountContext } from './context'

const DAY = 86_400_000
const TEHRAN_MS = 12_600_000
function parseDetail(text: string | null): Record<string, AuditValue> | null {
  if (!text) return null
  try { return JSON.parse(text) as Record<string, AuditValue> } catch { return null }
}
const tehranDay = (ms: number) => new Date(ms + TEHRAN_MS).toISOString().slice(0, 10)

/** a member's role from the deployment's emails and the panel's row; the bootstrap email always wins */
export function resolveStaff(email: string, row: StaffRow | null, config: Pick<CommentsConfig, 'adminEmails' | 'superAdminEmail'>): Staff | null {
  if (config.superAdminEmail && email === config.superAdminEmail) return { role: 'super_admin', permissions: [...PERMISSIONS], source: 'bootstrap' }
  if (row && row.role !== 'super_admin') {
    if (row.role === 'user') return null
    return { role: row.role, permissions: cleanPermissions(row.permissions), source: 'panel' }
  }
  if (config.adminEmails.has(email)) return { role: 'admin', permissions: [...ROLE_DEFAULTS.admin], source: 'env' }
  return null
}

/** the one check every admin service uses: signed in, and holding this right */
export function needPermission(user: SessionUser | null, permission: Permission): SessionUser {
  if (!user) throw new AppError('unauthorized')
  if (!can(user.staff, permission)) throw new AppError('forbidden')
  return user
}

/** may `actor` act on `target` at all (their profile, block, role)? Never on the super admin, never on an admin unless
 * the actor is the super admin, and only with users.manage. Acting on oneself is a profile edit, not this. */
export function mayManage(actor: Staff | null, target: Staff | null): boolean {
  if (!actor || !can(actor, 'users.manage')) return false
  if (target?.role === 'super_admin') return false
  if (isFullAdmin(target)) return actor.role === 'super_admin'
  return actor.role === 'super_admin' || isFullAdmin(actor)
}

/** what `actor` may do to `target`, for the panel to show and for the writes to check */
export function mayFor(actor: SessionUser, targetId: number, target: Staff | null): AdminMay {
  const self = actor.id === targetId
  const manage = mayManage(actor.staff, target)
  const superActor = actor.staff?.role === 'super_admin'
  const roles: (AssignableRole | 'user')[] = !manage || self ? [] : superActor ? [...ASSIGNABLE_ROLES, 'user'] : ['moderator', 'editor', 'user']
  const permissions = superActor ? [...PERMISSIONS] : PERMISSIONS.filter((p) => can(actor.staff, p))
  return {
    edit: manage || (self && !!actor.staff),
    email: superActor && (self || manage),
    block: manage && !self,
    roles,
    permissions: roles.length ? permissions : [],
  }
}

/** the session's view of the team: resolves a reader's role and keeps the bootstrap email crowned in the database */
export function staffResolver(db: Storage, config: CommentsConfig, now: () => number) {
  return async function staffOf(u: Pick<User, 'id' | 'email'>): Promise<Staff | null> {
    const row = await db.staff.get(u.id)
    const staff = resolveStaff(u.email, row, config)
    if (staff?.role === 'super_admin' && row?.role !== 'super_admin') {
      await db.staff.crown(u.id, now())
      await db.staff.audit({ actorId: null, targetId: u.id, action: 'role.crown', detail: JSON.stringify({ from: row?.role ?? null }), at: now() })
    }
    return staff
  }
}

export function staffService(ctx: AccountContext) {
  const { db, config, now, limits: L } = ctx
  const staffOf = staffResolver(db, config, now)
  const nameOf = (u: User | undefined) => (u ? u.displayName || u.username || realEmail(u.email) || String(u.id) : '')

  async function auditRows(entries: AuditEntry[]): Promise<AdminAuditRow[]> {
    const ids = [...new Set(entries.flatMap((e) => [e.actorId, e.targetId]).filter((x): x is number => x != null))]
    const people = new Map((await db.users.findByIds(ids)).map((u) => [u.id, u]))
    const who = (id: number | null) => (id != null && people.has(id) ? { id, name: nameOf(people.get(id)) } : null)
    return entries.map((e) => {
      return { id: e.id, at: e.at, action: e.action, actor: who(e.actorId), target: who(e.targetId), detail: parseDetail(e.detail) }
    })
  }

  async function targetOf(rawId: unknown): Promise<{ user: User; staff: Staff | null }> {
    const id = Number(rawId)
    if (!Number.isInteger(id) || id <= 0) throw new AppError('invalid_input')
    const user = await db.users.findById(id)
    if (!user) throw new AppError('not_found')
    return { user, staff: await staffOf(user) }
  }

  async function queueCounts() {
    const c = await db.comments.countByStatus()
    return { pending: c.pending ?? 0, approved: c.approved ?? 0, rejected: c.rejected ?? 0 }
  }

  const log = (actor: SessionUser, targetId: number, action: string, detail: Record<string, AuditValue>) =>
    db.staff.audit({ actorId: actor.id, targetId, action, detail: JSON.stringify(detail), at: now() })

  return {
    staffOf,

    async adminUserDetail(viewer: SessionUser | null, rawId: unknown): Promise<AdminUserDetail> {
      const me = needPermission(viewer, 'users.view')
      const { user, staff } = await targetOf(rawId)
      const [comments, approved, pending, reading, follows, sessions, audit] = await Promise.all([
        db.comments.countByUser(user.id), db.comments.countByUser(user.id, 'approved'), db.comments.countByUser(user.id, 'pending'),
        db.reading.count(user.id), db.follows.counts(user.id), db.sessions.listForUser(user.id),
        db.staff.auditLog({ targetId: user.id, limit: 30 }),
      ])
      const t = now()
      const live = sessions.filter((s) => s.expiresAt > t).sort((a, b) => b.lastSeenAt - a.lastSeenAt)
      return {
        user: {
          id: user.id, email: realEmail(user.email), displayName: user.displayName, username: user.username, bio: user.bio, blocked: user.blocked,
          profilePublic: user.profilePublic, createdAt: user.createdAt, emailVerifiedAt: user.emailVerifiedAt, lastLoginAt: user.lastLoginAt,
          hasPassword: !!user.passwordHash, avatar: user.avatar,
        },
        staff,
        counts: { comments, approved, pending, started: reading.started, completed: reading.completed, followers: follows.followers, following: follows.following, sessions: live.length },
        sessions: live.slice(0, 8).map((s) => ({ method: String(s.authMethod), createdAt: s.createdAt, lastSeenAt: s.lastSeenAt, device: s.userAgent })),
        audit: await auditRows(audit),
        may: mayFor(me, user.id, staff),
      }
    },

    async adminUpdateUser(viewer: SessionUser | null, rawId: unknown, p: { displayName?: unknown; username?: unknown; bio?: unknown; email?: unknown; profilePublic?: unknown; blocked?: unknown }) {
      const me = needPermission(viewer, 'users.view')
      const { user, staff } = await targetOf(rawId)
      const may = mayFor(me, user.id, staff)
      if (!may.edit) throw new AppError('forbidden')
      const patch: { displayName?: string | null; username?: string; bio?: string | null; profilePublic?: boolean } = {}
      const changed: Record<string, AuditValue> = {}
      if (p.displayName !== undefined) {
        const n = cleanLine(p.displayName, L.nameMax)
        if (!n) throw new AppError('invalid_name')
        if (n !== user.displayName) { patch.displayName = n; changed.displayName = n }
      }
      if (p.username !== undefined) {
        const n = validUsername(p.username)
        if (!n) throw new AppError('invalid_username')
        if (n !== user.username) {
          const holder = await db.users.findByUsername(n)
          if (holder && holder.id !== user.id) throw new AppError('username_taken')
          patch.username = n; changed.username = n
        }
      }
      if (p.bio !== undefined) {
        const b = cleanText(p.bio, L.bioMax + 1)
        if (b.length > L.bioMax) throw new AppError('too_long', { max: L.bioMax })
        if ((b || null) !== user.bio) { patch.bio = b || null; changed.bio = true }
      }
      if (p.profilePublic !== undefined && !!p.profilePublic !== user.profilePublic) { patch.profilePublic = !!p.profilePublic; changed.profilePublic = !!p.profilePublic }
      let email: string | null = null
      if (p.email !== undefined) {
        if (!may.email) throw new AppError('forbidden')
        email = normalizeEmail(p.email)
        if (!email) throw new AppError('invalid_email')
        if (email === user.email) email = null
        // the bootstrap email is the super admin: moving it would hand the role to someone else
        else if (staff?.role === 'super_admin' || email === config.superAdminEmail) throw new AppError('forbidden')
      }
      let blocked: boolean | null = null
      if (p.blocked !== undefined && !!p.blocked !== user.blocked) {
        if (!may.block) throw new AppError('forbidden')
        blocked = !!p.blocked
      }
      if (Object.keys(patch).length && !(await db.users.updateProfile(user.id, patch))) throw new AppError('username_taken')
      if (email) {
        if (!(await db.users.setEmail(user.id, email))) throw new AppError('duplicate')
        // a changed address signs the reader out everywhere, so no session outlives the old one
        await db.sessions.deleteForUser(user.id)
        changed.email = true
      }
      if (blocked != null) {
        await db.users.setBlocked(user.id, blocked)
        if (blocked) await db.sessions.deleteForUser(user.id)
        changed.blocked = blocked
      }
      if (Object.keys(changed).length) await log(me, user.id, 'user.update', changed)
      return { changed: Object.keys(changed) }
    },

    async adminSetRole(viewer: SessionUser | null, rawId: unknown, rawRole: unknown, rawPermissions?: unknown) {
      const me = needPermission(viewer, 'users.manage')
      if (rawRole === 'super_admin') throw new AppError('forbidden')
      const role = rawRole === 'user' || rawRole == null ? 'user' : isAssignableRole(rawRole) ? rawRole : null
      if (!role) throw new AppError('invalid_input')
      const { user, staff } = await targetOf(rawId)
      const may = mayFor(me, user.id, staff)
      if (!may.roles.includes(role)) throw new AppError('forbidden')
      const permissions = role === 'user' ? [] : Array.isArray(rawPermissions) ? cleanPermissions(rawPermissions) : [...ROLE_DEFAULTS[role]]
      if (permissions.some((x) => !may.permissions.includes(x))) throw new AppError('forbidden')
      const t = now()
      const row = await db.staff.get(user.id)
      try {
        // taking a role back from a reader with no ADMIN_EMAILS entry leaves no row; from a listed one it leaves `user`
        if (role === 'user' && !config.adminEmails.has(user.email)) await db.staff.remove(user.id)
        else await db.staff.put({ userId: user.id, role, permissions, grantedBy: me.id, grantedAt: row?.grantedAt ?? t, updatedAt: t })
      } catch (e) {
        if (e instanceof SuperAdminProtected) throw new AppError('forbidden')
        throw e
      }
      await log(me, user.id, 'role.set', { from: staff?.role ?? null, to: role === 'user' ? null : role, permissions })
      return { staff: await staffOf(user) }
    },

    async adminTeam(viewer: SessionUser | null): Promise<AdminTeam> {
      const me = needPermission(viewer, 'users.view')
      const rows = await db.staff.list()
      const listed = await Promise.all([...config.adminEmails].map((e) => db.users.findByEmail(e)))
      const ids = [...new Set([...rows.map((r) => r.userId), ...listed.flatMap((u) => (u ? [u.id] : []))])]
      const users = await db.users.findByIds(ids)
      const byId = new Map(users.map((u) => [u.id, u]))
      const rowOf = new Map(rows.map((r) => [r.userId, r]))
      const members = []
      for (const u of users) {
        const staff = await staffOf(u)
        if (!staff) continue
        const row = rowOf.get(u.id)
        const by = row?.grantedBy != null ? byId.get(row.grantedBy) ?? (await db.users.findById(row.grantedBy)) ?? undefined : undefined
        const sessions = await db.sessions.listForUser(u.id)
        members.push({
          id: u.id, email: realEmail(u.email), displayName: u.displayName, username: u.username, role: staff.role, permissions: staff.permissions, source: staff.source,
          grantedAt: row?.grantedAt ?? null, grantedBy: by ? nameOf(by) : null,
          lastSeenAt: sessions.reduce<number | null>((a, s) => (a == null || s.lastSeenAt > a ? s.lastSeenAt : a), null),
          may: mayFor(me, u.id, staff),
        })
      }
      const rank = (r: StaffRole) => STAFF_ROLES.indexOf(r)
      members.sort((a, b) => rank(a.role) - rank(b.role) || (a.grantedAt ?? 0) - (b.grantedAt ?? 0) || a.id - b.id)
      return {
        members,
        viewer: { id: me.id, role: me.staff!.role, permissions: me.staff!.permissions },
        superPending: !members.some((m) => m.role === 'super_admin'),
      }
    },

    async adminAudit(viewer: SessionUser | null, q: { before?: unknown; target?: unknown } = {}) {
      needPermission(viewer, 'system.view')
      const before = Number(q.before) > 0 ? Math.floor(Number(q.before)) : undefined
      const targetId = Number(q.target) > 0 ? Math.floor(Number(q.target)) : undefined
      return { items: await auditRows(await db.staff.auditLog({ before, targetId, limit: 50 })) }
    },

    async adminInsights(viewer: SessionUser | null, q: { days?: unknown } = {}): Promise<AdminInsights> {
      const me = needPermission(viewer, 'analytics.view')
      const days = [7, 30, 90, 365].includes(Number(q.days)) ? Number(q.days) : 30
      const t = now()
      const start = Date.parse(`${tehranDay(t - (days - 1) * DAY)}T00:00:00Z`) - TEHRAN_MS
      const [byDay, users, verified, blocked, period, previous, rows] = await Promise.all([
        db.staff.signupsByDay(start), db.users.countForAdmin(), db.users.countForAdmin({ status: 'verified' }), db.users.countForAdmin({ status: 'blocked' }),
        db.users.countForAdmin({ createdSince: start }), db.users.countForAdmin({ createdSince: start - days * DAY }), db.staff.list(),
      ])
      const got = new Map(byDay.map((d) => [d.day, d]))
      const signups = Array.from({ length: days }, (_, i) => {
        const day = tehranDay(start + TEHRAN_MS + i * DAY)
        return got.get(day) ?? { day, signups: 0, verified: 0 }
      })
      const roles: Record<StaffRole, number> = { super_admin: 0, admin: 0, moderator: 0, editor: 0 }
      const panelIds = new Set<number>()
      for (const r of rows) if (r.role !== 'user') { roles[r.role]++; panelIds.add(r.userId) }
      // listed admins without a panel row count as admins; the bootstrap email counts once as the super admin
      for (const e of config.adminEmails) {
        const u = await db.users.findByEmail(e)
        if (!u || panelIds.has(u.id)) continue
        const s = resolveStaff(u.email, rows.find((r) => r.userId === u.id) ?? null, config)
        if (s) roles[s.role]++
      }
      const showQueue = can(me.staff, 'moderation.manage')
      const showSystem = can(me.staff, 'system.view')
      return {
        days, signups,
        totals: { users, verified, blocked, staff: Object.values(roles).reduce((a, b) => a + b, 0), period, previous: previous - period },
        roles,
        queue: showQueue ? await queueCounts() : null,
        tables: showSystem ? await db.staff.tableWeights() : null,
        audit: showSystem ? await auditRows(await db.staff.auditLog({ limit: 8 })) : null,
      }
    },
  }
}
