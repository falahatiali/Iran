/* The panel's team: one row per member with a role given in the panel (or taken back), the audit log of every
 * change an admin makes to a reader or to the team, and the counts the admin dashboard draws. Rules live in
 * server/accounts/staff.ts; the database itself also refuses a second super admin and any change to the one. */
import type { Permission, StaffRole } from '../../../lib/staff'

/** `user` is a role taken back: it outranks the ADMIN_EMAILS list, so an admin from the list can be demoted too */
export type StoredRole = StaffRole | 'user'

export interface StaffRow {
  userId: number
  role: StoredRole
  permissions: Permission[]
  grantedBy: number | null
  grantedAt: number
  updatedAt: number
}

export interface AuditEntry {
  id: number
  actorId: number | null
  targetId: number | null
  action: string
  /** JSON of what changed (never a secret) */
  detail: string | null
  at: number
}
export type NewAuditEntry = Omit<AuditEntry, 'id'>

export interface SignupDay { day: string; signups: number; verified: number }
export interface TableWeight { name: string; rows: number; bytes: number | null }

/** thrown by every adapter when a write would touch the super admin's row or make a second one */
export class SuperAdminProtected extends Error {
  constructor() { super('super_admin_protected') }
}

export interface StaffRepository {
  get(userId: number): Promise<StaffRow | null>
  getMany(userIds: number[]): Promise<Map<number, StaffRow>>
  /** every row, the super admin first, then by role and time */
  list(): Promise<StaffRow[]>
  superAdmin(): Promise<StaffRow | null>
  /** gives a role other than super admin; throws SuperAdminProtected for the super admin's own row or role */
  put(row: StaffRow): Promise<void>
  /** throws SuperAdminProtected for the super admin's row */
  remove(userId: number): Promise<boolean>
  /** makes `userId` the one super admin; the role moves when someone else held it (a new bootstrap email) */
  crown(userId: number, at: number): Promise<void>

  audit(e: NewAuditEntry): Promise<void>
  /** newest first; `before` is the id of the last entry of the page before */
  auditLog(q: { targetId?: number; before?: number; limit: number }): Promise<AuditEntry[]>

  /** sign-ups per Tehran day since `since`, oldest first, days without sign-ups left out */
  signupsByDay(since: number): Promise<SignupDay[]>
  /** rows (and bytes when the engine can say) of every table of the readers' database, heaviest first */
  tableWeights(): Promise<TableWeight[]>
}
