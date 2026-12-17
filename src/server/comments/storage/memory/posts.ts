/* «انجمن» in memory: the same contract as the SQLite adapter, without persistence. */
import type { FeedQuery, PostRepository, PostRow, PostState, ReportedPost } from '../postTypes'
import type { User } from '../types'

interface Rec { id: number; userId: number; parentId: number | null; rootId: number; depth: number; path: string; body: string; hash: string; topic: string; state: PostState; likeCount: number; replyCount: number; threadCount: number; createdAt: number }

export function memoryPosts(users: Map<number, User>, follows: { a: number; b: number }[]) {
  const posts = new Map<number, Rec>()
  const likes: { postId: number; userId: number; at: number }[] = []
  const marks: { postId: number; userId: number; at: number }[] = []
  const tags: { postId: number; tag: string; at: number }[] = []
  const reports: { postId: number; userId: number; reason: string; at: number; resolvedAt: number | null }[] = []
  const seen = new Map<number, number>()
  let seq = 0

  const row = (p: Rec): PostRow => {
    const u = users.get(p.userId)
    const parent = p.parentId != null ? posts.get(p.parentId) : undefined
    const pu = parent ? users.get(parent.userId) : undefined
    return {
      id: p.id, userId: p.userId, parentId: p.parentId, rootId: p.rootId, depth: p.depth, path: p.path, body: p.body, topic: p.topic, state: p.state,
      likeCount: p.likeCount, replyCount: p.replyCount, threadCount: p.threadCount, createdAt: p.createdAt,
      authorName: u?.displayName ?? null, authorUsername: u?.username ?? null, authorAvatar: u?.avatar ?? null, authorEmail: u?.email ?? '', authorBlocked: !!u?.blocked,
      replyToName: pu?.displayName ?? null, replyToUsername: pu?.username ?? null,
    }
  }
  const shown = (p: Rec) => p.state === 'visible' && !users.get(p.userId)?.blocked
  const listable = (p: Rec) => shown(p) || p.replyCount > 0
  const top = (a: Rec, b: Rec) => b.likeCount - a.likeCount || b.replyCount - a.replyCount || a.id - b.id

  const repo: PostRepository = {
    async add(p) {
      let rootId = 0, depth = 0, path = ''
      const ancestors: number[] = []
      if (p.parentId != null) {
        const parent = posts.get(p.parentId)
        if (!parent) return null
        rootId = parent.rootId; depth = parent.depth + 1
        path = `${parent.path || '.'}${parent.id}.`
        ancestors.push(...path.split('.').filter(Boolean).map(Number))
      }
      const id = ++seq
      const rec: Rec = { id, userId: p.userId, parentId: p.parentId, rootId: p.parentId == null ? id : rootId, depth, path, body: p.body, hash: p.bodyHash, topic: p.topic, state: 'visible', likeCount: 0, replyCount: 0, threadCount: 0, createdAt: p.createdAt }
      posts.set(id, rec)
      if (p.parentId != null) { posts.get(p.parentId)!.replyCount++; for (const a of ancestors) posts.get(a)!.threadCount++ }
      for (const tag of p.tags) tags.push({ postId: id, tag, at: p.createdAt })
      return row(rec)
    },
    async get(id) { const p = posts.get(id); return p ? row(p) : null },
    async getMany(ids) { return ids.map((i) => posts.get(i)).filter((p): p is Rec => !!p).sort((a, b) => a.id - b.id).map(row) },
    async feed(q: FeedQuery) {
      let list = [...posts.values()].filter((p) => shown(p))
      if (q.scope !== 'user' && q.scope !== 'bookmarks' && q.scope !== 'liked') list = list.filter((p) => p.parentId == null)
      if (q.scope === 'following') { const f = new Set(follows.filter((x) => x.a === q.viewerId).map((x) => x.b)); list = list.filter((p) => f.has(p.userId)) }
      if (q.scope === 'user') list = list.filter((p) => p.userId === q.authorId && (!q.only || (q.only === 'posts') === (p.parentId == null)))
      if (q.scope === 'tag') { const ids = new Set(tags.filter((t) => t.tag === q.tag).map((t) => t.postId)); list = list.filter((p) => ids.has(p.id)) }
      if (q.scope === 'hot') {
        list = list.filter((p) => p.createdAt >= (q.since ?? 0)).sort((a, b) => (b.likeCount + 2 * b.replyCount) - (a.likeCount + 2 * a.replyCount) || b.id - a.id)
        return list.slice(q.offset ?? 0, (q.offset ?? 0) + q.limit).map(row)
      }
      if (q.scope === 'bookmarks') {
        const mine = marks.filter((m) => m.userId === q.viewerId).sort((a, b) => b.at - a.at || b.postId - a.postId)
        const byId = new Map(list.map((p) => [p.id, p]))
        const ordered = mine.map((m) => byId.get(m.postId)).filter((p): p is Rec => !!p)
        return ordered.slice(q.offset ?? 0, (q.offset ?? 0) + q.limit).map(row)
      }
      if (q.scope === 'liked') {
        const mine = likes.filter((l) => l.userId === q.authorId).sort((a, b) => b.at - a.at || b.postId - a.postId)
        const byId = new Map(list.map((p) => [p.id, p]))
        return mine.map((l) => byId.get(l.postId)).filter((p): p is Rec => !!p).slice(q.offset ?? 0, (q.offset ?? 0) + q.limit).map(row)
      }
      list = list.sort((a, b) => b.id - a.id)
      if (q.before != null) list = list.filter((p) => p.id < q.before!)
      return list.slice(0, q.limit).map(row)
    },
    async replies(parentId, q) {
      const list = [...posts.values()].filter((p) => p.parentId === parentId && listable(p))
      list.sort(q.sort === 'new' ? (a, b) => b.id - a.id : top)
      return list.slice(q.offset, q.offset + q.limit).map(row)
    },
    async previews(parentIds, per) {
      const out: Rec[] = []
      for (const id of [...new Set(parentIds)].sort((a, b) => a - b)) {
        out.push(...[...posts.values()].filter((p) => p.parentId === id && listable(p)).sort(top).slice(0, per))
      }
      return out.map(row)
    },
    async setLike(postId, userId, on, at) {
      const p = posts.get(postId)
      if (!p) return null
      const i = likes.findIndex((l) => l.postId === postId && l.userId === userId)
      if (on && i < 0) { likes.push({ postId, userId, at }); p.likeCount++ }
      if (!on && i >= 0) { likes.splice(i, 1); p.likeCount = Math.max(0, p.likeCount - 1) }
      return p.likeCount
    },
    async likedAmong(userId, ids) { return likes.filter((l) => l.userId === userId && ids.includes(l.postId)).map((l) => l.postId) },
    async setBookmark(postId, userId, on, at) {
      if (!posts.has(postId)) return false
      const i = marks.findIndex((m) => m.postId === postId && m.userId === userId)
      if (on && i < 0) marks.push({ postId, userId, at })
      if (!on && i >= 0) marks.splice(i, 1)
      return true
    },
    async bookmarkedAmong(userId, ids) { return marks.filter((m) => m.userId === userId && ids.includes(m.postId)).map((m) => m.postId) },
    async setState(id, state) {
      const p = posts.get(id)
      if (!p || p.state === state || p.state === 'deleted') return false
      p.state = state
      if (state === 'deleted') { p.body = ''; p.topic = ''; for (let i = tags.length - 1; i >= 0; i--) if (tags[i].postId === id) tags.splice(i, 1) }
      return true
    },
    async report(postId, userId, reason, at) {
      if (!reports.some((r) => r.postId === postId && r.userId === userId)) reports.push({ postId, userId, reason, at, resolvedAt: null })
      return reports.filter((r) => r.postId === postId && r.resolvedAt == null).length
    },
    async openReports(limit) {
      const by = new Map<number, typeof reports>()
      for (const r of reports) if (r.resolvedAt == null) by.set(r.postId, [...(by.get(r.postId) ?? []), r])
      const out: ReportedPost[] = []
      for (const [id, list] of by) {
        const p = posts.get(id)
        if (p) out.push({ post: row(p), reports: list.length, reasons: list.sort((a, b) => a.at - b.at).map((r) => r.reason), lastAt: Math.max(...list.map((r) => r.at)) })
      }
      return out.sort((a, b) => b.reports - a.reports || b.lastAt - a.lastAt).slice(0, limit)
    },
    async resolveReports(postId, at) { for (const r of reports) if (r.postId === postId && r.resolvedAt == null) r.resolvedAt = at },
    async countHash(userId, hash, since) { return [...posts.values()].filter((p) => p.hash === hash && p.createdAt >= since && (userId == null || p.userId === userId)).length },
    async topTags(since, limit) {
      const m = new Map<string, { n: number; last: number }>()
      for (const t of tags) {
        const p = posts.get(t.postId)
        if (t.at < since || !p || p.state !== 'visible') continue
        const x = m.get(t.tag) ?? { n: 0, last: 0 }
        m.set(t.tag, { n: x.n + 1, last: Math.max(x.last, t.at) })
      }
      return [...m].sort((a, b) => b[1].n - a[1].n || b[1].last - a[1].last).slice(0, limit).map(([tag, x]) => ({ tag, count: x.n }))
    },
    async countByUser(userId) { return [...posts.values()].filter((p) => p.userId === userId && p.state === 'visible').length },
    async standing(userId) {
      const mine = [...posts.values()].filter((p) => p.userId === userId && p.state === 'visible')
      return { posts: mine.length, threads: mine.filter((p) => p.parentId == null).length, likes: mine.reduce((a, p) => a + p.likeCount, 0), liked: likes.filter((l) => l.userId === userId).length }
    },
    async notifications(userId, limit) {
      const replies = [...posts.values()].filter((p) => p.state === 'visible' && p.userId !== userId && p.parentId != null && posts.get(p.parentId)?.userId === userId && !users.get(p.userId)?.blocked)
        .sort((a, b) => b.id - a.id).slice(0, limit).map(row)
      const likesOut: { post: PostRow; count: number; lastAt: number }[] = []
      for (const p of posts.values()) {
        if (p.userId !== userId || p.state !== 'visible') continue
        const ls = likes.filter((l) => l.postId === p.id && l.userId !== userId)
        if (ls.length) likesOut.push({ post: row(p), count: ls.length, lastAt: Math.max(...ls.map((l) => l.at)) })
      }
      return { replies, likes: likesOut.sort((a, b) => b.lastAt - a.lastAt).slice(0, limit) }
    },
    async unread(userId) {
      const at = seen.get(userId) ?? 0
      const replies = [...posts.values()].filter((p) => p.state === 'visible' && p.userId !== userId && p.parentId != null && posts.get(p.parentId)?.userId === userId && p.createdAt > at).length
      const liked = new Set(likes.filter((l) => l.userId !== userId && l.at > at && posts.get(l.postId)?.userId === userId).map((l) => l.postId)).size
      return replies + liked
    },
    async markSeen(userId, at) { seen.set(userId, at) },
  }

  /** the account is gone: its posts, and the answers under them, go too (as the database's cascade does) */
  function dropUser(id: number) {
    const gone = new Set([...posts.values()].filter((p) => p.userId === id).map((p) => p.id))
    let grew = true
    while (grew) { grew = false; for (const p of posts.values()) if (!gone.has(p.id) && p.parentId != null && gone.has(p.parentId)) { gone.add(p.id); grew = true } }
    for (const g of gone) posts.delete(g)
    for (const list of [likes, marks, tags, reports] as { postId: number; userId?: number }[][]) {
      for (let i = list.length - 1; i >= 0; i--) if (gone.has(list[i].postId) || list[i].userId === id) list.splice(i, 1)
    }
    seen.delete(id)
  }
  return { repo, dropUser }
}
