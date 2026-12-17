/* «انجمن»: a place for signed-in readers to write short posts, answer each other, and like what they value.
 * Pure of HTTP: server/agoraApi.ts hands it the signed-in reader and the request facts.
 *
 * How it stays safe and light:
 *  - writing needs an account; every write has a rate limit per reader and per address, and the same text is not
 *    accepted twice (by one reader in a day, or by many in an hour);
 *  - an account under a day old cannot post links, and nobody posts more than two;
 *  - readers report posts; enough different reports hide a post at once and tell the admins; an admin restores or
 *    removes it from /anjoman/mod. A hidden or deleted post that has answers stays in its thread as a placeholder;
 *  - a page of posts is one query with the authors joined in, then one for likes and one for bookmarks. */
import { AppError } from '../comments/errors'
import { sha256 } from '../comments/crypto'
import { cleanText } from '../comments/sanitize'
import type { SessionUser, RequestFacts } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import type { PostRow } from '../comments/storage/types'
import { avatarFor } from '../../lib/accountTypes'
import { LIMITS, REPORT_IDS, REPORT_REASONS, cleanTopic, lengthOf, linksOf, looksLikeFlood, tagsOf } from '../../lib/agora/rules'
import type { FeedPage, ModItem, Notice, PostWire, RepliesPage, Scope, ThreadPage } from '../../lib/agora/types'

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR

export const AGORA_LIMITS = {
  postsPer10m: 8, postsPerDay: 60, newAccountPostsPerDay: 15, postsPerIpHour: 40,
  likesPerHour: 300, reportsPerDay: 20,
  newAccountAge: DAY,
  /** different readers whose reports hide a post at once (fewer for an account under two days old) */
  hideAt: 3, hideAtNew: 2,
  hotWindow: 7 * DAY, tagsWindow: 7 * DAY, tagsShown: 8, notices: 30, modList: 100,
} as const

const wireText = (s: unknown, max: number) => cleanText(s, max)
/** the same text in different spacing and letter case counts as the same text */
const textKey = (body: string) => sha256(body.toLowerCase().replace(/[\s‌]+/g, ' ').trim())

export function agoraService(ctx: Pick<AccountContext, 'db' | 'now' | 'rl' | 'ipKey' | 'mailer' | 'config' | 'notify'>) {
  const { db, now, rl, ipKey, mailer, config, notify } = ctx
  const posts = db.posts
  /** the trending tags are the same for everyone and change slowly: one query a minute, not one per page view */
  let tagCache: { at: number; tags: { tag: string; count: number }[] } | null = null
  const trending = async () => {
    const t = now()
    if (!tagCache || t - tagCache.at > MIN || t < tagCache.at) tagCache = { at: t, tags: await posts.topTags(t - AGORA_LIMITS.tagsWindow, AGORA_LIMITS.tagsShown) }
    return tagCache.tags
  }

  const needUser = (u: SessionUser | null): SessionUser => {
    if (!u) throw new AppError('unauthorized')
    if (u.blocked) throw new AppError('blocked')
    return u
  }
  const needAdmin = (u: SessionUser | null): SessionUser => {
    if (!u) throw new AppError('unauthorized')
    if (!u.isAdmin) throw new AppError('forbidden')
    return u
  }
  const id = (v: unknown): number => {
    if (typeof v !== 'number' || !Number.isInteger(v) || v < 1) throw new AppError('invalid_input')
    return v
  }

  /** rows → what the browser gets, with the reader's likes and bookmarks looked up once for the whole page */
  async function wires(rows: PostRow[], viewer: SessionUser | null): Promise<Map<number, PostWire>> {
    const ids = [...new Set(rows.map((r) => r.id))]
    const [liked, marked] = viewer
      ? await Promise.all([posts.likedAmong(viewer.id, ids), posts.bookmarkedAmong(viewer.id, ids)])
      : [[], []]
    const likedSet = new Set(liked), markedSet = new Set(marked)
    const out = new Map<number, PostWire>()
    for (const r of rows) {
      const gone = r.state !== 'visible' || r.authorBlocked
      const state = gone ? (r.state === 'deleted' ? 'deleted' : 'hidden') : 'visible'
      out.set(r.id, {
        id: r.id, parentId: r.parentId, rootId: r.rootId, depth: r.depth, state,
        body: gone ? '' : r.body, topic: gone ? '' : r.topic,
        author: gone || !r.authorUsername ? null : { name: r.authorName || r.authorUsername, username: r.authorUsername, avatar: avatarFor(r.authorAvatar, r.authorEmail) },
        replyTo: r.replyToUsername ? { name: r.replyToName || r.replyToUsername, username: r.replyToUsername } : null,
        likes: r.likeCount, replies: r.replyCount, thread: r.threadCount,
        liked: likedSet.has(r.id), bookmarked: markedSet.has(r.id), mine: viewer?.id === r.userId, createdAt: r.createdAt,
      })
    }
    return out
  }
  const list = async (rows: PostRow[], viewer: SessionUser | null) => {
    const m = await wires(rows, viewer)
    return rows.map((r) => m.get(r.id)!)
  }
  /** answers with the best of their own answers beneath them */
  async function withChildren(rows: PostRow[], viewer: SessionUser | null): Promise<PostWire[]> {
    const kids = rows.some((r) => r.replyCount > 0) ? await posts.previews(rows.filter((r) => r.replyCount > 0).map((r) => r.id), LIMITS.preview) : []
    const m = await wires([...rows, ...kids], viewer)
    return rows.map((r) => {
      const w = m.get(r.id)!
      const c = kids.filter((k) => k.parentId === r.id).map((k) => m.get(k.id)!)
      return c.length ? { ...w, children: c } : w
    })
  }

  return {
    /** A page of posts. Guests see the open scopes; «following» and «bookmarks» need an account. */
    async agoraFeed(viewer: SessionUser | null, input: unknown): Promise<FeedPage> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const scope = (['latest', 'hot', 'following', 'bookmarks', 'user', 'tag', 'liked'] as const).includes(i.scope as Scope) ? (i.scope as Scope) : 'latest'
      if ((scope === 'following' || scope === 'bookmarks') && !viewer) throw new AppError('unauthorized')
      const limit = LIMITS.feedPage
      const q: Parameters<typeof posts.feed>[0] = { scope, limit, viewerId: viewer?.id }
      const paged = scope === 'hot' || scope === 'bookmarks' || scope === 'liked'
      const at = typeof i.at === 'number' && Number.isInteger(i.at) && i.at > 0 ? i.at : undefined
      if (paged) q.offset = Math.min(at ?? 0, 400); else q.before = at
      if (scope === 'hot') q.since = now() - AGORA_LIMITS.hotWindow
      if (scope === 'tag') {
        const tag = tagsOf(`#${wireText(i.tag, 40)}`)[0]
        if (!tag) throw new AppError('invalid_input')
        q.tag = tag
      }
      if (scope === 'user') {
        const name = wireText(i.by, 30).toLowerCase()
        const author = name ? await db.users.findByUsername(name) : null
        if (!author) throw new AppError('not_found')
        q.authorId = author.id
        if (i.only === 'posts' || i.only === 'replies') q.only = i.only
      }
      if (scope === 'liked') {
        // the posts a reader liked: their own to see, and others' only when they chose to show them and the profile is open to the viewer
        const name = wireText(i.by, 30).toLowerCase()
        const who = name ? await db.users.findByUsername(name) : null
        if (!who || who.blocked) throw new AppError('not_found')
        const mine = viewer?.id === who.id
        const open = who.profilePublic || (!!viewer && (await db.follows.isFollowing(viewer.id, who.id)))
        if (!mine && !(who.showLikes && open)) throw new AppError('not_found')
        q.authorId = who.id
      }
      const rows = await posts.feed(q)
      const page: FeedPage = {
        posts: await list(rows, viewer),
        next: rows.length < limit ? null : paged ? (q.offset ?? 0) + limit : rows[rows.length - 1].id,
      }
      if (!at && (scope === 'latest' || scope === 'hot' || scope === 'following')) page.tags = await trending()
      return page
    },

    /** One post, the chain of posts above it, and its best answers (each with its own best answers beneath). */
    async agoraThread(viewer: SessionUser | null, input: unknown): Promise<ThreadPage> {
      const pid = id((input as { id?: unknown } | null)?.id)
      const row = await posts.get(pid)
      if (!row || (row.state === 'deleted' && row.replyCount === 0) || (row.state !== 'visible' && row.replyCount === 0 && !viewer?.isAdmin)) throw new AppError('not_found')
      const ancestorIds = row.path.split('.').filter(Boolean).map(Number)
      const [ancestors, replies] = await Promise.all([
        posts.getMany(ancestorIds),
        posts.replies(pid, { sort: 'top', offset: 0, limit: LIMITS.replyPage }),
      ])
      const children = await withChildren(replies, viewer)
      const m = await wires([row, ...ancestors], viewer)
      return { focus: m.get(row.id)!, ancestors: ancestors.map((a) => m.get(a.id)!), replies: children, hasMore: replies.length === LIMITS.replyPage }
    },

    /** More answers under one post, in the order the reader picked. */
    async agoraReplies(viewer: SessionUser | null, input: unknown): Promise<RepliesPage> {
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const pid = id(i.id)
      const offset = typeof i.offset === 'number' && Number.isInteger(i.offset) && i.offset >= 0 ? Math.min(i.offset, 2000) : 0
      const rows = await posts.replies(pid, { sort: i.sort === 'new' ? 'new' : 'top', offset, limit: LIMITS.replyPage })
      return { posts: await withChildren(rows, viewer), hasMore: rows.length === LIMITS.replyPage }
    },

    /** Writes a post, or an answer when `parentId` is given. */
    async agoraPost(user: SessionUser | null, input: unknown, req: RequestFacts): Promise<{ post: PostWire }> {
      const u = needUser(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const body = wireText(i.body, LIMITS.bodyMax * 4)
      if (!body) throw new AppError('too_short')
      if (lengthOf(body) > LIMITS.bodyMax) throw new AppError('too_long')
      const parentId = i.parentId == null ? null : id(i.parentId)
      if (looksLikeFlood(body)) throw new AppError('spam')
      const links = linksOf(body)
      if (links.length > LIMITS.linksMax) throw new AppError('spam')

      const record = await db.users.findById(u.id)
      const fresh = !record || now() - record.createdAt < AGORA_LIMITS.newAccountAge
      if (links.length && fresh) throw new AppError('new_account')

      const t = now()
      const mine = `agora:post:u:${u.id}`
      const addr = `agora:post:ip:${ipKey(req.ip)}`
      if (await rl.exceeded(mine, AGORA_LIMITS.postsPer10m, 10 * MIN) || await rl.exceeded(mine, fresh ? AGORA_LIMITS.newAccountPostsPerDay : AGORA_LIMITS.postsPerDay, DAY)
        || await rl.exceeded(addr, AGORA_LIMITS.postsPerIpHour, HOUR)) throw new AppError('too_many_requests')

      const hash = textKey(body)
      if (await posts.countHash(u.id, hash, t - DAY) > 0) throw new AppError('duplicate')
      if (await posts.countHash(null, hash, t - HOUR) >= 3) throw new AppError('spam')

      if (parentId != null) {
        const parent = await posts.get(parentId)
        if (!parent || parent.state !== 'visible' || parent.authorBlocked) throw new AppError('not_found')
        if (parent.depth + 1 > LIMITS.depthMax) throw new AppError('too_deep')
      }
      const row = await posts.add({ userId: u.id, parentId, body, bodyHash: hash, topic: parentId == null ? cleanTopic(i.topic) : '', tags: parentId == null ? tagsOf(body) : [], createdAt: t })
      if (!row) throw new AppError('not_found')
      await rl.hit(mine, addr)
      return { post: (await list([row], u))[0] }
    },

    /** The author (or an admin) removes a post. With answers beneath it, it stays as a placeholder. */
    async agoraDelete(user: SessionUser | null, input: unknown): Promise<Record<string, never>> {
      const u = needUser(user)
      const row = await posts.get(id((input as { id?: unknown } | null)?.id))
      if (!row) throw new AppError('not_found')
      if (row.userId !== u.id && !u.isAdmin) throw new AppError('forbidden')
      await posts.setState(row.id, 'deleted')
      await posts.resolveReports(row.id, now())
      return {}
    },

    async agoraLike(user: SessionUser | null, input: unknown): Promise<{ likes: number; liked: boolean }> {
      const u = needUser(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const pid = id(i.id)
      const on = i.on !== false
      if (await rl.exceeded(`agora:like:${u.id}`, AGORA_LIMITS.likesPerHour, HOUR)) throw new AppError('too_many_requests')
      const row = await posts.get(pid)
      if (!row || row.state !== 'visible') throw new AppError('not_found')
      const likes = await posts.setLike(pid, u.id, on, now())
      await rl.hit(`agora:like:${u.id}`)
      return { likes: likes ?? row.likeCount, liked: on }
    },

    async agoraBookmark(user: SessionUser | null, input: unknown): Promise<{ bookmarked: boolean }> {
      const u = needUser(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const on = i.on !== false
      if (await rl.exceeded(`agora:like:${u.id}`, AGORA_LIMITS.likesPerHour, HOUR)) throw new AppError('too_many_requests')
      if (!(await posts.setBookmark(id(i.id), u.id, on, now()))) throw new AppError('not_found')
      await rl.hit(`agora:like:${u.id}`)
      return { bookmarked: on }
    },

    /** A reader reports a post. Enough different readers hide it at once, and the admins are told. */
    async agoraReport(user: SessionUser | null, input: unknown): Promise<{ hidden: boolean }> {
      const u = needUser(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const pid = id(i.id)
      const reason = REPORT_IDS.find((r) => r === i.reason)
      if (!reason) throw new AppError('invalid_input')
      const note = wireText(i.note, LIMITS.reasonMax)
      if (await rl.exceeded(`agora:report:${u.id}`, AGORA_LIMITS.reportsPerDay, DAY)) throw new AppError('too_many_requests')
      const row = await posts.get(pid)
      if (!row || row.state !== 'visible') throw new AppError('not_found')
      if (row.userId === u.id) throw new AppError('invalid_input')
      const n = await posts.report(pid, u.id, note ? `${reason}: ${note}` : reason, now())
      await rl.hit(`agora:report:${u.id}`)
      const author = await db.users.findById(row.userId)
      const newcomer = !author || now() - author.createdAt < 2 * DAY
      let hidden = false
      if (n >= (newcomer ? AGORA_LIMITS.hideAtNew : AGORA_LIMITS.hideAt)) {
        hidden = await posts.setState(pid, 'hidden')
        if (hidden && mailer.name !== 'disabled') {
          const url = `${config.siteUrl}/anjoman/mod`
          for (const to of config.adminEmails) {
            void notify(to, {
              subject: 'یک پست در انجمن پنهان شد',
              text: `چند خواننده یک پست را گزارش کردند و پنهان شد. بررسی کن: ${url}`,
              html: `<p dir="rtl">چند خواننده یک پست را گزارش کردند و پنهان شد. <a href="${url}">بررسی کن</a></p>`,
            })
          }
        }
      }
      return { hidden }
    },

    /** Replies to the reader's posts and the likes they got, newest first. */
    async agoraNotices(user: SessionUser | null): Promise<{ notices: Notice[]; unread: number; seenAt: number }> {
      const u = needUser(user)
      const [n, unread] = await Promise.all([posts.notifications(u.id, AGORA_LIMITS.notices), posts.unread(u.id)])
      const all = [...n.replies, ...n.likes.map((l) => l.post)]
      const m = await wires(all, u)
      const notices: Notice[] = [
        ...n.replies.map((r) => ({ kind: 'reply' as const, at: r.createdAt, post: m.get(r.id)! })),
        ...n.likes.map((l) => ({ kind: 'like' as const, at: l.lastAt, count: l.count, post: m.get(l.post.id)! })),
      ].sort((a, b) => b.at - a.at).slice(0, AGORA_LIMITS.notices)
      return { notices, unread, seenAt: now() }
    },
    async agoraUnread(user: SessionUser | null): Promise<{ unread: number }> {
      return { unread: user && !user.blocked ? await posts.unread(user.id) : 0 }
    },
    async agoraSeen(user: SessionUser | null): Promise<Record<string, never>> {
      await posts.markSeen(needUser(user).id, now())
      return {}
    },

    /** Admin: posts with open reports, most reported first. */
    async agoraModQueue(user: SessionUser | null): Promise<{ items: ModItem[]; reasons: Record<string, string> }> {
      needAdmin(user)
      const open = await posts.openReports(AGORA_LIMITS.modList)
      const m = await wires(open.map((o) => o.post), user)
      return {
        reasons: REPORT_REASONS,
        items: open.map((o) => ({ post: { ...m.get(o.post.id)!, body: o.post.body, author: o.post.authorUsername ? { name: o.post.authorName || o.post.authorUsername, username: o.post.authorUsername, avatar: avatarFor(o.post.authorAvatar, o.post.authorEmail) } : null }, userId: o.post.userId, reports: o.reports, reasons: o.reasons, lastAt: o.lastAt })),
      }
    },
    /** Admin: hide, restore, delete, or dismiss the reports on a post. */
    async agoraModerate(user: SessionUser | null, input: unknown): Promise<Record<string, never>> {
      needAdmin(user)
      const i = (input && typeof input === 'object' ? input : {}) as Record<string, unknown>
      const pid = id(i.id)
      const row = await posts.get(pid)
      if (!row) throw new AppError('not_found')
      switch (i.action) {
        case 'hide': await posts.setState(pid, 'hidden'); break
        case 'restore': await posts.setState(pid, 'visible'); break
        case 'delete': await posts.setState(pid, 'deleted'); break
        case 'dismiss': break
        default: throw new AppError('invalid_input')
      }
      await posts.resolveReports(pid, now())
      return {}
    },
  }
}


