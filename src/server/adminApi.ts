/* HTTP edge of the admin panel: the session gate and the registered-readers list.
 * Rules live in ./accounts/adminUsers.ts and ./comments/service.ts. */
import { createServerFn } from '@tanstack/react-start'
import { current, guard, obj } from './http'
import type { AdminUserList } from '../lib/adminTypes'

export type AdminAccess = { access: 'guest' | 'forbidden' | 'admin' }

/** Who may see the admin panel. POST so a shared cache cannot store the answer. */
export const adminGate = createServerFn({ method: 'POST' }).handler(async () =>
  guard(async (s): Promise<AdminAccess> => {
    const u = await current(s)
    if (!u) return { access: 'guest' }
    if (!u.isAdmin) return { access: 'forbidden' }
    return { access: 'admin' }
  }))

export const adminListUsers = createServerFn({ method: 'POST' })
  .validator((d: { search?: string; limit?: number; offset?: number }) => obj<{ search?: string; limit?: number; offset?: number }>(d))
  .handler(async ({ data }) => guard(async (s): Promise<AdminUserList> =>
    s.listRegisteredUsers(await current(s), data)))
