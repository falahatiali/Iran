/* A reader's own comments: edit (back to moderation), delete (soft when others replied), like, and the list
 * shown in «پنل من». Someone else's comment always looks like a missing one. */
import { AppError } from './errors'
import { cleanText } from './sanitize'
import type { Comment } from './storage/types'
import type { CommentStatus } from '../../lib/commentTypes'
import type { MyComment } from '../../lib/accountTypes'
import type { SessionUser } from './service'
import type { AccountContext } from '../accounts/context'

const HOUR = 3_600_000

export function ownComments(ctx: AccountContext) {
  const { db, now, rl, limits: LIMITS } = ctx
  async function ownComment(user: SessionUser, rawId: unknown): Promise<Comment> {
    const id = Number(rawId)
    const c = Number.isInteger(id) && id > 0 ? await db.comments.findById(id) : null
    // someone else's comment looks exactly like a missing one
    if (!c || c.userId !== user.id || c.deletedAt) throw new AppError('not_found')
    return c
  }

  return {
    /** The author rewrites a comment. A reader's edit goes back to the moderators, like a new comment. */
    async editComment(user: SessionUser | null, rawId: unknown, rawBody: unknown) {
      if (!user) throw new AppError('unauthorized')
      if (user.blocked) throw new AppError('blocked')
      const c = await ownComment(user, rawId)
      const body = cleanText(rawBody, LIMITS.bodyMax + 1)
      if (body.length < LIMITS.bodyMin) throw new AppError('too_short', { min: LIMITS.bodyMin })
      if (body.length > LIMITS.bodyMax) throw new AppError('too_long', { max: LIMITS.bodyMax })
      if ((body.match(/https?:\/\//gi) ?? []).length > 3) throw new AppError('spam')
      if (body === c.body) return { id: c.id, status: c.status, editedAt: c.editedAt }
      if (!user.isAdmin && (await rl.exceeded(`edit:user:${user.id}`, LIMITS.editsPerUserHour, HOUR))) throw new AppError('too_many_requests', { retryAfter: 900 })
      const status: CommentStatus = user.isAdmin ? c.status : 'pending'
      const t = now()
      await db.comments.update(c.id, { body, status, editedAt: t })
      if (!user.isAdmin) await rl.hit(`edit:user:${user.id}`)
      return { id: c.id, status, editedAt: t }
    },

    /** The author removes a comment: gone at once, or only its words when others already replied. */
    async deleteOwnComment(user: SessionUser | null, rawId: unknown) {
      if (!user) throw new AppError('unauthorized')
      const c = await ownComment(user, rawId)
      if (c.parentId == null && (await db.comments.countReplies(c.id)) > 0) {
        await db.comments.softDelete(c.id, now())
        return { id: c.id, removed: 'soft' as const }
      }
      await db.comments.delete(c.id)
      return { id: c.id, removed: 'hard' as const }
    },

    async toggleLike(user: SessionUser | null, rawId: unknown) {
      if (!user) throw new AppError('unauthorized')
      if (user.blocked) throw new AppError('blocked')
      const id = Number(rawId)
      const c = Number.isInteger(id) && id > 0 ? await db.comments.findById(id) : null
      if (!c || c.status !== 'approved' || c.deletedAt) throw new AppError('not_found')
      if (await rl.exceeded(`like:user:${user.id}`, LIMITS.likesPerUserHour, HOUR)) throw new AppError('too_many_requests', { retryAfter: 900 })
      const liked = await db.likes.toggle(id, user.id, now())
      await rl.hit(`like:user:${user.id}`)
      return { id, liked, likes: (await db.likes.counts([id])).get(id) ?? 0 }
    },

    async myComments(user: SessionUser | null, q: { offset?: unknown; status?: unknown }): Promise<{ items: MyComment[]; total: number }> {
      if (!user) throw new AppError('unauthorized')
      const offset = Math.max(0, Math.min(10_000, Number(q.offset) || 0))
      const status = q.status === 'pending' || q.status === 'approved' || q.status === 'rejected' ? q.status : undefined
      const rows = await db.comments.listByUser(user.id, { status, limit: 30, offset })
      const likes = await db.likes.counts(rows.map((c) => c.id))
      return {
        total: await db.comments.countByUser(user.id, status),
        items: rows.map((c) => ({
          id: c.id, path: c.pagePath, anchor: c.anchor, quote: c.quote, parentId: c.parentId, body: c.body, status: c.status,
          createdAt: c.createdAt, editedAt: c.editedAt, likes: likes.get(c.id) ?? 0,
        })),
      }
    },
  }
}
