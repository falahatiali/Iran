/* SQLite adapter (libSQL client: a local file, or Turso via a libsql:// URL). The only place with SQL. */
import { realEmail } from '../../../../lib/accountEmail'
import type { CommentStatus } from '../../../../lib/commentTypes'
import type { AdminUserRecord, AdminUserStatus, Contribution, ContributionStatus, BirthdayField, BirthdayFilter, BirthdayLookup, Comment, EmailToken, EmailTokenKind, GanjPlayer, GanjStage, LoginCode, ReadingEntry, Session, Storage, StorageFactory, Subscription, SubscriptionChannel, SubscriptionKind, User } from '../types'
import { commentsDbUrl, openStore, type Store } from './client'
import { dayOf, greater, lesser, likeOp, monthDay, type Dialect } from '../../../db/store'
import { openPgReaders } from '../../../db/readers'
import { postsRepo } from './posts'
import { journeyRepo } from './journey'
import { audienceRepo } from './audience'
import { staffRepo } from './staff'

type Row = Record<string, unknown>
const n = (v: unknown) => (v == null ? null : Number(v))
const s = (v: unknown) => (v == null ? null : String(v))
const marks = (k: number) => Array.from({ length: k }, () => '?').join(',')
/** literal substring for LIKE: %, _ and \ are themselves */
const escapeLike = (s: string) => s.replace(/\\/g, '\\\\').replace(/%/g, '\\%').replace(/_/g, '\\_')
const toAdminUser = (r: Row): AdminUserRecord => ({
  id: Number(r.id), email: realEmail(String(r.email)), displayName: s(r.display_name), username: s(r.username),
  blocked: !!Number(r.blocked), createdAt: Number(r.created_at), lastLoginAt: n(r.last_login_at),
  emailVerifiedAt: n(r.email_verified_at), lastSeenAt: n(r.last_seen_at), lastAuthMethod: s(r.last_auth_method),
})
/** the admin list's WHERE: the search (one group, so later conditions cannot slip into its ORs), the status, the date */
const adminWhere = (q: { search?: string; status?: AdminUserStatus; createdSince?: number }, LIKE = 'LIKE') => {
  const parts: string[] = []
  const args: unknown[] = []
  const text = q.search?.trim()
  if (text) {
    const like = `%${escapeLike(text)}%`
    parts.push(`(u.email ${LIKE} ? ESCAPE '\\' OR COALESCE(u.display_name, '') ${LIKE} ? ESCAPE '\\' OR COALESCE(u.username, '') ${LIKE} ? ESCAPE '\\')`)
    args.push(like, like, like)
  }
  if (q.status === 'blocked') parts.push('u.blocked = 1')
  else if (q.status === 'verified') parts.push('u.email_verified_at IS NOT NULL')
  else if (q.status === 'unverified') parts.push('u.email_verified_at IS NULL')
  if (q.createdSince != null) { parts.push('u.created_at >= ?'); args.push(q.createdSince) }
  return { sql: parts.length ? ` WHERE ${parts.join(' AND ')}` : '', args }
}
const adminUserFrom = `FROM users u
LEFT JOIN sessions s ON s.id_hash = (
  SELECT s2.id_hash FROM sessions s2 WHERE s2.user_id = u.id
  ORDER BY s2.last_seen_at DESC, s2.created_at DESC, s2.id_hash LIMIT 1
)`
const adminUserSelect = `SELECT u.id, u.email, u.display_name, u.username, u.blocked, u.created_at, u.last_login_at, u.email_verified_at,
  s.last_seen_at, s.auth_method AS last_auth_method ${adminUserFrom}`


const toGanjPlayer = (r: Row): GanjPlayer => ({
  userId: Number(r.user_id), startedAt: Number(r.started_at), lastAt: Number(r.last_at), stage: Number(r.stage),
  finishedAt: n(r.finished_at), flagged: Number(r.flagged) === 1, excluded: Number(r.barred) === 1, mode: Number(r.mode ?? 1),
  suspicion: Number(r.suspicion ?? 0), warned: Number(r.warned ?? 0) === 1, penalty: Number(r.penalty ?? 0),
})
const toGanjStage = (r: Row): GanjStage => ({
  stage: Number(r.stage), variant: Number(r.variant), openedAt: Number(r.opened_at), solvedAt: n(r.solved_at),
  wrong: Number(r.wrong), streak: Number(r.streak), hints: Number(r.hints), lockedUntil: n(r.locked_until), points: Number(r.points ?? 0),
})

const toSubscription = (r: Row): Subscription => ({
  id: Number(r.id), kind: String(r.kind) as SubscriptionKind, channel: String(r.channel) as SubscriptionChannel, address: String(r.address),
  month: n(r.jalali_month), day: n(r.jalali_day), createdAt: Number(r.created_at),
})

/* birthday_lookups: domain field ⇄ column, in table order */
const BDAY_COLS = [
  ['createdAt', 'created_at'], ['calendar', 'calendar'], ['month', 'month'], ['day', 'day'], ['year', 'year'],
  ['jalaliMonth', 'jalali_month'], ['jalaliDay', 'jalali_day'], ['jalaliYear', 'jalali_year'],
  ['gregorianMonth', 'gregorian_month'], ['gregorianDay', 'gregorian_day'], ['gregorianYear', 'gregorian_year'], ['birthTime', 'birth_time'], ['birthTz', 'birth_tz'],
  ['userId', 'user_id'], ['source', 'source'], ['telegramUserId', 'telegram_user_id'], ['device', 'device'], ['os', 'os'],
  ['osVersion', 'os_version'], ['browser', 'browser'], ['browserVersion', 'browser_version'], ['userAgent', 'user_agent'],
  ['language', 'language'], ['clientLanguage', 'client_language'], ['tzOffset', 'tz_offset'], ['timeZone', 'time_zone'],
  ['screenW', 'screen_w'], ['screenH', 'screen_h'], ['referrerHost', 'referrer_host'], ['utmSource', 'utm_source'],
  ['utmMedium', 'utm_medium'], ['utmCampaign', 'utm_campaign'], ['country', 'country'], ['ipHash', 'ip_hash'],
  ['visitorHash', 'visitor_hash'], ['path', 'path'],
] as const
const BDAY_NUM = new Set(['createdAt', 'month', 'day', 'year', 'jalaliMonth', 'jalaliDay', 'jalaliYear', 'gregorianMonth', 'gregorianDay', 'gregorianYear', 'userId', 'telegramUserId', 'tzOffset', 'screenW', 'screenH'])
const toBirthday = (r: Row): BirthdayLookup => {
  const o: Record<string, unknown> = { id: Number(r.id), sharedAt: n(r.shared_at), shareMethod: s(r.share_method) }
  for (const [k, c] of BDAY_COLS) o[k] = BDAY_NUM.has(k) ? n(r[c]) : s(r[c])
  return o as unknown as BirthdayLookup
}
/** Tehran has kept UTC+3:30 all year since 1401 (2022); the lookups table is newer than that. */
const TEHRAN_SEC = 12_600
const bdayGroup = (d: Dialect): Record<BirthdayField, string> => ({
  birthday: monthDay(d, 'jalali_month', 'jalali_day'), jalaliMonth: 'CAST(jalali_month AS TEXT)', device: 'device', os: 'os',
  browser: 'browser', source: 'source', country: 'country', calendar: 'calendar', referrerHost: 'referrer_host', utmSource: 'utm_source',
  language: 'lower(substr(language, 1, 2))', createdDay: dayOf(d, 'created_at', TEHRAN_SEC * 1000),
})
const bdayWhere = (f: BirthdayFilter = {}) => {
  const w: string[] = []
  const args: unknown[] = []
  if (f.since != null) { w.push('created_at >= ?'); args.push(f.since) }
  if (f.shared != null) w.push(f.shared ? 'shared_at IS NOT NULL' : 'shared_at IS NULL')
  if (f.withYear != null) w.push(f.withYear ? 'year IS NOT NULL' : 'year IS NULL')
  if (f.signedIn != null) w.push(f.signedIn ? 'user_id IS NOT NULL' : 'user_id IS NULL')
  return { sql: w.length ? ` WHERE ${w.join(' AND ')}` : '', args }
}

const toUser = (r: Row): User => ({
  id: Number(r.id), email: String(r.email), displayName: s(r.display_name), passwordHash: s(r.password_hash),
  blocked: !!Number(r.blocked), createdAt: Number(r.created_at), lastLoginAt: n(r.last_login_at),
  username: s(r.username), emailVerifiedAt: n(r.email_verified_at), bio: s(r.bio), avatar: s(r.avatar),
  profilePublic: r.profile_public == null ? true : !!Number(r.profile_public), showReading: r.show_reading == null ? true : !!Number(r.show_reading),
  showFavorites: r.show_favorites == null ? true : !!Number(r.show_favorites), showLikes: !!Number(r.show_likes ?? 0), journeyOff: !!Number(r.journey_off ?? 0),
})
const toToken = (r: Row): EmailToken => ({
  idHash: String(r.id_hash), kind: String(r.kind) as EmailTokenKind, userId: Number(r.user_id), email: String(r.email), payload: s(r.payload),
  createdAt: Number(r.created_at), expiresAt: Number(r.expires_at), consumedAt: n(r.consumed_at),
})
const toReading = (r: Row): ReadingEntry => ({
  key: String(r.item_key), path: String(r.path), title: String(r.title), kind: String(r.kind), percent: Number(r.percent),
  updatedAt: Number(r.updated_at), completedAt: n(r.completed_at),
})
const isUnique = (e: unknown) => /UNIQUE|constraint/i.test(e instanceof Error ? e.message : String(e))
const toCode = (r: Row): LoginCode => ({
  id: String(r.id), email: String(r.email), codeHash: String(r.code_hash), createdAt: Number(r.created_at),
  expiresAt: Number(r.expires_at), attempts: Number(r.attempts), consumedAt: n(r.consumed_at), ipHash: s(r.ip_hash),
})
const toSession = (r: Row): Session => ({
  idHash: String(r.id_hash), userId: Number(r.user_id), authMethod: String(r.auth_method), createdAt: Number(r.created_at),
  expiresAt: Number(r.expires_at), lastSeenAt: Number(r.last_seen_at), deviceId: s(r.device_id), userAgent: s(r.user_agent), ipHash: s(r.ip_hash),
  persistent: r.persistent == null ? true : !!Number(r.persistent),
})
const toContribution = (r: Row): Contribution => ({
  id: Number(r.id), userId: Number(r.user_id), page: String(r.page), kind: String(r.kind), quote: String(r.quote), proposal: String(r.proposal),
  source: String(r.source), status: String(r.status) as ContributionStatus, adminNote: String(r.admin_note), createdAt: Number(r.created_at),
  decidedAt: r.decided_at == null ? null : Number(r.decided_at),
})

const toComment = (r: Row): Comment => ({
  id: Number(r.id), pagePath: String(r.page_path), anchor: String(r.anchor), quote: s(r.quote), blockText: s(r.block_text),
  parentId: n(r.parent_id), userId: Number(r.user_id), body: String(r.body), status: r.status as CommentStatus,
  isAdmin: !!Number(r.is_admin), locale: String(r.locale), createdAt: Number(r.created_at),
  moderatedAt: n(r.moderated_at), moderatedBy: n(r.moderated_by), ipHash: s(r.ip_hash),
  editedAt: n(r.edited_at), deletedAt: n(r.deleted_at),
})

export function sqliteStorage(db: Store): Storage {
  const LIKE = likeOp(db.dialect)
  return {
    driver: 'sqlite',
    users: {
      async findById(id) { const r = await db.get<Row>('SELECT * FROM users WHERE id = ?', [id]); return r && toUser(r) },
      async findByIds(ids) { return ids.length ? (await db.all<Row>(`SELECT * FROM users WHERE id IN (${marks(ids.length)})`, ids)).map(toUser) : [] },
      async findByEmail(email) { const r = await db.get<Row>('SELECT * FROM users WHERE email = ?', [email]); return r && toUser(r) },
      async ensure(email, now) {
        await db.run('INSERT INTO users (email, created_at) VALUES (?, ?) ON CONFLICT (email) DO NOTHING', [email, now])
        return toUser((await db.get<Row>('SELECT * FROM users WHERE email = ?', [email]))!)
      },
      async recordLogin(id, at) { await db.run('UPDATE users SET last_login_at = ? WHERE id = ?', [at, id]) },
      async setPasswordHash(id, hash) { await db.run('UPDATE users SET password_hash = ? WHERE id = ?', [hash, id]) },
      async setDisplayName(id, name) { await db.run('UPDATE users SET display_name = ? WHERE id = ?', [name, id]) },
      async setBlocked(id, blocked) { await db.run('UPDATE users SET blocked = ? WHERE id = ?', [blocked ? 1 : 0, id]) },
      async findByUsername(u) { const r = await db.get<Row>('SELECT * FROM users WHERE username = ?', [u]); return r && toUser(r) },
      async createUnverified(email, name, now) {
        await db.run('INSERT INTO users (email, display_name, created_at) VALUES (?, ?, ?) ON CONFLICT (email) DO NOTHING', [email, name, now])
        return toUser((await db.get<Row>('SELECT * FROM users WHERE email = ?', [email]))!)
      },
      async markVerified(id, at) { await db.run('UPDATE users SET email_verified_at = COALESCE(email_verified_at, ?) WHERE id = ?', [at, id]) },
      async setEmail(id, email) {
        try { return (await db.run('UPDATE users SET email = ? WHERE id = ?', [email, id])) > 0 } catch (e) { if (isUnique(e)) return false; throw e }
      },
      async updateProfile(id, p) {
        const cols: string[] = []
        const args: unknown[] = []
        const put = (col: string, v: unknown) => { cols.push(`${col} = ?`); args.push(v) }
        if (p.displayName !== undefined) put('display_name', p.displayName)
        if (p.username !== undefined) put('username', p.username)
        if (p.bio !== undefined) put('bio', p.bio)
        if (p.avatar !== undefined) put('avatar', p.avatar)
        if (p.profilePublic !== undefined) put('profile_public', p.profilePublic ? 1 : 0)
        if (p.showReading !== undefined) put('show_reading', p.showReading ? 1 : 0)
        if (p.showFavorites !== undefined) put('show_favorites', p.showFavorites ? 1 : 0)
        if (p.showLikes !== undefined) put('show_likes', p.showLikes ? 1 : 0)
        if (p.journeyOff !== undefined) put('journey_off', p.journeyOff ? 1 : 0)
        if (!cols.length) return true
        try { await db.run(`UPDATE users SET ${cols.join(', ')} WHERE id = ?`, [...args, id]); return true } catch (e) { if (isUnique(e)) return false; throw e }
      },
      async delete(id) { await db.run('DELETE FROM users WHERE id = ?', [id]) },
      async listForAdmin(q) {
        const { sql, args } = adminWhere({ search: q.search, status: q.status }, LIKE)
        return (await db.all<Row>(`${adminUserSelect}${sql} ORDER BY u.created_at DESC, u.id DESC LIMIT ? OFFSET ?`, [...args, q.limit, q.offset])).map(toAdminUser)
      },
      async countForAdmin(q = {}) {
        const { sql, args } = adminWhere(q, LIKE)
        return Number((await db.get<{ c: number }>(`SELECT COUNT(*) AS c FROM users u${sql}`, args))?.c ?? 0)
      },
      async discover(q) {
        const where = ['u.profile_public = 1', 'u.blocked = 0', 'u.username IS NOT NULL']
        const args: unknown[] = []
        if (q.exceptId != null) { where.push('u.id <> ?'); args.push(q.exceptId) }
        const text = q.search?.trim()
        if (text) {
          const like = `%${escapeLike(text)}%`
          where.push(`(COALESCE(u.display_name, '') ${LIKE} ? ESCAPE '\\' OR u.username ${LIKE} ? ESCAPE '\\')`); args.push(like, like)
        }
        const rows = await db.all<Row>(`SELECT u.*, (SELECT COUNT(*) FROM follows f WHERE f.followee_id = u.id) AS followers FROM users u
          WHERE ${where.join(' AND ')} ORDER BY followers DESC, u.created_at DESC, u.id DESC LIMIT ?`, [...args, q.limit])
        return rows.map((r) => ({ user: toUser(r), followers: Number(r.followers) }))
      },
    },
    tokens: {
      async create(t) {
        await db.run('INSERT INTO email_tokens (id_hash, kind, user_id, email, payload, created_at, expires_at, consumed_at) VALUES (?,?,?,?,?,?,?,?)',
          [t.idHash, t.kind, t.userId, t.email, t.payload, t.createdAt, t.expiresAt, t.consumedAt])
      },
      async findByHash(h) { const r = await db.get<Row>('SELECT * FROM email_tokens WHERE id_hash = ?', [h]); return r && toToken(r) },
      async latestFor(userId, kind) {
        const r = await db.get<Row>('SELECT * FROM email_tokens WHERE user_id = ? AND kind = ? AND consumed_at IS NULL ORDER BY created_at DESC, rowid DESC LIMIT 1', [userId, kind])
        return r && toToken(r)
      },
      async consume(h, at) { return (await db.run('UPDATE email_tokens SET consumed_at = ? WHERE id_hash = ? AND consumed_at IS NULL', [at, h])) > 0 },
      async deleteFor(userId, kind) { await db.run('DELETE FROM email_tokens WHERE user_id = ? AND kind = ?', [userId, kind]) },
      async deleteExpiredBefore(t) { await db.run('DELETE FROM email_tokens WHERE expires_at < ?', [t]) },
    },
    codes: {
      async create(c) {
        await db.run('INSERT INTO login_codes (id, email, code_hash, created_at, expires_at, attempts, consumed_at, ip_hash) VALUES (?,?,?,?,?,?,?,?)',
          [c.id, c.email, c.codeHash, c.createdAt, c.expiresAt, c.attempts, c.consumedAt, c.ipHash])
      },
      async findById(id) { const r = await db.get<Row>('SELECT * FROM login_codes WHERE id = ?', [id]); return r && toCode(r) },
      async latestUnconsumed(email) {
        const r = await db.get<Row>('SELECT * FROM login_codes WHERE email = ? AND consumed_at IS NULL ORDER BY created_at DESC, rowid DESC LIMIT 1', [email])
        return r && toCode(r)
      },
      async findUsable(email, now, maxAttempts, limit) {
        return (await db.all<Row>('SELECT * FROM login_codes WHERE email = ? AND consumed_at IS NULL AND expires_at > ? AND attempts < ? ORDER BY created_at DESC, rowid DESC LIMIT ?',
          [email, now, maxAttempts, limit])).map(toCode)
      },
      async anyCreatedSince(email, since) { return !!(await db.get('SELECT 1 AS x FROM login_codes WHERE email = ? AND created_at > ?', [email, since])) },
      async incrementAttempts(ids) { if (ids.length) await db.run(`UPDATE login_codes SET attempts = attempts + 1 WHERE id IN (${marks(ids.length)})`, ids) },
      async consume(id, at) { return (await db.run('UPDATE login_codes SET consumed_at = ? WHERE id = ? AND consumed_at IS NULL', [at, id])) > 0 },
      async consumeAllFor(email, at) { await db.run('UPDATE login_codes SET consumed_at = ? WHERE email = ? AND consumed_at IS NULL', [at, email]) },
      async delete(id) { await db.run('DELETE FROM login_codes WHERE id = ?', [id]) },
      async deleteExpiredBefore(t) { await db.run('DELETE FROM login_codes WHERE expires_at < ?', [t]) },
    },
    sessions: {
      async create(x) {
        await db.run('INSERT INTO sessions (id_hash, user_id, auth_method, created_at, expires_at, last_seen_at, device_id, user_agent, ip_hash, persistent) VALUES (?,?,?,?,?,?,?,?,?,?)',
          [x.idHash, x.userId, x.authMethod, x.createdAt, x.expiresAt, x.lastSeenAt, x.deviceId, x.userAgent, x.ipHash, x.persistent ? 1 : 0])
      },
      async findByIdHash(h) { const r = await db.get<Row>('SELECT * FROM sessions WHERE id_hash = ?', [h]); return r && toSession(r) },
      async touch(h, lastSeenAt, expiresAt) { await db.run('UPDATE sessions SET last_seen_at = ?, expires_at = ?, persistent = 1 WHERE id_hash = ?', [lastSeenAt, expiresAt, h]) },
      async delete(h) { await db.run('DELETE FROM sessions WHERE id_hash = ?', [h]) },
      async deleteForUser(userId) { await db.run('DELETE FROM sessions WHERE user_id = ?', [userId]) },
      async deleteExpired(now) { await db.run('DELETE FROM sessions WHERE expires_at < ?', [now]) },
      async listForUser(userId) { return (await db.all<Row>('SELECT * FROM sessions WHERE user_id = ? ORDER BY last_seen_at DESC', [userId])).map(toSession) },
      async deleteOthers(userId, keep) { await db.run('DELETE FROM sessions WHERE user_id = ? AND id_hash <> ?', [userId, keep]) },
    },
    rateLimits: {
      async count(bucket, since) { return Number((await db.get<{ c: number }>('SELECT COUNT(*) AS c FROM rate_events WHERE bucket = ? AND at > ?', [bucket, since]))?.c ?? 0) },
      async hit(buckets, at) { if (buckets.length) await db.tx(buckets.map((b) => ({ sql: 'INSERT INTO rate_events (bucket, at) VALUES (?, ?)', args: [b, at] }))) },
      async clear(bucket) { await db.run('DELETE FROM rate_events WHERE bucket = ?', [bucket]) },
      async pruneBefore(t) { await db.run('DELETE FROM rate_events WHERE at < ?', [t]) },
    },
    comments: {
      async create(c) {
        const r = await db.get<{ id: number }>(
          `INSERT INTO comments (page_path, anchor, quote, block_text, parent_id, user_id, body, status, is_admin, locale, created_at, moderated_at, moderated_by, ip_hash, edited_at, deleted_at)
           VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?) RETURNING id`,
          [c.pagePath, c.anchor, c.quote, c.blockText, c.parentId, c.userId, c.body, c.status, c.isAdmin ? 1 : 0, c.locale, c.createdAt, c.moderatedAt, c.moderatedBy, c.ipHash, c.editedAt ?? null, c.deletedAt ?? null])
        return Number(r!.id)
      },
      async findById(id) { const r = await db.get<Row>('SELECT * FROM comments WHERE id = ?', [id]); return r && toComment(r) },
      async findByIds(ids) { return ids.length ? (await db.all<Row>(`SELECT * FROM comments WHERE id IN (${marks(ids.length)})`, ids)).map(toComment) : [] },
      async listVisible(path, viewerId, limit) {
        return (await db.all<Row>(`SELECT * FROM comments WHERE page_path = ? AND (status = 'approved' OR (status = 'pending' AND user_id = ?)) ORDER BY created_at ASC, id ASC LIMIT ?`,
          [path, viewerId ?? -1, limit])).map(toComment)
      },
      async query(q) {
        const where: string[] = []
        const args: unknown[] = []
        if (q.status) { where.push('status = ?'); args.push(q.status) }
        if (q.pagePath) { where.push('page_path = ?'); args.push(q.pagePath) }
        const dir = q.order === 'asc' ? 'ASC' : 'DESC'
        return (await db.all<Row>(`SELECT * FROM comments ${where.length ? `WHERE ${where.join(' AND ')}` : ''} ORDER BY created_at ${dir}, id ${dir} LIMIT ? OFFSET ?`,
          [...args, q.limit, q.offset])).map(toComment)
      },
      async existsSince(userId, body, since) { return !!(await db.get('SELECT 1 AS x FROM comments WHERE user_id = ? AND body = ? AND created_at > ?', [userId, body, since])) },
      async countByStatus() {
        const out: Record<CommentStatus, number> = { pending: 0, approved: 0, rejected: 0 }
        for (const r of await db.all<{ status: CommentStatus; c: number }>('SELECT status, COUNT(*) AS c FROM comments GROUP BY status')) out[r.status] = Number(r.c)
        return out
      },
      async pages(limit) {
        return (await db.all<{ page_path: string; total: number; pending: number }>(
          `SELECT page_path, COUNT(*) AS total, SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending FROM comments GROUP BY page_path ORDER BY pending DESC, total DESC, page_path ASC LIMIT ?`, [limit]))
          .map((r) => ({ path: r.page_path, total: Number(r.total), pending: Number(r.pending) }))
      },
      async setStatus(id, status, at, by) { return (await db.run('UPDATE comments SET status = ?, moderated_at = ?, moderated_by = ? WHERE id = ?', [status, at, by, id])) > 0 },
      async delete(id) { return (await db.run('DELETE FROM comments WHERE id = ?', [id])) > 0 },
      async update(id, p) { return (await db.run('UPDATE comments SET body = ?, status = ?, edited_at = ? WHERE id = ?', [p.body, p.status, p.editedAt, id])) > 0 },
      async softDelete(id, at) { return (await db.run("UPDATE comments SET body = '', deleted_at = ? WHERE id = ?", [at, id])) > 0 },
      async countReplies(id) { return Number((await db.get<{ c: number }>('SELECT COUNT(*) AS c FROM comments WHERE parent_id = ?', [id]))?.c ?? 0) },
      async listByUser(userId, q) {
        const st = q.status ? ' AND status = ?' : ''
        return (await db.all<Row>(`SELECT * FROM comments WHERE user_id = ? AND deleted_at IS NULL${st} ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?`,
          [userId, ...(q.status ? [q.status] : []), q.limit, q.offset])).map(toComment)
      },
      async countByUser(userId, status) {
        const st = status ? ' AND status = ?' : ''
        return Number((await db.get<{ c: number }>(`SELECT COUNT(*) AS c FROM comments WHERE user_id = ? AND deleted_at IS NULL${st}`, [userId, ...(status ? [status] : [])]))?.c ?? 0)
      },
      async recentByUsers(ids, limit) {
        if (!ids.length) return []
        return (await db.all<Row>(`SELECT * FROM comments WHERE user_id IN (${marks(ids.length)}) AND status = 'approved' AND deleted_at IS NULL ORDER BY created_at DESC, id DESC LIMIT ?`, [...ids, limit])).map(toComment)
      },
    },
    likes: {
      async toggle(commentId, userId, at) {
        if ((await db.run('DELETE FROM comment_likes WHERE comment_id = ? AND user_id = ?', [commentId, userId])) > 0) return false
        await db.run('INSERT INTO comment_likes (comment_id, user_id, created_at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', [commentId, userId, at])
        return true
      },
      async counts(ids) {
        const m = new Map<number, number>()
        if (!ids.length) return m
        for (const r of await db.all<{ comment_id: number; c: number }>(`SELECT comment_id, COUNT(*) AS c FROM comment_likes WHERE comment_id IN (${marks(ids.length)}) GROUP BY comment_id`, ids)) m.set(Number(r.comment_id), Number(r.c))
        return m
      },
      async likedBy(userId, ids) {
        if (!ids.length) return new Set()
        return new Set((await db.all<{ comment_id: number }>(`SELECT comment_id FROM comment_likes WHERE user_id = ? AND comment_id IN (${marks(ids.length)})`, [userId, ...ids])).map((r) => Number(r.comment_id)))
      },
    },
    reading: {
      async merge(userId, entries) {
        if (!entries.length) return
        await db.tx(entries.map((e) => ({
          sql: `INSERT INTO reading_progress (user_id, item_key, path, title, kind, percent, updated_at, completed_at) VALUES (?,?,?,?,?,?,?,?)
                ON CONFLICT (user_id, item_key) DO UPDATE SET
                  path = CASE WHEN excluded.updated_at >= reading_progress.updated_at THEN excluded.path ELSE reading_progress.path END,
                  title = CASE WHEN excluded.updated_at >= reading_progress.updated_at THEN excluded.title ELSE reading_progress.title END,
                  kind = excluded.kind,
                  percent = ${greater('reading_progress.percent', 'excluded.percent')},
                  updated_at = ${greater('reading_progress.updated_at', 'excluded.updated_at')},
                  completed_at = CASE WHEN reading_progress.completed_at IS NULL THEN excluded.completed_at WHEN excluded.completed_at IS NULL THEN reading_progress.completed_at ELSE ${lesser('reading_progress.completed_at', 'excluded.completed_at')} END`,
          args: [userId, e.key, e.path, e.title, e.kind, e.percent, e.updatedAt, e.completedAt],
        })))
      },
      async list(userId, limit) { return (await db.all<Row>('SELECT * FROM reading_progress WHERE user_id = ? ORDER BY updated_at DESC LIMIT ?', [userId, limit])).map(toReading) },
      async count(userId) {
        const r = await db.get<{ s: number; c: number }>('SELECT COUNT(*) AS s, SUM(CASE WHEN completed_at IS NOT NULL THEN 1 ELSE 0 END) AS c FROM reading_progress WHERE user_id = ?', [userId])
        return { started: Number(r?.s ?? 0), completed: Number(r?.c ?? 0) }
      },
      async clear(userId) { await db.run('DELETE FROM reading_progress WHERE user_id = ?', [userId]) },
    },
    favorites: {
      async add(userId, kind, slug, at) { await db.run('INSERT INTO favorites (user_id, kind, slug, created_at) VALUES (?,?,?,?) ON CONFLICT DO NOTHING', [userId, kind, slug, at]) },
      async remove(userId, kind, slug) { await db.run('DELETE FROM favorites WHERE user_id = ? AND kind = ? AND slug = ?', [userId, kind, slug]) },
      async list(userId) {
        return (await db.all<Row>('SELECT * FROM favorites WHERE user_id = ? ORDER BY created_at DESC', [userId])).map((r) => ({ kind: String(r.kind), slug: String(r.slug), createdAt: Number(r.created_at) }))
      },
      async recentByUsers(ids, limit, kind) {
        if (!ids.length) return []
        return (await db.all<Row>(`SELECT * FROM favorites WHERE user_id IN (${marks(ids.length)}) AND kind = ? ORDER BY created_at DESC LIMIT ?`, [...ids, kind, limit]))
          .map((r) => ({ userId: Number(r.user_id), kind: String(r.kind), slug: String(r.slug), createdAt: Number(r.created_at) }))
      },
    },
    follows: {
      async follow(a, b, at) { await db.run('INSERT INTO follows (follower_id, followee_id, created_at) VALUES (?,?,?) ON CONFLICT DO NOTHING', [a, b, at]) },
      async unfollow(a, b) { await db.run('DELETE FROM follows WHERE follower_id = ? AND followee_id = ?', [a, b]) },
      async isFollowing(a, b) { return !!(await db.get('SELECT 1 AS x FROM follows WHERE follower_id = ? AND followee_id = ?', [a, b])) },
      async following(id, limit) { return (await db.all<{ f: number }>('SELECT followee_id AS f FROM follows WHERE follower_id = ? ORDER BY created_at DESC LIMIT ?', [id, limit])).map((r) => Number(r.f)) },
      async followers(id, limit) { return (await db.all<{ f: number }>('SELECT follower_id AS f FROM follows WHERE followee_id = ? ORDER BY created_at DESC LIMIT ?', [id, limit])).map((r) => Number(r.f)) },
      async counts(id) {
        const a = await db.get<{ c: number }>('SELECT COUNT(*) AS c FROM follows WHERE followee_id = ?', [id])
        const b = await db.get<{ c: number }>('SELECT COUNT(*) AS c FROM follows WHERE follower_id = ?', [id])
        return { followers: Number(a?.c ?? 0), following: Number(b?.c ?? 0) }
      },
      async page(id, q) {
        // keyset on (created_at, the other reader): the next page starts where the last one ended, however long the list
        const [mine, other] = q.dir === 'followers' ? ['followee_id', 'follower_id'] : ['follower_id', 'followee_id']
        const after = q.before ? ` AND (created_at < ? OR (created_at = ? AND ${other} < ?))` : ''
        const args = q.before ? [id, q.before.at, q.before.at, q.before.userId, q.limit] : [id, q.limit]
        return (await db.all<Row>(`SELECT ${other} AS o, created_at FROM follows WHERE ${mine} = ?${after} ORDER BY created_at DESC, ${other} DESC LIMIT ?`, args))
          .map((r) => ({ userId: Number(r.o), at: Number(r.created_at) }))
      },
      async followedAmong(id, ids) {
        if (!ids.length) return []
        return (await db.all<Row>(`SELECT followee_id FROM follows WHERE follower_id = ? AND followee_id IN (${marks(ids.length)})`, [id, ...ids])).map((r) => Number(r.followee_id))
      },
      async request(a, b, at) { await db.run('INSERT INTO follow_requests (requester_id, target_id, created_at) VALUES (?,?,?) ON CONFLICT DO NOTHING', [a, b, at]) },
      async dropRequest(a, b) { return (await db.run('DELETE FROM follow_requests WHERE requester_id = ? AND target_id = ?', [a, b])) > 0 },
      async hasRequest(a, b) { return !!(await db.get('SELECT 1 AS x FROM follow_requests WHERE requester_id = ? AND target_id = ?', [a, b])) },
      async requestsFor(id, limit) {
        return (await db.all<Row>('SELECT requester_id, created_at FROM follow_requests WHERE target_id = ? ORDER BY created_at DESC, requester_id DESC LIMIT ?', [id, limit]))
          .map((r) => ({ userId: Number(r.requester_id), at: Number(r.created_at) }))
      },
      async countRequests(id) { return Number((await db.get<{ c: number }>('SELECT COUNT(*) AS c FROM follow_requests WHERE target_id = ?', [id]))?.c ?? 0) },
    },
    aiCache: {
      async get(key, now) {
        return (await db.get<{ value: string }>('SELECT value FROM ai_cache WHERE key = ? AND expires_at > ?', [key, now]))?.value ?? null
      },
      async put(e) {
        await db.run('INSERT INTO ai_cache (key, use_case, value, created_at, expires_at) VALUES (?, ?, ?, ?, ?) ON CONFLICT (key) DO UPDATE SET use_case = excluded.use_case, value = excluded.value, created_at = excluded.created_at, expires_at = excluded.expires_at', [e.key, e.useCase, e.value, e.createdAt, e.expiresAt])
      },
      async pruneBefore(now) { return db.run('DELETE FROM ai_cache WHERE expires_at <= ?', [now]) },
    },
    birthdays: {
      async create(row) {
        const r = await db.get<{ id: number }>(
          `INSERT INTO birthday_lookups (${BDAY_COLS.map(([, c]) => c).join(', ')}) VALUES (${marks(BDAY_COLS.length)}) RETURNING id`,
          BDAY_COLS.map(([k]) => row[k] ?? null),
        )
        return Number(r!.id)
      },
      async markShared(id, visitorHash, at, method) {
        return (await db.run('UPDATE birthday_lookups SET shared_at = COALESCE(shared_at, ?), share_method = COALESCE(share_method, ?) WHERE id = ? AND visitor_hash = ?', [at, method, id, visitorHash])) > 0
      },
      async count(f) {
        const w = bdayWhere(f)
        return Number((await db.get<{ c: number }>(`SELECT COUNT(*) AS c FROM birthday_lookups${w.sql}`, w.args))?.c ?? 0)
      },
      async countVisitors(f) {
        const w = bdayWhere(f)
        return Number((await db.get<{ c: number }>(`SELECT COUNT(DISTINCT COALESCE(visitor_hash, ip_hash)) AS c FROM birthday_lookups${w.sql}`, w.args))?.c ?? 0)
      },
      async breakdown(field, q) {
        const expr = bdayGroup(db.dialect)[field]
        const w = bdayWhere({ since: q.since })
        const rows = await db.all<{ v: unknown; c: number }>(`SELECT ${expr} AS v, COUNT(*) AS c FROM birthday_lookups${w.sql} GROUP BY v ORDER BY c DESC, v LIMIT ?`, [...w.args, q.limit])
        return rows.map((r) => ({ value: s(r.v), count: Number(r.c) }))
      },
      async list(q) {
        return (await db.all<Row>('SELECT * FROM birthday_lookups ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?', [q.limit, q.offset])).map(toBirthday)
      },
    },
    retention: {
      async upsert(x) {
        const r = await db.get<Row>(
          `INSERT INTO retention_subscriptions (kind, channel, address, jalali_month, jalali_day, created_at) VALUES (?, ?, ?, ?, ?, ?)
           ON CONFLICT (kind, channel, address) DO UPDATE SET jalali_month = excluded.jalali_month, jalali_day = excluded.jalali_day RETURNING *`,
          [x.kind, x.channel, x.address, x.month, x.day, x.at])
        return toSubscription(r!)
      },
      async remove(kind, channel, address) {
        return (await db.run('DELETE FROM retention_subscriptions WHERE kind = ? AND channel = ? AND address = ?', [kind, channel, address])) > 0
      },
      async find(kind, channel, address) {
        const r = await db.get<Row>('SELECT * FROM retention_subscriptions WHERE kind = ? AND channel = ? AND address = ?', [kind, channel, address])
        return r ? toSubscription(r) : null
      },
      async due(q, afterId, limit) {
        if (q.kind !== 'birthday') {
          return (await db.all<Row>('SELECT * FROM retention_subscriptions WHERE kind = ? AND id > ? ORDER BY id LIMIT ?', [q.kind, afterId, limit])).map(toSubscription)
        }
        if (!q.days.length) return []
        const days = q.days.map(() => '(jalali_month = ? AND jalali_day = ?)').join(' OR ')
        return (await db.all<Row>(`SELECT * FROM retention_subscriptions WHERE kind = 'birthday' AND (${days}) AND id > ? ORDER BY id LIMIT ?`,
          [...q.days.flatMap((x) => [x.m, x.d]), afterId, limit])).map(toSubscription)
      },
      async claim(id, key, at) {
        return (await db.run(
          'INSERT INTO retention_sends (subscription_id, send_key, kind, claimed_at) SELECT id, ?, kind, ? FROM retention_subscriptions WHERE id = ? ON CONFLICT DO NOTHING',
          [key, at, id])) > 0
      },
      async markSent(id, key, at) { await db.run('UPDATE retention_sends SET sent_at = ? WHERE subscription_id = ? AND send_key = ?', [at, id, key]) },
      async release(id, key) { await db.run('DELETE FROM retention_sends WHERE subscription_id = ? AND send_key = ? AND sent_at IS NULL', [id, key]) },
      async stats(since) {
        const subs = await db.all<Row>('SELECT kind, channel, COUNT(*) AS c FROM retention_subscriptions GROUP BY kind, channel ORDER BY kind, channel')
        const sent = await db.all<Row>('SELECT kind, COUNT(*) AS c FROM retention_sends WHERE sent_at >= ? GROUP BY kind ORDER BY kind', [since])
        return {
          subscriptions: subs.map((r) => ({ kind: String(r.kind) as SubscriptionKind, channel: String(r.channel) as SubscriptionChannel, count: Number(r.c) })),
          sent: sent.map((r) => ({ kind: String(r.kind) as SubscriptionKind, count: Number(r.c) })),
        }
      },
      async pruneSendsBefore(t) { return db.run('DELETE FROM retention_sends WHERE claimed_at < ?', [t]) },
    },
    passport: {
      async merge(userId, stamps) {
        if (!stamps.length) return
        await db.tx(stamps.map((x) => ({
          sql: `INSERT INTO passport_stamps (user_id, stamp_id, earned_at) VALUES (?, ?, ?)
                ON CONFLICT (user_id, stamp_id) DO UPDATE SET earned_at = ${lesser('passport_stamps.earned_at', 'excluded.earned_at')}`,
          args: [userId, x.id, x.earnedAt],
        })))
      },
      async list(userId) {
        return (await db.all<Row>('SELECT stamp_id, earned_at FROM passport_stamps WHERE user_id = ? ORDER BY earned_at, stamp_id', [userId]))
          .map((r) => ({ id: String(r.stamp_id), earnedAt: Number(r.earned_at) }))
      },
      async clear(userId) { await db.run('DELETE FROM passport_stamps WHERE user_id = ?', [userId]) },
    },
    contributions: {
      async add(c) {
        const r = await db.get<Row>(
          `INSERT INTO contributions (user_id, page, kind, quote, proposal, source, created_at) VALUES (?,?,?,?,?,?,?) RETURNING *`,
          [c.userId, c.page, c.kind, c.quote, c.proposal, c.source, c.createdAt])
        return toContribution(r!)
      },
      async get(id) { const r = await db.get<Row>('SELECT * FROM contributions WHERE id = ?', [id]); return r ? toContribution(r) : null },
      async listByUser(userId, limit) {
        return (await db.all<Row>('SELECT * FROM contributions WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT ?', [userId, limit])).map(toContribution)
      },
      async list({ status, limit }) {
        const rows = status
          ? await db.all<Row>('SELECT * FROM contributions WHERE status = ? ORDER BY created_at DESC, id DESC LIMIT ?', [status, limit])
          : await db.all<Row>('SELECT * FROM contributions ORDER BY created_at DESC, id DESC LIMIT ?', [limit])
        return rows.map(toContribution)
      },
      async countPending(userId) {
        return Number((await db.get<Row>(`SELECT COUNT(*) AS n FROM contributions WHERE user_id = ? AND status = 'pending'`, [userId]))!.n)
      },
      async countSince(userId, since) {
        return Number((await db.get<Row>('SELECT COUNT(*) AS n FROM contributions WHERE user_id = ? AND created_at >= ?', [userId, since]))!.n)
      },
      async countAccepted(userId) {
        return Number((await db.get<Row>(`SELECT COUNT(*) AS n FROM contributions WHERE user_id = ? AND status = 'accepted'`, [userId]))!.n)
      },
      async decide(id, d) {
        const r = await db.get<Row>(
          `UPDATE contributions SET status = ?, admin_note = ?, decided_at = ? WHERE id = ? AND status = 'pending' RETURNING *`,
          [d.status, d.adminNote, d.at, id])
        return r ? toContribution(r) : null
      },
    },
    medals: {
      async raise(userId, grades, at) {
        if (!grades.length) return
        await db.tx(grades.map((g) => ({
          sql: `INSERT INTO medal_awards (user_id, medal_id, grade, awarded_at) VALUES (?, ?, ?, ?)
                ON CONFLICT (user_id, medal_id) DO UPDATE SET grade = excluded.grade, awarded_at = excluded.awarded_at, seen_at = NULL
                WHERE excluded.grade > medal_awards.grade`,
          args: [userId, g.medalId, g.grade, at],
        })))
      },
      async list(userId) {
        return (await db.all<Row>('SELECT medal_id, grade, awarded_at, seen_at FROM medal_awards WHERE user_id = ? ORDER BY awarded_at, medal_id', [userId]))
          .map((r) => ({ medalId: String(r.medal_id), grade: Number(r.grade), awardedAt: Number(r.awarded_at), seenAt: r.seen_at == null ? null : Number(r.seen_at) }))
      },
      async markSeen(userId, medalIds, at) {
        if (!medalIds.length) return
        await db.tx(medalIds.map((id) => ({ sql: 'UPDATE medal_awards SET seen_at = ? WHERE user_id = ? AND medal_id = ? AND seen_at IS NULL', args: [at, userId, id] })))
      },
      async clear(userId) { await db.run('DELETE FROM medal_awards WHERE user_id = ?', [userId]) },
    },
    games: {
      async merge(userId, days) {
        if (!days.length) return
        await db.tx(days.map((x) => ({
          sql: `INSERT INTO game_days (user_id, game, day, progress, done, data, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (user_id, game, day) DO UPDATE SET progress = excluded.progress, done = excluded.done, data = excluded.data, updated_at = excluded.updated_at
                WHERE excluded.done > game_days.done OR (excluded.done = game_days.done AND excluded.progress > game_days.progress)`,
          args: [userId, x.game, x.day, x.progress, x.done ? 1 : 0, x.data, x.updatedAt],
        })))
      },
      async list(userId) {
        return (await db.all<Row>('SELECT game, day, progress, done, data, updated_at FROM game_days WHERE user_id = ? ORDER BY game, day', [userId]))
          .map((r) => ({ game: String(r.game), day: String(r.day), progress: Number(r.progress), done: Number(r.done) === 1, data: String(r.data), updatedAt: Number(r.updated_at) }))
      },
      async clear(userId) { await db.run('DELETE FROM game_days WHERE user_id = ?', [userId]) },
    },
    gates: {
      async all() {
        return (await db.all<Row>('SELECT id, enabled, updated_at, updated_by FROM member_gates ORDER BY id'))
          .map((r) => ({ id: String(r.id), enabled: Number(r.enabled) === 1, updatedAt: Number(r.updated_at), updatedBy: r.updated_by == null ? null : Number(r.updated_by) }))
      },
      async set(g) {
        await db.run(`INSERT INTO member_gates (id, enabled, updated_at, updated_by) VALUES (?, ?, ?, ?)
                      ON CONFLICT (id) DO UPDATE SET enabled = excluded.enabled, updated_at = excluded.updated_at, updated_by = excluded.updated_by`, [g.id, g.enabled ? 1 : 0, g.updatedAt, g.updatedBy])
      },
    },
    polls: {
      async vote(pollId, userId, option, at) {
        await db.run('INSERT INTO poll_votes (poll_id, user_id, choice, at) VALUES (?, ?, ?, ?) ON CONFLICT (poll_id, user_id) DO UPDATE SET choice = excluded.choice, at = excluded.at', [pollId, userId, option, at])
      },
      async counts(pollId) {
        const rows = await db.all<Row>('SELECT choice, COUNT(*) AS n FROM poll_votes WHERE poll_id = ? GROUP BY choice', [pollId])
        return Object.fromEntries(rows.map((r) => [String(r.choice), Number(r.n)]))
      },
      async choice(pollId, userId) { const r = await db.get<Row>('SELECT choice FROM poll_votes WHERE poll_id = ? AND user_id = ?', [pollId, userId]); return r ? String(r.choice) : null },
    },
    course: {
      async finish(userId, at) {
        await db.run('INSERT INTO course_done (user_id, at) VALUES (?, ?) ON CONFLICT DO NOTHING', [userId, at])
        const r = await db.get<Row>('SELECT at FROM course_done WHERE user_id = ?', [userId])
        return Number(r?.at ?? at)
      },
      async finishedAt(userId) { const r = await db.get<Row>('SELECT at FROM course_done WHERE user_id = ?', [userId]); return r ? Number(r.at) : null },
    },
    invites: {
      async add(inviteeId, inviterId, at) {
        if (await db.get('SELECT 1 AS x FROM invites WHERE invitee_id = ?', [inviteeId])) return false
        await db.run('INSERT INTO invites (invitee_id, inviter_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING', [inviteeId, inviterId, at])
        return true
      },
      async countFor(inviterId) {
        const r = await db.get<Row>('SELECT COUNT(*) AS n FROM invites i JOIN users u ON u.id = i.invitee_id WHERE i.inviter_id = ? AND u.email_verified_at IS NOT NULL AND u.blocked = 0', [inviterId])
        return Number(r?.n ?? 0)
      },
    },
    narrator: {
      async add(userId, a) { await db.run('INSERT INTO narrator_questions (user_id, question, hits, top, at) VALUES (?, ?, ?, ?, ?)', [userId, a.question, a.hits, a.top, a.at]) },
      async countSince(userId, since) {
        const r = await db.get<Row>('SELECT COUNT(*) AS n FROM narrator_questions WHERE user_id = ? AND at >= ?', [userId, since])
        return Number(r?.n ?? 0)
      },
      async recent(limit) {
        return (await db.all<Row>('SELECT question, hits, top, at FROM narrator_questions ORDER BY at DESC, id DESC LIMIT ?', [limit]))
          .map((r) => ({ question: String(r.question), hits: Number(r.hits), top: r.top == null ? null : String(r.top), at: Number(r.at) }))
      },
      async trim(keep) { await db.run('DELETE FROM narrator_questions WHERE id NOT IN (SELECT id FROM narrator_questions ORDER BY at DESC, id DESC LIMIT ?)', [keep]) },
    },
    notebook: {
      async list(userId) {
        return (await db.all<Row>('SELECT note_id, path, title, body, at, step, last, gone FROM notebook_notes WHERE user_id = ? ORDER BY at DESC, note_id', [userId]))
          .map((r) => ({ id: String(r.note_id), path: String(r.path), title: String(r.title), text: String(r.body), at: Number(r.at), step: Number(r.step), last: Number(r.last), gone: r.gone == null ? null : Number(r.gone) }))
      },
      async put(userId, rows) {
        if (!rows.length) return
        await db.tx(rows.map((n) => ({
          sql: `INSERT INTO notebook_notes (user_id, note_id, path, title, body, at, step, last, gone) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
                ON CONFLICT (user_id, note_id) DO UPDATE SET path = excluded.path, title = excluded.title, body = excluded.body, at = excluded.at, step = excluded.step, last = excluded.last, gone = excluded.gone`,
          args: [userId, n.id, n.path, n.title, n.text, n.at, n.step, n.last, n.gone],
        })))
      },
      async prune(userId, before) { await db.run('DELETE FROM notebook_notes WHERE user_id = ? AND gone IS NOT NULL AND gone < ?', [userId, before]) },
    },
    replay: {
      async list(userId) {
        return (await db.all<Row>('SELECT series, start, at FROM replay_journeys WHERE user_id = ? ORDER BY series', [userId])).map((r) => ({ series: String(r.series), start: String(r.start), at: Number(r.at) }))
      },
      async put(userId, rows) {
        if (!rows.length) return
        await db.tx(rows.map((r) => ({
          sql: `INSERT INTO replay_journeys (user_id, series, start, at) VALUES (?, ?, ?, ?)
                ON CONFLICT (user_id, series) DO UPDATE SET start = excluded.start, at = excluded.at`,
          args: [userId, r.series, r.start, r.at],
        })))
      },
    },
    fal: {
      async add(userId, ghazal, at) { await db.run('INSERT INTO fal_draws (user_id, ghazal, at) VALUES (?, ?, ?)', [userId, ghazal, at]) },
      async list(userId, limit) {
        return (await db.all<Row>('SELECT ghazal, at FROM fal_draws WHERE user_id = ? ORDER BY at DESC, id DESC LIMIT ?', [userId, limit])).map((r) => ({ ghazal: Number(r.ghazal), at: Number(r.at) }))
      },
      async countSince(userId, since) {
        const r = await db.get<Row>('SELECT COUNT(*) AS n FROM fal_draws WHERE user_id = ? AND at >= ?', [userId, since])
        return Number(r?.n ?? 0)
      },
      async trim(userId, keep) {
        await db.run('DELETE FROM fal_draws WHERE user_id = ? AND id NOT IN (SELECT id FROM fal_draws WHERE user_id = ? ORDER BY at DESC, id DESC LIMIT ?)', [userId, userId, keep])
      },
    },
    ganj: {
      async getPlayer(userId) {
        const r = await db.get<Row>('SELECT * FROM ganj_players WHERE user_id = ?', [userId])
        return r ? toGanjPlayer(r) : null
      },
      async putPlayer(p) {
        await db.run(`INSERT INTO ganj_players (user_id, started_at, last_at, stage, finished_at, flagged, barred, mode, suspicion, warned, penalty) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                      ON CONFLICT (user_id) DO UPDATE SET last_at = excluded.last_at, stage = excluded.stage, finished_at = excluded.finished_at, flagged = excluded.flagged, barred = excluded.barred, mode = excluded.mode, suspicion = excluded.suspicion, warned = excluded.warned, penalty = excluded.penalty`,
          [p.userId, p.startedAt, p.lastAt, p.stage, p.finishedAt, p.flagged ? 1 : 0, p.excluded ? 1 : 0, p.mode, p.suspicion, p.warned ? 1 : 0, p.penalty])
      },
      async listPlayers() { return (await db.all<Row>('SELECT * FROM ganj_players ORDER BY last_at DESC, user_id')).map(toGanjPlayer) },
      async listStages(userId) { return (await db.all<Row>('SELECT * FROM ganj_stages WHERE user_id = ? ORDER BY stage', [userId])).map(toGanjStage) },
      async putStage(userId, x) {
        await db.run(`INSERT INTO ganj_stages (user_id, stage, variant, opened_at, solved_at, wrong, streak, hints, locked_until, points) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                      ON CONFLICT (user_id, stage) DO UPDATE SET variant = excluded.variant, solved_at = excluded.solved_at, wrong = excluded.wrong, streak = excluded.streak, hints = excluded.hints, locked_until = excluded.locked_until, points = excluded.points`,
          [userId, x.stage, x.variant, x.openedAt, x.solvedAt, x.wrong, x.streak, x.hints, x.lockedUntil, x.points])
      },
      async allStages() { return (await db.all<Row>('SELECT * FROM ganj_stages ORDER BY user_id, stage')).map((r) => ({ ...toGanjStage(r), userId: Number(r.user_id) })) },
      async addAttempt(a) { await db.run('INSERT INTO ganj_attempts (user_id, stage, at, ok, ms, sig) VALUES (?, ?, ?, ?, ?, ?)', [a.userId, a.stage, a.at, a.ok ? 1 : 0, a.ms, a.sig]) },
      async recentAttempts(limit) {
        return (await db.all<Row>('SELECT user_id, stage, at, ok, ms, sig FROM ganj_attempts ORDER BY at DESC, id DESC LIMIT ?', [limit]))
          .map((r) => ({ userId: Number(r.user_id), stage: Number(r.stage), at: Number(r.at), ok: Number(r.ok) === 1, ms: Number(r.ms), sig: Number(r.sig ?? 0) }))
      },
      async attemptsSince(since) {
        const r = await db.get<Row>('SELECT COALESCE(SUM(ok), 0) AS ok, COUNT(*) AS n FROM ganj_attempts WHERE at >= ?', [since])
        return { ok: Number(r?.ok ?? 0), wrong: Number(r?.n ?? 0) - Number(r?.ok ?? 0) }
      },
      async listSettings() { return (await db.all<Row>('SELECT stage, level, closed FROM ganj_settings ORDER BY stage')).map((r) => ({ stage: Number(r.stage), level: Number(r.level), closed: Number(r.closed) === 1 })) },
      async putSetting(x) {
        await db.run('INSERT INTO ganj_settings (stage, level, closed) VALUES (?, ?, ?) ON CONFLICT (stage) DO UPDATE SET level = excluded.level, closed = excluded.closed', [x.stage, x.level, x.closed ? 1 : 0])
      },
      async clear(userId) {
        await db.tx([{ sql: 'DELETE FROM ganj_stages WHERE user_id = ?', args: [userId] }, { sql: 'DELETE FROM ganj_players WHERE user_id = ?', args: [userId] }])
      },
    },
    caravan: {
      async get(userId) {
        const r = await db.get<Row>('SELECT state FROM caravan_journeys WHERE user_id = ?', [userId])
        return r ? String(r.state) : null
      },
      async put(userId, state, at) {
        await db.run(`INSERT INTO caravan_journeys (user_id, state, updated_at) VALUES (?, ?, ?)
                      ON CONFLICT (user_id) DO UPDATE SET state = excluded.state, updated_at = excluded.updated_at`, [userId, state, at])
      },
      async clear(userId) { await db.run('DELETE FROM caravan_journeys WHERE user_id = ?', [userId]) },
    },
    secrets: {
      async getOrCreate(name, value) {
        await db.run('INSERT INTO app_secrets (name, value) VALUES (?, ?) ON CONFLICT (name) DO NOTHING', [name, value])
        return String((await db.get<{ value: string }>('SELECT value FROM app_secrets WHERE name = ?', [name]))!.value)
      },
    },
    cityRequests: {
      async add(row) {
        await db.run('INSERT INTO city_requests (created_at, kind, city_slug, query) VALUES (?, ?, ?, ?)', [row.createdAt, row.kind, row.citySlug, row.query])
      },
      async topCities(q) {
        const since = q.since != null ? ' AND created_at >= ?' : ''
        const rows = await db.all<Row>(`SELECT city_slug AS slug, COUNT(*) AS c, MAX(created_at) AS last FROM city_requests WHERE kind = 'view' AND city_slug IS NOT NULL${since} GROUP BY city_slug ORDER BY c DESC, last DESC LIMIT ?`,
          [...(q.since != null ? [q.since] : []), q.limit])
        return rows.map((r) => ({ slug: String(r.slug), count: Number(r.c), lastAt: Number(r.last) }))
      },
      async topUnmatched(q) {
        const since = q.since != null ? ' AND created_at >= ?' : ''
        const rows = await db.all<Row>(`SELECT query, COUNT(*) AS c, MAX(created_at) AS last FROM city_requests WHERE kind = 'unmatched' AND query IS NOT NULL${since} GROUP BY query ORDER BY c DESC, last DESC LIMIT ?`,
          [...(q.since != null ? [q.since] : []), q.limit])
        return rows.map((r) => ({ query: String(r.query), count: Number(r.c), lastAt: Number(r.last) }))
      },
      async recent(q) {
        return (await db.all<Row>('SELECT * FROM city_requests ORDER BY created_at DESC, id DESC LIMIT ?', [q.limit]))
          .map((r) => ({ id: Number(r.id), createdAt: Number(r.created_at), kind: String(r.kind) as 'view' | 'unmatched', citySlug: s(r.city_slug), query: s(r.query) }))
      },
      async totals(q) {
        const since = q.since != null ? ' WHERE created_at >= ?' : ''
        const rows = await db.all<Row>(`SELECT kind, COUNT(*) AS c FROM city_requests${since} GROUP BY kind`, q.since != null ? [q.since] : [])
        const get = (k: string) => Number(rows.find((r) => r.kind === k)?.c ?? 0)
        return { views: get('view'), unmatched: get('unmatched') }
      },
    },
    posts: postsRepo(db),
    journey: journeyRepo(db),
    audience: audienceRepo(db),
    staff: staffRepo(db),
    social: {
      async findByProvider(provider, providerUserId) {
        const r = await db.get<Row>('SELECT * FROM social_accounts WHERE provider = ? AND provider_user_id = ?', [provider, providerUserId])
        if (!r) return null
        return {
          provider: String(r.provider) as 'telegram' | 'github',
          providerUserId: String(r.provider_user_id),
          userId: Number(r.user_id),
          username: s(r.username),
          displayName: s(r.display_name),
          avatarUrl: s(r.avatar_url),
          createdAt: Number(r.created_at),
        }
      },
      async listForUser(userId) {
        const rows = await db.all<Row>('SELECT * FROM social_accounts WHERE user_id = ? ORDER BY created_at ASC', [userId])
        return rows.map((r) => ({
          provider: String(r.provider) as 'telegram' | 'github',
          providerUserId: String(r.provider_user_id),
          userId: Number(r.user_id),
          username: s(r.username),
          displayName: s(r.display_name),
          avatarUrl: s(r.avatar_url),
          createdAt: Number(r.created_at),
        }))
      },
      async link(a) {
        await db.run('DELETE FROM social_accounts WHERE user_id = ? AND provider = ? AND provider_user_id <> ?', [a.userId, a.provider, a.providerUserId])
        await db.run(
          `INSERT INTO social_accounts (provider, provider_user_id, user_id, username, display_name, avatar_url, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON CONFLICT (provider, provider_user_id) DO UPDATE SET
             user_id = excluded.user_id,
             username = excluded.username,
             display_name = excluded.display_name,
             avatar_url = excluded.avatar_url`,
          [a.provider, a.providerUserId, a.userId, a.username, a.displayName, a.avatarUrl, a.createdAt],
        )
      },
      async unlink(userId, provider) {
        return (await db.run('DELETE FROM social_accounts WHERE user_id = ? AND provider = ?', [userId, provider])) > 0
      },
    },
    maintain: () => db.maintain(),
    close: () => db.close(),
  }
}

/** url: `file:/path/comments.db` (default: comments.db next to DATABASE_URL), `:memory:`, or `libsql://…` (Turso). */
export const createSqliteStorage: StorageFactory = async ({ url, env }) => sqliteStorage(await openStore(url ?? commentsDbUrl(env)))

export const createPgStorage: StorageFactory = async ({ env }) => sqliteStorage(await openPgReaders(env))
