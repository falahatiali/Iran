/* The social layer: public profiles (/u/<username>), badges, follows, and the feed of people you follow. */
import { AppError } from '../comments/errors'
import type { User } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import { avatarFor, type Badge, type FeedItem, type FollowState, type PeoplePage, type PersonCard, type ProfileStanding, type PublicProfile, type ReadingItem } from '../../lib/accountTypes'
import type { AccountContext } from './context'
import { figureBySlug, titleForPath } from './catalog'
import { validUsername } from './usernames'
import { favoriteFiguresOf, FIGURE, READING } from './library'
import { standingFor } from './standing'
import { NOT_A_PLACE } from '../../lib/journeyTypes'
import { isFounder } from '../../lib/join'
import { isHost } from '../../lib/invite'

const DAY = 86_400_000

export function badgesFor(s: { read: number; completed: number; comments: number; favorites: number; followers: number; joinedAt: number; kinds: Set<string>; devoted?: number; posts?: number; memberNo?: number | null; friends?: number; graduate?: boolean }): Badge[] {
  const b: Badge[] = []
  if (isFounder(s.memberNo)) b.push({ id: 'founder', icon: '🏺', title: 'بنیان‌گذار', hint: 'از هزار عضو نخست تاریخ ایران' })
  if (s.read >= 1) b.push({ id: 'first-page', icon: '📜', title: 'نخستین برگ', hint: 'نخستین صفحه را خواند' })
  if (s.completed >= 10) b.push({ id: 'reader-10', icon: '📚', title: 'کتاب‌خوان', hint: 'ده صفحه را تا پایان خواند' })
  if (s.completed >= 50) b.push({ id: 'reader-50', icon: '🏛️', title: 'تاریخ‌دان', hint: 'پنجاه صفحه را تا پایان خواند' })
  if (s.kinds.has('library')) b.push({ id: 'poetry', icon: '🪶', title: 'همنشین شاعران', hint: 'در کتابخانهٔ ادبیات خواند' })
  if (s.kinds.has('king')) b.push({ id: 'kings', icon: '👑', title: 'شاه‌نامه‌خوان', hint: 'سرگذشت فرمانروایان را خواند' })
  if (s.comments >= 1) b.push({ id: 'voice', icon: '💬', title: 'هم‌سخن', hint: 'نخستین نظرش منتشر شد' })
  if (s.favorites >= 3) b.push({ id: 'favorites', icon: '❤️', title: 'دلبستهٔ تاریخ', hint: 'سه شخصیت محبوب برگزید' })
  if (s.followers >= 5) b.push({ id: 'followed', icon: '✨', title: 'چهرهٔ آشنا', hint: 'پنج نفر دنبالش می‌کنند' })
  if (s.joinedAt < Date.UTC(2027, 0, 1)) b.push({ id: 'pioneer', icon: '🌅', title: 'پیشگام', hint: 'از نخستین خوانندگان تاریخ ایران' })
  if ((s.devoted ?? 0) >= 1) b.push({ id: 'devoted', icon: '🔥', title: 'دلداده', hint: 'به یک صفحه در پنج روز جدا بازگشت' })
  if (s.graduate) b.push({ id: 'graduate', icon: '🎓', title: 'دانش‌آموخته', hint: 'دورهٔ «هفت روز با ایران» را به پایان رساند' })
  if (isHost(s.friends)) b.push({ id: 'host', icon: '🫖', title: 'میزبان', hint: 'سه دوست را به تاریخ ایران آورد' })
  if ((s.posts ?? 0) >= 10) b.push({ id: 'speaker', icon: '🗣️', title: 'سخنور انجمن', hint: 'ده نوشته در انجمن' })
  return b
}

export const SOCIAL = {
  /** people per page of a followers / following list */
  peoplePage: 24,
  discover: 18,
  requests: 100,
  /** a page a reader came back to on this many different days is one they are devoted to */
  devotedDays: 5,
} as const

export function socialService(ctx: AccountContext) {
  const { db, now, rl, limits: L } = ctx
  const need = (u: SessionUser | null): SessionUser => { if (!u) throw new AppError('unauthorized'); return u }
  const shownName = (u: User) => u.displayName || 'خواننده'
  const toItem = (e: ReadingItem): ReadingItem => ({ ...e })
  const favoriteFigures = (userId: number) => favoriteFiguresOf(db, userId)
  const byName = async (raw: unknown) => {
    const name = validUsername(raw) ?? (typeof raw === 'string' && /^[a-z0-9_]{3,24}$/.test(raw) ? raw : null)
    const u = name ? await db.users.findByUsername(name) : null
    if (!u || u.blocked) throw new AppError('not_found')
    return u
  }
  /** may this viewer see inside the profile: it is public, or theirs, or its owner let them follow */
  const canSee = async (viewer: SessionUser | null, u: User) => u.profilePublic || viewer?.id === u.id || (!!viewer && (await db.follows.isFollowing(viewer.id, u.id)))

  /** list rows for a set of readers, in the order given, with the viewer's standing to each */
  async function cards(viewer: SessionUser | null, ids: number[], followers?: Map<number, number>): Promise<Map<number, PersonCard>> {
    const users = (await db.users.findByIds(ids)).filter((u) => !u.blocked && u.username)
    const followed = new Set(viewer ? await db.follows.followedAmong(viewer.id, users.map((u) => u.id)) : [])
    const out = new Map<number, PersonCard>()
    for (const u of users) {
      const mine = viewer?.id === u.id
      const state: FollowState = followed.has(u.id) ? 'following' : viewer && !mine && !u.profilePublic && (await db.follows.hasRequest(viewer.id, u.id)) ? 'requested' : 'none'
      const open = u.profilePublic || mine || followed.has(u.id)
      out.set(u.id, {
        username: u.username!, displayName: shownName(u), avatar: avatarFor(u.avatar, u.email), bio: open ? u.bio : null,
        followers: followers?.get(u.id) ?? (await db.follows.counts(u.id)).followers, state, isMe: mine, locked: !u.profilePublic,
      })
    }
    return out
  }

  return {
    async profile(viewer: SessionUser | null, rawUsername: unknown): Promise<{ profile: PublicProfile }> {
      const u = await byName(rawUsername)
      const isMe = viewer?.id === u.id
      const [follows, following, followsYou, requested] = await Promise.all([
        db.follows.counts(u.id),
        viewer && !isMe ? db.follows.isFollowing(viewer.id, u.id) : Promise.resolve(false),
        viewer && !isMe ? db.follows.isFollowing(u.id, viewer.id) : Promise.resolve(false),
        viewer && !isMe && !u.profilePublic ? db.follows.hasRequest(viewer.id, u.id) : Promise.resolve(false),
      ])
      const base = {
        username: u.username!, displayName: shownName(u), avatar: avatarFor(u.avatar, u.email), joinedAt: u.createdAt, isMe, locked: !u.profilePublic,
        following, followState: (following ? 'following' : requested ? 'requested' : 'none') as FollowState, followsYou,
      }
      if (!u.profilePublic && !isMe && !following) {
        return {
          profile: {
            ...base, memberNo: null, bio: null, isPrivate: true, stats: { read: 0, completed: 0, comments: 0, favorites: 0, posts: 0, likes: 0, ...follows }, standing: null,
            favorites: [], recentReading: [], comments: [], badges: [], devoted: [], shows: { reading: false, favorites: false, likes: false },
          },
        }
      }
      const showReading = u.showReading || isMe
      const showFavorites = u.showFavorites || isMe
      const [reading, favorites, comments, commentCount, posts, standing, pages, friends, graduated] = await Promise.all([
        db.reading.list(u.id, READING.keep), favoriteFigures(u.id), db.comments.listByUser(u.id, { status: 'approved', limit: 12, offset: 0 }),
        db.comments.countByUser(u.id, 'approved'), db.posts.standing(u.id), standingFor(db, u.id),
        u.journeyOff ? Promise.resolve([]) : db.journey.readerPages(u.id, { sort: 'views', limit: 30 }),
        db.invites.countFor(u.id), db.course.finishedAt(u.id),
      ])
      const completed = reading.filter((r) => r.completedAt != null).length
      const stats = { read: reading.length, completed, comments: commentCount, favorites: favorites.length, posts: posts.posts, likes: posts.likes, ...follows }
      const loved = pages.filter((p) => p.days >= SOCIAL.devotedDays && !NOT_A_PLACE.test(p.path))
      const titles = await db.journey.titles(loved.map((p) => p.path))
      const st: ProfileStanding = { points: standing.points, level: standing.rank.level, title: standing.rank.title, progress: standing.progress, nextTitle: standing.next?.title ?? null, toNext: standing.toNext }
      return {
        profile: {
          ...base, memberNo: u.id, bio: u.bio, isPrivate: false, stats, standing: st,
          favorites: showFavorites ? favorites : [],
          recentReading: showReading ? reading.filter((r) => r.percent >= 25).slice(0, 8).map(toItem) : [],
          comments: comments.map((c) => ({ id: c.id, path: c.pagePath, body: c.body.slice(0, 400), createdAt: c.createdAt, quote: c.quote })),
          badges: badgesFor({ ...stats, joinedAt: u.createdAt, kinds: new Set(reading.map((r) => r.kind)), devoted: loved.length, posts: posts.posts, memberNo: u.id, friends, graduate: graduated != null }),
          devoted: showReading ? loved.slice(0, 4).map((p) => ({ path: p.path, title: titles.get(p.path) ?? titleForPath(p.path), days: p.days, views: p.views })) : [],
          shows: { reading: u.showReading, favorites: u.showFavorites, likes: u.showLikes },
        },
      }
    },

    /** Follow or unfollow. A private profile is asked first: the follow begins when its owner accepts. */
    async setFollow(user: SessionUser | null, rawUsername: unknown, on: unknown): Promise<{ on: boolean; requested: boolean; followers: number }> {
      const u = need(user)
      if (u.blocked) throw new AppError('blocked')
      const target = typeof rawUsername === 'string' ? await db.users.findByUsername(rawUsername.toLowerCase()) : null
      if (!target || target.blocked) throw new AppError('not_found')
      if (target.id === u.id) throw new AppError('invalid_input')
      let requested = false
      if (on) {
        const already = await db.follows.isFollowing(u.id, target.id)
        if (!already) {
          if (await rl.exceeded(`follow:user:${u.id}`, L.followsPerUserDay, DAY)) throw new AppError('too_many_requests', { retryAfter: 3600 })
          await rl.hit(`follow:user:${u.id}`)
          if (target.profilePublic) await db.follows.follow(u.id, target.id, now())
          else { await db.follows.request(u.id, target.id, now()); requested = true }
        }
      } else {
        await db.follows.unfollow(u.id, target.id)
        await db.follows.dropRequest(u.id, target.id)
      }
      return { on: !!on && !requested, requested, followers: (await db.follows.counts(target.id)).followers }
    },

    /** Who asked to follow me (a private profile's waiting list). */
    async followRequests(user: SessionUser | null): Promise<{ people: PersonCard[] }> {
      const u = need(user)
      const rows = await db.follows.requestsFor(u.id, SOCIAL.requests)
      const map = await cards(u, rows.map((r) => r.userId))
      return { people: rows.flatMap((r) => { const c = map.get(r.userId); return c ? [c] : [] }) }
    },

    async answerRequest(user: SessionUser | null, rawUsername: unknown, accept: unknown): Promise<{ requests: number; followers: number }> {
      const u = need(user)
      const asker = typeof rawUsername === 'string' ? await db.users.findByUsername(rawUsername.toLowerCase()) : null
      if (!asker || !(await db.follows.dropRequest(asker.id, u.id))) throw new AppError('not_found')
      if (accept && !asker.blocked) await db.follows.follow(asker.id, u.id, now())
      return { requests: await db.follows.countRequests(u.id), followers: (await db.follows.counts(u.id)).followers }
    },

    /** Take a follower off my list (they are not told; on a private profile they must ask again). */
    async removeFollower(user: SessionUser | null, rawUsername: unknown): Promise<{ followers: number }> {
      const u = need(user)
      const other = typeof rawUsername === 'string' ? await db.users.findByUsername(rawUsername.toLowerCase()) : null
      if (!other) throw new AppError('not_found')
      await db.follows.unfollow(other.id, u.id)
      return { followers: (await db.follows.counts(u.id)).followers }
    },

    /** One page of a reader's followers or of the people they follow, newest first. */
    async people(viewer: SessionUser | null, input: unknown): Promise<PeoplePage> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const u = await byName(i.username)
      if (!(await canSee(viewer, u))) throw new AppError('not_found')
      const dir = i.dir === 'following' ? 'following' : 'followers'
      const m = typeof i.before === 'string' ? /^(\d{1,16})-(\d{1,12})$/.exec(i.before) : null
      const rows = await db.follows.page(u.id, { dir, before: m ? { at: Number(m[1]), userId: Number(m[2]) } : undefined, limit: SOCIAL.peoplePage })
      const map = await cards(viewer, rows.map((r) => r.userId))
      const last = rows[rows.length - 1]
      return { people: rows.flatMap((r) => { const c = map.get(r.userId); return c ? [c] : [] }), next: rows.length === SOCIAL.peoplePage ? `${last.at}-${last.userId}` : null }
    },

    /** Readers worth knowing: the most followed public profiles, or the ones a search matches. */
    async discover(viewer: SessionUser | null, input: unknown): Promise<{ people: PersonCard[] }> {
      const raw = (input as { search?: unknown } | null)?.search
      const search = typeof raw === 'string' ? raw.trim().replace(/^@/, '').slice(0, 40) : ''
      const found = await db.users.discover({ exceptId: viewer?.id, search: search || undefined, limit: SOCIAL.discover * 2 })
      const map = await cards(viewer, found.map((f) => f.user.id), new Map(found.map((f) => [f.user.id, f.followers])))
      const people = found.flatMap((f) => { const c = map.get(f.user.id); return c ? [c] : [] })
      // without a search this is a list of suggestions: the ones already followed are not news
      return { people: (search ? people : people.filter((p) => p.state === 'none')).slice(0, SOCIAL.discover) }
    },

    /** What the people you follow did lately: published comments and newly loved figures. */
    async feed(user: SessionUser | null): Promise<{ items: FeedItem[]; following: { username: string; displayName: string; avatar: string }[]; requests: number }> {
      const u = need(user)
      const ids = await db.follows.following(u.id, 500)
      // a follow of a private profile was accepted by its owner, so its doings are the follower's to see
      const people = new Map((await db.users.findByIds(ids)).filter((x) => !x.blocked && x.username).map((x) => [x.id, x]))
      const visible = [...people.keys()]
      const shown = visible.filter((id) => people.get(id)!.showFavorites)
      const [comments, favs, requests] = await Promise.all([db.comments.recentByUsers(visible, 40), db.favorites.recentByUsers(shown, 40, FIGURE), db.follows.countRequests(u.id)])
      const who = (id: number) => { const p = people.get(id)!; return { username: p.username!, displayName: shownName(p), avatar: avatarFor(p.avatar, p.email) } }
      const items: FeedItem[] = [
        ...comments.map((c) => ({ kind: 'comment' as const, at: c.createdAt, user: who(c.userId), path: c.pagePath, text: c.body.slice(0, 280) })),
        ...favs.flatMap((f) => { const fig = figureBySlug(f.slug); return fig ? [{ kind: 'favorite' as const, at: f.createdAt, user: who(f.userId), path: fig.path, text: fig.name }] : [] }),
      ].sort((a, b) => b.at - a.at).slice(0, 50)
      return { items, following: visible.map(who), requests }
    },
  }
}
