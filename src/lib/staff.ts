/* Who runs the panel, and what each of them may do. Shared by the server (which decides) and the panel (which only
 * hides what the server would refuse anyway). There is always exactly one super admin: the bootstrap email of the
 * deployment (SUPER_ADMIN_EMAIL, or else the first address of ADMIN_EMAILS). No screen and no request can make a
 * second one, demote, block or delete the one there is. */

/** every role a member of the team can hold, highest first */
export const STAFF_ROLES = ['super_admin', 'admin', 'moderator', 'editor'] as const
export type StaffRole = (typeof STAFF_ROLES)[number]

/** the roles the panel can hand out: never `super_admin` */
export const ASSIGNABLE_ROLES = ['admin', 'moderator', 'editor'] as const
export type AssignableRole = (typeof ASSIGNABLE_ROLES)[number]

/** the granular rights, one per kind of work in the panel */
export const PERMISSIONS = ['analytics.view', 'users.view', 'users.manage', 'moderation.manage', 'content.manage', 'system.view'] as const
export type Permission = (typeof PERMISSIONS)[number]

/** where a member's role comes from: the deployment's bootstrap email, the ADMIN_EMAILS list, or the panel */
export type StaffSource = 'bootstrap' | 'env' | 'panel'

export interface Staff {
  role: StaffRole
  permissions: Permission[]
  source: StaffSource
}

export const ROLE_DEFAULTS: Record<StaffRole, readonly Permission[]> = {
  super_admin: PERMISSIONS,
  admin: PERMISSIONS,
  moderator: ['users.view', 'moderation.manage'],
  editor: ['analytics.view', 'content.manage'],
}

export const ROLE_LABEL: Record<StaffRole, string> = {
  super_admin: 'مدیر ارشد',
  admin: 'مدیر',
  moderator: 'ناظر',
  editor: 'ویراستار',
}

export const ROLE_HINT: Record<StaffRole, string> = {
  super_admin: 'همیشه یک نفر؛ نقش و دسترسی‌اش را کسی نمی‌تواند بگیرد.',
  admin: 'همهٔ کارهای پنل؛ فقط مدیر ارشد می‌تواند آن را بدهد یا بگیرد.',
  moderator: 'بررسی نظرها، گزارش‌های انجمن و درخواست‌ها.',
  editor: 'محتوا، پیشنهادهای اصلاح و گنج‌نامه، با دیدن آمار.',
}

export const PERMISSION_LABEL: Record<Permission, string> = {
  'analytics.view': 'دیدن آمار و گزارش‌ها',
  'users.view': 'دیدن کاربران',
  'users.manage': 'ویرایش کاربران و نقش‌های پایین‌تر',
  'moderation.manage': 'بررسی نظرها و گزارش‌ها',
  'content.manage': 'محتوا و پیشنهادهای اصلاح',
  'system.view': 'سلامت سامانه و دفتر رویدادها',
}

export const isPermission = (x: unknown): x is Permission => typeof x === 'string' && (PERMISSIONS as readonly string[]).includes(x)
export const isAssignableRole = (x: unknown): x is AssignableRole => typeof x === 'string' && (ASSIGNABLE_ROLES as readonly string[]).includes(x)

/** the super admin can do everything; everyone else only what is on their list */
export function can(staff: Staff | null | undefined, permission: Permission): boolean {
  if (!staff) return false
  return staff.role === 'super_admin' || staff.permissions.includes(permission)
}

/** a full admin writes as the site (comments go up without review, badges): the super admin and the admins */
export const isFullAdmin = (staff: Staff | null | undefined): boolean => staff?.role === 'super_admin' || staff?.role === 'admin'

/** the rights of a role, in the order of PERMISSIONS, keeping only real ones */
export function cleanPermissions(list: readonly unknown[]): Permission[] {
  const wanted = new Set(list.filter(isPermission))
  return PERMISSIONS.filter((p) => wanted.has(p))
}
