/* The social layer: public profiles (/u/<username>), badges, follows, and the feed of people you follow. */
import { AppError } from '../comments/errors'
import type { User } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import { avatarFor, type Badge, type FeedItem, type PublicProfile, type ReadingItem } from '../../lib/accountTypes'
import type { AccountContext } from './context'
import { figureBySlug } from './catalog'
import { validUsername } from './usernames'
import { favoriteFiguresOf, FIGURE, READING } from './library'

const DAY = 86_400_000

export function badgesFor(s: { read: number; completed: number; comments: number; favorites: number; followers: number; joinedAt: number; kinds: Set<string> }): Badge[] {
  const b: Badge[] = []
  if (s.read >= 1) b.push({ id: 'first-page', icon: '📜', title: 'نخستین برگ', hint: 'نخستین صفحه را خواند' })
  if (s.completed >= 10) b.push({ id: 'reader-10', icon: '📚', title: 'کتاب‌خوان', hint: 'ده صفحه را تا پایان خواند' })
  if (s.completed >= 50) b.push({ id: 'reader-50', icon: '🏛️', title: 'تاریخ‌دان', hint: 'پنجاه صفحه را تا پایان خواند' })
  if (s.kinds.has('library')) b.push({ id: 'poetry', icon: '🪶', title: 'همنشین شاعران', hint: 'در کتابخانهٔ ادبیات خواند' })
  if (s.kinds.has('king')) b.push({ id: 'kings', icon: '👑', title: 'شاه‌نامه‌خوان', hint: 'سرگذشت فرمانروایان را خواند' })
  if (s.comments >= 1) b.push({ id: 'voice', icon: '💬', title: 'هم‌سخن', hint: 'نخستین نظرش منتشر شد' })
  if (s.favorites >= 3) b.push({ id: 'favorites', icon: '❤️', title: 'دلبستهٔ تاریخ', hint: 'سه شخصیت محبوب برگزید' })
  if (s.followers >= 5) b.push({ id: 'followed', icon: '✨', title: 'چهرهٔ آشنا', hint: 'پنج نفر دنبالش می‌کنند' })
  if (s.joinedAt < Date.UTC(2027, 0, 1)) b.push({ id: 'pioneer', icon: '🌅', title: 'پیشگام', hint: 'از نخستین خوانندگان تاریخ ایران' })
  return b
}

export function socialService(ctx: AccountContext) {
  const { db, now, rl, limits: L } = ctx
  const need = (u: SessionUser | null): SessionUser => { if (!u) throw new AppError('unauthorized'); return u }
  const shownName = (u: User) => u.displayName || 'خواننده'
  const toItem = (e: ReadingItem): ReadingItem => ({ ...e })
  const favoriteFigures = (userId: number) => favoriteFiguresOf(db, userId)
  return {
    async profile(viewer: SessionUser | null, rawUsername: unknown): Promise<{ profile: PublicProfile }> {
      const name = validUsername(rawUsername) ?? (typeof rawUsername === 'string' && /^[a-z0-9_]{3,24}$/.test(rawUsername) ? rawUsername : null)
      const u = name ? await db.users.findByUsername(name) : null
      if (!u || u.blocked) throw new AppError('not_found')
      const isMe = viewer?.id === u.id
      const base = { username: u.username!, displayName: shownName(u), avatar: avatarFor(u.avatar, u.email), joinedAt: u.createdAt, isMe }
      const follows = await db.follows.counts(u.id)
      if (!u.profilePublic && !isMe) {
        return { profile: { ...base, bio: null, isPrivate: true, following: false, stats: { read: 0, completed: 0, comments: 0, favorites: 0, ...follows }, favorites: [], recentReading: [], comments: [], badges: [] } }
      }
      const [reading, favorites, comments, commentCount, following] = await Promise.all([
        db.reading.list(u.id, READING.keep), favoriteFigures(u.id), db.comments.listByUser(u.id, { status: 'approved', limit: 12, offset: 0 }),
        db.comments.countByUser(u.id, 'approved'), viewer && !isMe ? db.follows.isFollowing(viewer.id, u.id) : Promise.resolve(false),
      ])
      const completed = reading.filter((r) => r.completedAt != null).length
      const stats = { read: reading.length, completed, comments: commentCount, favorites: favorites.length, ...follows }
      const showReading = u.showReading || isMe
      return {
        profile: {
          ...base, bio: u.bio, isPrivate: false, following,
          stats, favorites,
          recentReading: showReading ? reading.filter((r) => r.percent >= 25).slice(0, 8).map(toItem) : [],
          comments: comments.map((c) => ({ id: c.id, path: c.pagePath, body: c.body.slice(0, 400), createdAt: c.createdAt, quote: c.quote })),
          badges: badgesFor({ ...stats, joinedAt: u.createdAt, kinds: new Set(reading.map((r) => r.kind)) }),
        },
      }
    },

    async setFollow(user: SessionUser | null, rawUsername: unknown, on: unknown) {
      const u = need(user)
      if (u.blocked) throw new AppError('blocked')
      const target = typeof rawUsername === 'string' ? await db.users.findByUsername(rawUsername.toLowerCase()) : null
      if (!target || target.blocked || (!target.profilePublic && on)) throw new AppError('not_found')
      if (target.id === u.id) throw new AppError('invalid_input')
      if (on) {
        if (await rl.exceeded(`follow:user:${u.id}`, L.followsPerUserDay, DAY)) throw new AppError('too_many_requests', { retryAfter: 3600 })
        await rl.hit(`follow:user:${u.id}`)
        await db.follows.follow(u.id, target.id, now())
      } else await db.follows.unfollow(u.id, target.id)
      return { on: !!on, followers: (await db.follows.counts(target.id)).followers }
    },

    /** What the people you follow did lately: published comments and newly loved figures. */
    async feed(user: SessionUser | null): Promise<{ items: FeedItem[]; following: { username: string; displayName: string; avatar: string }[] }> {
      const u = need(user)
      const ids = await db.follows.following(u.id, 500)
      const people = new Map((await db.users.findByIds(ids)).filter((x) => x.profilePublic && !x.blocked && x.username).map((x) => [x.id, x]))
      const visible = [...people.keys()]
      const [comments, favs] = await Promise.all([db.comments.recentByUsers(visible, 40), db.favorites.recentByUsers(visible, 40, FIGURE)])
      const who = (id: number) => { const p = people.get(id)!; return { username: p.username!, displayName: shownName(p), avatar: avatarFor(p.avatar, p.email) } }
      const items: FeedItem[] = [
        ...comments.map((c) => ({ kind: 'comment' as const, at: c.createdAt, user: who(c.userId), path: c.pagePath, text: c.body.slice(0, 280) })),
        ...favs.flatMap((f) => { const fig = figureBySlug(f.slug); return fig ? [{ kind: 'favorite' as const, at: f.createdAt, user: who(f.userId), path: fig.path, text: fig.name }] : [] }),
      ].sort((a, b) => b.at - a.at).slice(0, 50)
      return { items, following: visible.map(who) }
    },
  }
}
