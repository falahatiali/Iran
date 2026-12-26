/** Shapes shared by the comments server and the browser. */
export type CommentStatus = 'pending' | 'approved' | 'rejected'

import type { AvatarKey } from './accountTypes'
import type { Staff } from './staff'

export interface Me {
  /** null: the account has no email yet (Telegram sign-in) */
  email: string | null; displayName: string | null; hasPassword: boolean; isAdmin: boolean; username: string | null; avatar: AvatarKey
  /** the reader's panel role and rights, or null (lib/staff.ts) */
  staff: Staff | null
  /** the account's number in the order of joining («عضو شمارهٔ …») */
  memberNo: number
}

export interface PublicComment {
  id: number; anchor: string; quote: string | null; blockText: string | null; parentId: number | null
  body: string; status: CommentStatus; isAdmin: boolean; authorName: string | null; createdAt: number; mine: boolean
  /** set only when the author's profile is public */
  authorUsername: string | null; authorAvatar: AvatarKey
  editedAt: number | null; deleted: boolean; likes: number; liked: boolean
}

export interface AdminComment {
  id: number; path: string; anchor: string; quote: string | null; blockText: string | null
  parentId: number | null; parentBody: string | null; body: string; status: CommentStatus; isAdmin: boolean; locale: string
  createdAt: number; moderatedAt: number | null; authorEmail: string; authorName: string | null; authorBlocked: boolean; userId: number
  editedAt: number | null
}

export type ApiResult<T> = ({ ok: true } & T) | { ok: false; error: string; extra?: Record<string, number | string> }
