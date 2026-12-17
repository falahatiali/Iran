/* HTTP edge of the admin panel: the session gate, the readers, the team and its rights, and the dashboard's counts.
 * Rules live in ./accounts/adminUsers.ts, ./accounts/staff.ts and ./comments/service.ts. */
import { createServerFn } from '@tanstack/react-start'
import { checkCsrf, current, guard, obj } from './http'
import type { AdminInsights, AdminTeam, AdminUserDetail, AdminUserList, AdminUserStatus } from '../lib/adminTypes'
import type { Staff } from '../lib/staff'

export type AdminAccess = { access: 'guest' | 'forbidden' | 'admin'; staff?: Staff | null }

/** Who may see the admin panel: any member of the team. POST so a shared cache cannot store the answer. */
export const adminGate = createServerFn({ method: 'POST' }).handler(async () =>
  guard(async (s): Promise<AdminAccess> => {
    const u = await current(s)
    if (!u) return { access: 'guest' }
    if (!u.staff || u.blocked) return { access: 'forbidden' }
    return { access: 'admin', staff: u.staff }
  }))

type ListQuery = { search?: string; status?: AdminUserStatus; limit?: number; offset?: number }
export const adminListUsers = createServerFn({ method: 'POST' })
  .validator((d: ListQuery) => obj<ListQuery>(d))
  .handler(async ({ data }) => guard(async (s): Promise<AdminUserList> =>
    s.listRegisteredUsers(await current(s), data)))

export const adminUserDetail = createServerFn({ method: 'POST' })
  .validator((d: { id: number }) => obj<{ id: number }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<AdminUserDetail> => s.adminUserDetail(await current(s), data.id)))

type UserPatch = { id: number; displayName?: string; username?: string; bio?: string; email?: string; profilePublic?: boolean; blocked?: boolean }
export const adminUpdateUser = createServerFn({ method: 'POST' })
  .validator((d: UserPatch) => obj<UserPatch>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    const { id, ...patch } = data
    return s.adminUpdateUser(await current(s), id, patch)
  }))

type RoleChange = { id: number; role: string; permissions?: string[] }
export const adminSetRole = createServerFn({ method: 'POST' })
  .validator((d: RoleChange) => obj<RoleChange>(d))
  .handler(async ({ data }) => guard(async (s) => {
    checkCsrf()
    return s.adminSetRole(await current(s), data.id, data.role, data.permissions)
  }))

export const adminTeam = createServerFn({ method: 'POST' })
  .handler(async () => guard(async (s): Promise<AdminTeam> => s.adminTeam(await current(s))))

export const adminAudit = createServerFn({ method: 'POST' })
  .validator((d: { before?: number; target?: number }) => obj<{ before?: number; target?: number }>(d))
  .handler(async ({ data }) => guard(async (s) => s.adminAudit(await current(s), data)))

export const adminInsights = createServerFn({ method: 'POST' })
  .validator((d: { days?: number }) => obj<{ days?: number }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<AdminInsights> => s.adminInsights(await current(s), data)))
