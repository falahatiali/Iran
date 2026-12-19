/** Shapes shared by the admin panel (server and browser). No secrets belong here. */
import type { AssignableRole, Permission, Staff, StaffRole, StaffSource } from './staff'
export type SignInMethod = 'code' | 'password' | 'link'

export interface AdminRegisteredUser {
  id: number
  /** null: no email yet (a Telegram sign-in) */
  email: string | null
  displayName: string | null
  username: string | null
  blocked: boolean
  createdAt: number
  lastLoginAt: number | null
  emailVerifiedAt: number | null
  lastSeenAt: number | null
  lastAuthMethod: string | null
  isAdmin: boolean
  /** the member's panel role, or null for a reader */
  role: StaffRole | null
}

export interface AdminUserStats {
  total: number
  today: number
  last7d: number
  last30d: number
}

export interface AdminUserList {
  items: AdminRegisteredUser[]
  /** rows matching the current search (for pagination) */
  total: number
  limit: number
  offset: number
  /** unfiltered counts for the whole site */
  stats: AdminUserStats
}

export type AdminUserStatus = 'blocked' | 'verified' | 'unverified'

/** one line of the audit log, with names instead of ids */
export interface AdminAuditRow {
  id: number
  at: number
  action: string
  actor: { id: number; name: string } | null
  target: { id: number; name: string } | null
  detail: Record<string, AuditValue> | null
}
export type AuditValue = string | number | boolean | null | string[]

/** what the viewer may do to one reader; the server checks the same rules again on every write */
export interface AdminMay {
  edit: boolean
  email: boolean
  block: boolean
  /** roles the viewer can give this reader (`user` takes a role back) */
  roles: (AssignableRole | 'user')[]
  /** the rights the viewer can hand out */
  permissions: Permission[]
}

export interface AdminUserDetail {
  user: {
    id: number; email: string | null; displayName: string | null; username: string | null; bio: string | null; blocked: boolean
    profilePublic: boolean; createdAt: number; emailVerifiedAt: number | null; lastLoginAt: number | null; hasPassword: boolean
    avatar: string | null
  }
  staff: Staff | null
  counts: { comments: number; approved: number; pending: number; started: number; completed: number; followers: number; following: number; sessions: number }
  sessions: { method: string; createdAt: number; lastSeenAt: number; device: string | null }[]
  audit: AdminAuditRow[]
  may: AdminMay
}

export interface AdminTeamMember {
  id: number
  email: string | null
  displayName: string | null
  username: string | null
  role: StaffRole
  permissions: Permission[]
  source: StaffSource
  grantedAt: number | null
  grantedBy: string | null
  lastSeenAt: number | null
  may: AdminMay
}

export interface AdminTeam {
  members: AdminTeamMember[]
  viewer: { id: number; role: StaffRole; permissions: Permission[] }
  /** the bootstrap email has no account yet: the super admin appears once they sign in */
  superPending: boolean
}

export interface AdminInsights {
  days: number
  /** one entry per Tehran day of the period, oldest first, empty days included */
  signups: { day: string; signups: number; verified: number }[]
  totals: { users: number; verified: number; blocked: number; staff: number; period: number; previous: number }
  roles: Record<StaffRole, number>
  /** present for moderation.manage */
  queue: { pending: number; approved: number; rejected: number } | null
  /** present for system.view */
  tables: { name: string; rows: number; bytes: number | null }[] | null
  audit: AdminAuditRow[] | null
}
