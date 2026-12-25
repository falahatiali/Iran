/* «انجمن» in SQLite: posts, answers, likes, bookmarks, tags, reports. Counts (likes, answers, whole thread) are kept on
 * the post so a page of posts is one query; the author and the author of the post answered come joined in. */
import type { FeedQuery, PostRepository, PostRow, PostState } from '../postTypes'
import type { Store } from './client'

type Row = Record<string, unknown>
const s = (v: unknown) => (v == null ? null : String(v))
const marks = (k: number) => Array.from({ length: k }, () => '?').join(',')

const toPost = (r: Row): PostRow => ({
  id: Number(r.id), userId: Number(r.user_id), parentId: r.parent_id == null ? null : Number(r.parent_id), rootId: Number(r.root_id),
  depth: Number(r.depth), path: String(r.path), body: String(r.body), topic: String(r.topic), state: String(r.state) as PostState,
  likeCount: Number(r.like_count), replyCount: Number(r.reply_count), threadCount: Number(r.thread_count), createdAt: Number(r.created_at),
  authorName: s(r.a_name), authorUsername: s(r.a_username), authorAvatar: s(r.a_avatar), authorEmail: String(r.a_email), authorBlocked: !!Number(r.a_blocked),
  replyToName: s(r.pa_name), replyToUsername: s(r.pa_username),
})

const COLS = `p.*, u.username AS a_username, u.display_name AS a_name, u.avatar AS a_avatar, u.email AS a_email, u.blocked AS a_blocked,
  pu.username AS pa_username, pu.display_name AS pa_name`
const JOINS = `JOIN users u ON u.id = p.user_id LEFT JOIN posts pp ON pp.id = p.parent_id LEFT JOIN users pu ON pu.id = pp.user_id`
/** a post worth listing: shown, or hidden/deleted but still holding answers, so the thread stays whole */
const LISTABLE = `((p.state = 'visible' AND u.blocked = 0) OR p.reply_count > 0)`
const SELECT = `SELECT ${COLS} FROM posts p ${JOINS}`

export function postsRepo(db: Store): PostRepository {
  /** SQLite is told which index to walk; PostgreSQL's planner chooses for itself */
  const hint = (index: string) => (db.dialect === 'sqlite' ? `INDEXED BY ${index}` : '')
  const one = async (id: number) => {
    const r = await db.get<Row>(`${SELECT} WHERE p.id = ?`, [id])
    return r ? toPost(r) : null
  }
  return {
    async add(p) {
      let rootId = 0, depth = 0, path = ''
      let ancestors: number[] = []
      if (p.parentId != null) {
        const parent = await db.get<Row>('SELECT id, root_id, depth, path FROM posts WHERE id = ?', [p.parentId])
        if (!parent) return null
        rootId = Number(parent.root_id); depth = Number(parent.depth) + 1
        path = `${String(parent.path) || '.'}${Number(parent.id)}.`
        ancestors = path.split('.').filter(Boolean).map(Number)
      }
      const made = await db.get<Row>(
        `INSERT INTO posts (user_id, parent_id, root_id, depth, path, body, body_hash, topic, created_at) VALUES (?,?,?,?,?,?,?,?,?) RETURNING id`,
        [p.userId, p.parentId, rootId, depth, path, p.body, p.bodyHash, p.topic, p.createdAt])
      const id = Number(made!.id)
      const stmts: { sql: string; args?: unknown[] }[] = []
      if (p.parentId == null) stmts.push({ sql: 'UPDATE posts SET root_id = id WHERE id = ?', args: [id] })
      else {
        stmts.push({ sql: 'UPDATE posts SET reply_count = reply_count + 1 WHERE id = ?', args: [p.parentId] })
        stmts.push({ sql: `UPDATE posts SET thread_count = thread_count + 1 WHERE id IN (${marks(ancestors.length)})`, args: ancestors })
      }
      for (const tag of p.tags) stmts.push({ sql: 'INSERT INTO post_tags (post_id, tag, created_at) VALUES (?,?,?) ON CONFLICT DO NOTHING', args: [id, tag, p.createdAt] })
      await db.tx(stmts)
      return (await one(id))!
    },
    get: one,
    async getMany(ids) {
      if (!ids.length) return []
      return (await db.all<Row>(`${SELECT} WHERE p.id IN (${marks(ids.length)}) ORDER BY p.id`, ids)).map(toPost)
    },
    async feed(q: FeedQuery) {
      const where: string[] = []
      const args: unknown[] = []
      let from = `${SELECT}`
      let order = 'p.id DESC'
      let top = true
      switch (q.scope) {
        case 'following':
          where.push('p.user_id IN (SELECT followee_id FROM follows WHERE follower_id = ?)'); args.push(q.viewerId ?? 0)
          break
        case 'user':
          where.push('p.user_id = ?'); args.push(q.authorId ?? 0); top = false
          if (q.only) where.push(q.only === 'posts' ? 'p.parent_id IS NULL' : 'p.parent_id IS NOT NULL')
          break
        case 'liked':
          from = `SELECT ${COLS} FROM post_likes l JOIN posts p ON p.id = l.post_id ${JOINS}`
          where.push('l.user_id = ?'); args.push(q.authorId ?? 0); order = 'l.created_at DESC, p.id DESC'; top = false
          break
        case 'tag':
          where.push('p.id IN (SELECT post_id FROM post_tags WHERE tag = ?)'); args.push(q.tag ?? '')
          break
        case 'bookmarks':
          from = `SELECT ${COLS} FROM post_bookmarks b JOIN posts p ON p.id = b.post_id ${JOINS}`
          where.push('b.user_id = ?'); args.push(q.viewerId ?? 0); order = 'b.created_at DESC, p.id DESC'; top = false
          break
        case 'hot':
          // the time-ordered partial index of top-level posts: a look-back of seven days touches only those rows
          from = `SELECT ${COLS} FROM posts p ${hint('idx_posts_hot')} ${JOINS}`
          where.push('p.created_at >= ?'); args.push(q.since ?? 0); order = '(p.like_count + 2 * p.reply_count) DESC, p.id DESC'
          break
        default: break
      }
      if (top) where.push('p.parent_id IS NULL')
      // a list shows only what is shown: a hidden or deleted post is left out here (a thread keeps it as a placeholder)
      where.push(`p.state = 'visible' AND u.blocked = 0`)
      if (q.before != null && q.scope !== 'hot' && q.scope !== 'bookmarks' && q.scope !== 'liked') { where.push('p.id < ?'); args.push(q.before) }
      const sql = `${from} WHERE ${where.join(' AND ')} ORDER BY ${order} LIMIT ? OFFSET ?`
      const offset = q.scope === 'hot' || q.scope === 'bookmarks' || q.scope === 'liked' ? q.offset ?? 0 : 0
      return (await db.all<Row>(sql, [...args, q.limit, offset])).map(toPost)
    },
    async replies(parentId, q) {
      const order = q.sort === 'new' ? 'p.id DESC' : 'p.like_count DESC, p.reply_count DESC, p.id'
      return (await db.all<Row>(`${SELECT} WHERE p.parent_id = ? AND ${LISTABLE} ORDER BY ${order} LIMIT ? OFFSET ?`, [parentId, q.limit, q.offset])).map(toPost)
    },
    async previews(parentIds, per) {
      if (!parentIds.length) return []
      const ranked = `SELECT ${COLS}, ROW_NUMBER() OVER (PARTITION BY p.parent_id ORDER BY p.like_count DESC, p.reply_count DESC, p.id) AS rn
        FROM posts p ${JOINS} WHERE p.parent_id IN (${marks(parentIds.length)}) AND ${LISTABLE}`
      return (await db.all<Row>(`SELECT * FROM (${ranked}) WHERE rn <= ? ORDER BY parent_id, rn`, [...parentIds, per])).map(toPost)
    },
    async setLike(postId, userId, on, at) {
      const exists = await db.get<Row>('SELECT 1 AS x FROM posts WHERE id = ?', [postId])
      if (!exists) return null
      if (on) {
        if (await db.run('INSERT INTO post_likes (post_id, user_id, created_at) VALUES (?,?,?) ON CONFLICT DO NOTHING', [postId, userId, at])) {
          await db.run('UPDATE posts SET like_count = like_count + 1 WHERE id = ?', [postId])
        }
      } else if (await db.run('DELETE FROM post_likes WHERE post_id = ? AND user_id = ?', [postId, userId])) {
        await db.run('UPDATE posts SET like_count = CASE WHEN like_count > 0 THEN like_count - 1 ELSE 0 END WHERE id = ?', [postId])
      }
      return Number((await db.get<Row>('SELECT like_count FROM posts WHERE id = ?', [postId]))!.like_count)
    },
    async likedAmong(userId, ids) {
      if (!ids.length) return []
      return (await db.all<Row>(`SELECT post_id FROM post_likes WHERE user_id = ? AND post_id IN (${marks(ids.length)})`, [userId, ...ids])).map((r) => Number(r.post_id))
    },
    async setBookmark(postId, userId, on, at) {
      if (!(await db.get<Row>('SELECT 1 AS x FROM posts WHERE id = ?', [postId]))) return false
      if (on) await db.run('INSERT INTO post_bookmarks (post_id, user_id, created_at) VALUES (?,?,?) ON CONFLICT DO NOTHING', [postId, userId, at])
      else await db.run('DELETE FROM post_bookmarks WHERE post_id = ? AND user_id = ?', [postId, userId])
      return true
    },
    async bookmarkedAmong(userId, ids) {
      if (!ids.length) return []
      return (await db.all<Row>(`SELECT post_id FROM post_bookmarks WHERE user_id = ? AND post_id IN (${marks(ids.length)})`, [userId, ...ids])).map((r) => Number(r.post_id))
    },
    async setState(id, state) {
      const sql = state === 'deleted' ? `UPDATE posts SET state = 'deleted', body = '', topic = '' WHERE id = ? AND state <> 'deleted'` : `UPDATE posts SET state = ? WHERE id = ? AND state <> ? AND state <> 'deleted'`
      const changed = state === 'deleted' ? await db.run(sql, [id]) : await db.run(sql, [state, id, state])
      if (changed && state === 'deleted') await db.run('DELETE FROM post_tags WHERE post_id = ?', [id])
      return changed > 0
    },
    async report(postId, userId, reason, at) {
      await db.run('INSERT INTO post_reports (post_id, user_id, reason, created_at) VALUES (?,?,?,?) ON CONFLICT DO NOTHING', [postId, userId, reason, at])
      return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM post_reports WHERE post_id = ? AND resolved_at IS NULL', [postId]))!.n)
    },
    async openReports(limit) {
      const groups = await db.all<Row>(`SELECT post_id, COUNT(*) AS n, MAX(created_at) AS last FROM post_reports WHERE resolved_at IS NULL
        GROUP BY post_id ORDER BY n DESC, last DESC LIMIT ?`, [limit])
      if (!groups.length) return []
      const ids = groups.map((g) => Number(g.post_id))
      const posts = new Map((await db.all<Row>(`${SELECT} WHERE p.id IN (${marks(ids.length)})`, ids)).map((r) => [Number(r.id), toPost(r)]))
      const reasons = await db.all<Row>(`SELECT post_id, reason FROM post_reports WHERE resolved_at IS NULL AND post_id IN (${marks(ids.length)}) ORDER BY created_at`, ids)
      return groups.flatMap((g) => {
        const post = posts.get(Number(g.post_id))
        return post ? [{ post, reports: Number(g.n), lastAt: Number(g.last), reasons: reasons.filter((r) => Number(r.post_id) === post.id).map((r) => String(r.reason)) }] : []
      })
    },
    async resolveReports(postId, at) {
      await db.run('UPDATE post_reports SET resolved_at = ? WHERE post_id = ? AND resolved_at IS NULL', [at, postId])
    },
    async countHash(userId, hash, since) {
      const r = userId == null
        ? await db.get<Row>('SELECT COUNT(*) AS n FROM posts WHERE body_hash = ? AND created_at >= ?', [hash, since])
        : await db.get<Row>('SELECT COUNT(*) AS n FROM posts WHERE user_id = ? AND body_hash = ? AND created_at >= ?', [userId, hash, since])
      return Number(r!.n)
    },
    async topTags(since, limit) {
      return (await db.all<Row>(`SELECT t.tag, COUNT(*) AS n FROM post_tags t ${hint('idx_post_tags_recent')} JOIN posts p ON p.id = t.post_id WHERE t.created_at >= ? AND p.state = 'visible'
        GROUP BY t.tag ORDER BY n DESC, MAX(t.created_at) DESC LIMIT ?`, [since, limit])).map((r) => ({ tag: String(r.tag), count: Number(r.n) }))
    },
    async countByUser(userId) {
      return Number((await db.get<Row>(`SELECT COUNT(*) AS n FROM posts WHERE user_id = ? AND state = 'visible'`, [userId]))!.n)
    },
    async standing(userId) {
      const r = (await db.get<Row>(`SELECT COUNT(*) AS posts, SUM(CASE WHEN parent_id IS NULL THEN 1 ELSE 0 END) AS threads, SUM(like_count) AS likes
        FROM posts WHERE user_id = ? AND state = 'visible'`, [userId]))!
      const l = await db.get<Row>('SELECT COUNT(*) AS n FROM post_likes WHERE user_id = ?', [userId])
      return { posts: Number(r.posts), threads: Number(r.threads ?? 0), likes: Number(r.likes ?? 0), liked: Number(l?.n ?? 0) }
    },
    async notifications(userId, limit) {
      const replies = (await db.all<Row>(`${SELECT} WHERE pp.user_id = ? AND p.user_id <> ? AND p.state = 'visible' AND u.blocked = 0 ORDER BY p.id DESC LIMIT ?`, [userId, userId, limit])).map(toPost)
      const groups = await db.all<Row>(`SELECT l.post_id, COUNT(*) AS n, MAX(l.created_at) AS last FROM post_likes l JOIN posts p ON p.id = l.post_id
        WHERE p.user_id = ? AND l.user_id <> ? AND p.state = 'visible' GROUP BY l.post_id ORDER BY last DESC LIMIT ?`, [userId, userId, limit])
      const posts = groups.length ? new Map((await db.all<Row>(`${SELECT} WHERE p.id IN (${marks(groups.length)})`, groups.map((g) => Number(g.post_id)))).map((r) => [Number(r.id), toPost(r)])) : new Map<number, PostRow>()
      return { replies, likes: groups.flatMap((g) => { const post = posts.get(Number(g.post_id)); return post ? [{ post, count: Number(g.n), lastAt: Number(g.last) }] : [] }) }
    },
    async unread(userId) {
      const seen = Number((await db.get<Row>('SELECT seen_at FROM post_seen WHERE user_id = ?', [userId]))?.seen_at ?? 0)
      const r = await db.get<Row>(`SELECT
        (SELECT COUNT(*) FROM posts p JOIN posts pp ON pp.id = p.parent_id WHERE pp.user_id = ? AND p.user_id <> ? AND p.state = 'visible' AND p.created_at > ?)
        + (SELECT COUNT(DISTINCT l.post_id) FROM post_likes l JOIN posts p ON p.id = l.post_id WHERE p.user_id = ? AND l.user_id <> ? AND l.created_at > ?) AS n`,
        [userId, userId, seen, userId, userId, seen])
      return Number(r!.n)
    },
    async markSeen(userId, at) {
      await db.run(`INSERT INTO post_seen (user_id, seen_at) VALUES (?, ?) ON CONFLICT (user_id) DO UPDATE SET seen_at = excluded.seen_at`, [userId, at])
    },
  }
}
