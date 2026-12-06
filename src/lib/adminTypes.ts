/** Shapes shared by the admin users list (server and browser). No secrets belong here. */
export type SignInMethod = 'code' | 'password' | 'link'

export interface AdminRegisteredUser {
  id: number
  email: string
  displayName: string | null
  username: string | null
  blocked: boolean
  createdAt: number
  lastLoginAt: number | null
  emailVerifiedAt: number | null
  lastSeenAt: number | null
  lastAuthMethod: string | null
  isAdmin: boolean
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
