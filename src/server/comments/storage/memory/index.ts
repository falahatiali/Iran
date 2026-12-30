/* In-memory adapter: no persistence. Proves the storage contract is database-agnostic, and keeps tests fast. */
import { realEmail } from '../../../../lib/accountEmail'
import type { CommentStatus } from '../../../../lib/commentTypes'
import type { AdminUserRecord, AdminUserStatus, Contribution, CityRequest, MedalAward, BirthdayField, BirthdayFilter, BirthdayLookup, Comment, EmailToken, Favorite, GameDay, GanjAttempt, GanjPlayer, GanjSetting, GanjStage, LoginCode, ReadingEntry, Session, Storage, StorageFactory, Subscription, SubscriptionChannel, SubscriptionKind, User } from '../types'
import { memoryPosts } from './posts'
import { memoryJourney } from './journey'
import { memoryAudience } from './audience'
import { memoryStaff } from './staff'

const copy = <T extends object>(x: T): T => ({ ...x })

export function memoryStorage(): Storage {
  const users = new Map<number, User>()
  const aiCache = new Map<string, { key: string; useCase: string; value: string; createdAt: number; expiresAt: number }>()
  const codes = new Map<string, LoginCode>()
  const codeOrder: string[] = []
  const sessions = new Map<string, Session>()
  const events: { bucket: string; at: number }[] = []
  const comments = new Map<number, Comment>()
  const secrets = new Map<string, string>()
  const tokens = new Map<string, EmailToken>()
  const tokenOrder: string[] = []
  const likes = new Map<string, { commentId: number; userId: number }>()
  const reading = new Map<number, Map<string, ReadingEntry>>()
  const favorites: (Favorite & { userId: number })[] = []
  const follows: { a: number; b: number; at: number }[] = []
  const passport = new Map<number, Map<string, number>>()
  const games = new Map<number, Map<string, GameDay>>()
  const gateRows = new Map<string, import('../types').GateRow>()
  const falDraws = new Map<number, { ghazal: number; at: number }[]>()
  const pollVotes = new Map<string, Map<number, string>>()
  const courseDone = new Map<number, number>()
  const invites = new Map<number, { inviterId: number; at: number }>()
  let narratorAsks: (import('../types').NarratorAsk & { userId: number })[] = []
  const notebooks = new Map<number, Map<string, import('../types').NotebookRow>>()
  const replays = new Map<number, Map<string, import('../types').ReplayRow>>()
  const ganjPlayers = new Map<number, GanjPlayer>()
  const ganjStages = new Map<number, Map<number, GanjStage>>()
  const ganjAttempts: GanjAttempt[] = []
  const ganjSettings = new Map<number, GanjSetting>()
  const medals = new Map<number, Map<string, MedalAward>>()
  const caravan = new Map<number, string>()
  const socialAccounts = new Map<string, import('../types').SocialAccount>()
  const requests: { a: number; b: number; at: number }[] = []
  const agora = memoryPosts(users, follows)
  const journey = memoryJourney()
  const audience = memoryAudience()
  const staff = memoryStaff(users, () => [
    { name: 'users', rows: users.size, bytes: null }, { name: 'sessions', rows: sessions.size, bytes: null },
    { name: 'comments', rows: comments.size, bytes: null }, { name: 'reading_progress', rows: [...reading.values()].reduce((a, m) => a + m.size, 0), bytes: null },
  ])
  const contributions: Contribution[] = []
  const cityRequests: CityRequest[] = []
  const birthdays: BirthdayLookup[] = []
  const subs = new Map<number, Subscription>()
  const sends = new Map<string, { id: number; key: string; kind: SubscriptionKind; claimedAt: number; sentAt: number | null }>()
  const findSub = (kind: SubscriptionKind, channel: SubscriptionChannel, address: string) =>
    [...subs.values()].find((x) => x.kind === kind && x.channel === channel && x.address === address)
  const tally = <T>(items: T[], key: (x: T) => string) => {
    const m = new Map<string, { item: T; count: number }>()
    for (const x of items) { const k = key(x); const e = m.get(k); if (e) e.count++; else m.set(k, { item: x, count: 1 }) }
    return [...m.entries()].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, v]) => v)
  }
  const bdayMatch = (r: BirthdayLookup, f: BirthdayFilter = {}) =>
    (f.since == null || r.createdAt >= f.since) && (f.shared == null || (r.sharedAt != null) === f.shared)
    && (f.withYear == null || (r.year != null) === f.withYear) && (f.signedIn == null || (r.userId != null) === f.signedIn)
  const p2 = (x: number) => String(x).padStart(2, '0')
  const BDAY_GROUP: Record<BirthdayField, (r: BirthdayLookup) => string | null> = {
    birthday: (r) => `${p2(r.jalaliMonth)}-${p2(r.jalaliDay)}`, jalaliMonth: (r) => String(r.jalaliMonth), device: (r) => r.device,
    os: (r) => r.os, browser: (r) => r.browser, source: (r) => r.source, country: (r) => r.country, calendar: (r) => r.calendar,
    referrerHost: (r) => r.referrerHost, utmSource: (r) => r.utmSource, language: (r) => (r.language ? r.language.slice(0, 2).toLowerCase() : null),
    createdDay: (r) => new Date(r.createdAt + 12_600_000).toISOString().slice(0, 10),
  }
  const newUser = (email: string, displayName: string | null, now: number): User => ({
    id: ++userSeq, email, displayName, passwordHash: null, blocked: false, createdAt: now, lastLoginAt: null,
    username: null, emailVerifiedAt: null, bio: null, avatar: null, profilePublic: true, showReading: true, showFavorites: true, showLikes: false, journeyOff: false,
  })
  const removeComment = (id: number) => {
    comments.delete(id)
    for (const k of [...likes.keys()]) if (likes.get(k)!.commentId === id) likes.delete(k)
  }
  let userSeq = 0
  let commentSeq = 0
  const byNewest = (a: LoginCode, b: LoginCode) => b.createdAt - a.createdAt || codeOrder.indexOf(b.id) - codeOrder.indexOf(a.id)
  const byTime = (dir: 1 | -1) => (a: Comment, b: Comment) => dir * (a.createdAt - b.createdAt || a.id - b.id)
  const matchesAdmin = (u: User, f: { search?: string; status?: AdminUserStatus }) => {
    if (f.status === 'blocked' && !u.blocked) return false
    if (f.status === 'verified' && u.emailVerifiedAt == null) return false
    if (f.status === 'unverified' && u.emailVerifiedAt != null) return false
    const q = f.search?.trim().toLowerCase()
    if (!q) return true
    return u.email.toLowerCase().includes(q) || (u.displayName ?? '').toLowerCase().includes(q) || (u.username ?? '').toLowerCase().includes(q)
  }
  const toAdminUser = (u: User): AdminUserRecord => {
    const latest = [...sessions.values()].filter((s) => s.userId === u.id).sort((a, b) => b.lastSeenAt - a.lastSeenAt || b.createdAt - a.createdAt || b.idHash.localeCompare(a.idHash))[0]
    return {
      id: u.id, email: realEmail(u.email), displayName: u.displayName, username: u.username, blocked: u.blocked,
      createdAt: u.createdAt, lastLoginAt: u.lastLoginAt, emailVerifiedAt: u.emailVerifiedAt,
      lastSeenAt: latest?.lastSeenAt ?? null, lastAuthMethod: latest?.authMethod ?? null,
    }
  }


  return {
    driver: 'memory',
    users: {
      async findById(id) { const u = users.get(id); return u ? copy(u) : null },
      async findByIds(ids) { return ids.flatMap((id) => (users.has(id) ? [copy(users.get(id)!)] : [])) },
      async findByEmail(email) { for (const u of users.values()) if (u.email === email) return copy(u); return null },
      async ensure(email, now) {
        for (const u of users.values()) if (u.email === email) return copy(u)
        const u = newUser(email, null, now)
        users.set(u.id, u)
        return copy(u)
      },
      async recordLogin(id, at) { const u = users.get(id); if (u) u.lastLoginAt = at },
      async setPasswordHash(id, hash) { const u = users.get(id); if (u) u.passwordHash = hash },
      async setDisplayName(id, name) { const u = users.get(id); if (u) u.displayName = name },
      async setBlocked(id, blocked) { const u = users.get(id); if (u) u.blocked = blocked },
      async findByUsername(name) { for (const u of users.values()) if (u.username === name) return copy(u); return null },
      async createUnverified(email, name, now) {
        for (const u of users.values()) if (u.email === email) return copy(u)
        const u = newUser(email, name, now)
        users.set(u.id, u)
        return copy(u)
      },
      async markVerified(id, at) { const u = users.get(id); if (u && u.emailVerifiedAt == null) u.emailVerifiedAt = at },
      async setEmail(id, email) {
        for (const u of users.values()) if (u.email === email && u.id !== id) return false
        const u = users.get(id); if (!u) return false
        u.email = email; return true
      },
      async updateProfile(id, p) {
        const u = users.get(id); if (!u) return true
        if (p.username !== undefined) for (const o of users.values()) if (o.id !== id && o.username === p.username) return false
        for (const [k, v] of Object.entries(p)) if (v !== undefined) (u as unknown as Record<string, unknown>)[k] = v
        return true
      },
      async delete(id) {
        staff.dropUser(id)
        users.delete(id)
        for (const b of birthdays) if (b.userId === id) b.userId = null
        for (const [h, x] of sessions) if (x.userId === id) sessions.delete(h)
        for (const [h, tok] of tokens) if (tok.userId === id) tokens.delete(h)
        const gone = new Set([...comments.values()].filter((c) => c.userId === id).map((c) => c.id))
        for (const c of [...comments.values()]) if (gone.has(c.id) || (c.parentId != null && gone.has(c.parentId))) removeComment(c.id)
        for (const k of [...likes.keys()]) if (likes.get(k)!.userId === id) likes.delete(k)
        reading.delete(id)
        for (let i = favorites.length - 1; i >= 0; i--) if (favorites[i].userId === id) favorites.splice(i, 1)
        for (let i = follows.length - 1; i >= 0; i--) if (follows[i].a === id || follows[i].b === id) follows.splice(i, 1)
        passport.delete(id)
        medals.delete(id)
        for (let i = contributions.length - 1; i >= 0; i--) if (contributions[i].userId === id) contributions.splice(i, 1)
        games.delete(id)
        falDraws.delete(id)
        notebooks.delete(id)
        replays.delete(id)
        invites.delete(id)
        courseDone.delete(id)
        for (const m of pollVotes.values()) m.delete(id)
        for (const [k, v] of invites) if (v.inviterId === id) invites.delete(k)
        narratorAsks = narratorAsks.filter((a) => a.userId !== id)
        for (const g of gateRows.values()) if (g.updatedBy === id) g.updatedBy = null
        ganjPlayers.delete(id)
        ganjStages.delete(id)
        for (let i = ganjAttempts.length - 1; i >= 0; i--) if (ganjAttempts[i].userId === id) ganjAttempts.splice(i, 1)
        caravan.delete(id)
        agora.dropUser(id)
        for (const [k, v] of socialAccounts) if (v.userId === id) socialAccounts.delete(k)
        journey.dropUser(id)
        audience.dropUser(id)
        for (let i = requests.length - 1; i >= 0; i--) if (requests[i].a === id || requests[i].b === id) requests.splice(i, 1)
      },
      async listForAdmin(q) {
        return [...users.values()].filter((u) => matchesAdmin(u, q))
          .sort((a, b) => b.createdAt - a.createdAt || b.id - a.id)
          .slice(q.offset, q.offset + q.limit)
          .map(toAdminUser)
      },
      async countForAdmin(q = {}) {
        return [...users.values()].filter((u) => matchesAdmin(u, q) && (q.createdSince == null || u.createdAt >= q.createdSince)).length
      },
      async discover(q) {
        const text = q.search?.trim().toLowerCase()
        return [...users.values()]
          .filter((u) => u.profilePublic && !u.blocked && u.username != null && u.id !== q.exceptId
            && (!text || (u.displayName ?? '').toLowerCase().includes(text) || u.username.includes(text)))
          .map((u) => ({ user: copy(u), followers: follows.filter((f) => f.b === u.id).length }))
          .sort((a, b) => b.followers - a.followers || b.user.createdAt - a.user.createdAt || b.user.id - a.user.id)
          .slice(0, q.limit)
      },
    },
    tokens: {
      async create(t) { tokens.set(t.idHash, copy(t)); tokenOrder.push(t.idHash) },
      async findByHash(h) { const t = tokens.get(h); return t ? copy(t) : null },
      async latestFor(userId, kind) {
        return [...tokens.values()].filter((t) => t.userId === userId && t.kind === kind && t.consumedAt == null)
          .sort((a, b) => b.createdAt - a.createdAt || tokenOrder.indexOf(b.idHash) - tokenOrder.indexOf(a.idHash)).map(copy)[0] ?? null
      },
      async consume(h, at) { const t = tokens.get(h); if (!t || t.consumedAt != null) return false; t.consumedAt = at; return true },
      async deleteFor(userId, kind) { for (const [h, t] of tokens) if (t.userId === userId && t.kind === kind) tokens.delete(h) },
      async deleteExpiredBefore(time) { for (const [h, t] of tokens) if (t.expiresAt < time) tokens.delete(h) },
    },
    codes: {
      async create(c) { codes.set(c.id, copy(c)); codeOrder.push(c.id) },
      async findById(id) { const c = codes.get(id); return c ? copy(c) : null },
      async latestUnconsumed(email) { return [...codes.values()].filter((c) => c.email === email && c.consumedAt == null).sort(byNewest).map(copy)[0] ?? null },
      async findUsable(email, now, max, limit) {
        return [...codes.values()].filter((c) => c.email === email && c.consumedAt == null && c.expiresAt > now && c.attempts < max).sort(byNewest).slice(0, limit).map(copy)
      },
      async anyCreatedSince(email, since) { return [...codes.values()].some((c) => c.email === email && c.createdAt > since) },
      async incrementAttempts(ids) { for (const id of new Set(ids)) { const c = codes.get(id); if (c) c.attempts++ } },
      async consume(id, at) { const c = codes.get(id); if (!c || c.consumedAt != null) return false; c.consumedAt = at; return true },
      async consumeAllFor(email, at) { for (const c of codes.values()) if (c.email === email && c.consumedAt == null) c.consumedAt = at },
      async delete(id) { codes.delete(id) },
      async deleteExpiredBefore(t) { for (const [id, c] of codes) if (c.expiresAt < t) codes.delete(id) },
    },
    sessions: {
      async create(x) { sessions.set(x.idHash, copy(x)) },
      async findByIdHash(h) { const x = sessions.get(h); return x ? copy(x) : null },
      async touch(h, lastSeenAt, expiresAt) { const x = sessions.get(h); if (x) Object.assign(x, { lastSeenAt, expiresAt, persistent: true }) },
      async delete(h) { sessions.delete(h) },
      async deleteForUser(userId) { for (const [h, x] of sessions) if (x.userId === userId) sessions.delete(h) },
      async deleteExpired(now) { for (const [h, x] of sessions) if (x.expiresAt < now) sessions.delete(h) },
      async listForUser(userId) { return [...sessions.values()].filter((x) => x.userId === userId).sort((a, b) => b.lastSeenAt - a.lastSeenAt).map(copy) },
      async deleteOthers(userId, keep) { for (const [h, x] of sessions) if (x.userId === userId && h !== keep) sessions.delete(h) },
    },
    rateLimits: {
      async count(bucket, since) { return events.filter((e) => e.bucket === bucket && e.at > since).length },
      async hit(buckets, at) { for (const bucket of buckets) events.push({ bucket, at }) },
      async clear(bucket) { for (let i = events.length - 1; i >= 0; i--) if (events[i].bucket === bucket) events.splice(i, 1) },
      async pruneBefore(t) { for (let i = events.length - 1; i >= 0; i--) if (events[i].at < t) events.splice(i, 1) },
    },
    comments: {
      async create(c) { const id = ++commentSeq; comments.set(id, { ...c, editedAt: c.editedAt ?? null, deletedAt: c.deletedAt ?? null, id }); return id },
      async findById(id) { const c = comments.get(id); return c ? copy(c) : null },
      async findByIds(ids) { return ids.flatMap((id) => (comments.has(id) ? [copy(comments.get(id)!)] : [])) },
      async listVisible(path, viewerId, limit) {
        return [...comments.values()].filter((c) => c.pagePath === path && (c.status === 'approved' || (c.status === 'pending' && c.userId === viewerId)))
          .sort(byTime(1)).slice(0, limit).map(copy)
      },
      async query(q) {
        return [...comments.values()].filter((c) => (!q.status || c.status === q.status) && (!q.pagePath || c.pagePath === q.pagePath))
          .sort(byTime(q.order === 'asc' ? 1 : -1)).slice(q.offset, q.offset + q.limit).map(copy)
      },
      async existsSince(userId, body, since) { return [...comments.values()].some((c) => c.userId === userId && c.body === body && c.createdAt > since) },
      async countByStatus() {
        const out: Record<CommentStatus, number> = { pending: 0, approved: 0, rejected: 0 }
        for (const c of comments.values()) out[c.status]++
        return out
      },
      async pages(limit) {
        const m = new Map<string, { path: string; total: number; pending: number }>()
        for (const c of comments.values()) {
          const p = m.get(c.pagePath) ?? { path: c.pagePath, total: 0, pending: 0 }
          p.total++; if (c.status === 'pending') p.pending++
          m.set(c.pagePath, p)
        }
        return [...m.values()].sort((a, b) => b.pending - a.pending || b.total - a.total || a.path.localeCompare(b.path)).slice(0, limit)
      },
      async setStatus(id, status, at, by) { const c = comments.get(id); if (!c) return false; Object.assign(c, { status, moderatedAt: at, moderatedBy: by }); return true },
      async delete(id) {
        if (!comments.has(id)) return false
        removeComment(id)
        for (const [k, c] of comments) if (c.parentId === id) removeComment(k)
        return true
      },
      async update(id, p) { const c = comments.get(id); if (!c) return false; Object.assign(c, p); return true },
      async softDelete(id, at) { const c = comments.get(id); if (!c) return false; c.body = ''; c.deletedAt = at; return true },
      async countReplies(id) { return [...comments.values()].filter((c) => c.parentId === id).length },
      async listByUser(userId, q) {
        return [...comments.values()].filter((c) => c.userId === userId && c.deletedAt == null && (!q.status || c.status === q.status))
          .sort(byTime(-1)).slice(q.offset, q.offset + q.limit).map(copy)
      },
      async countByUser(userId, status) { return [...comments.values()].filter((c) => c.userId === userId && c.deletedAt == null && (!status || c.status === status)).length },
      async recentByUsers(ids, limit) {
        const set = new Set(ids)
        return [...comments.values()].filter((c) => set.has(c.userId) && c.status === 'approved' && c.deletedAt == null).sort(byTime(-1)).slice(0, limit).map(copy)
      },
    },
    likes: {
      async toggle(commentId, userId) {
        const k = `${commentId}:${userId}`
        if (likes.has(k)) { likes.delete(k); return false }
        likes.set(k, { commentId, userId }); return true
      },
      async counts(ids) {
        const want = new Set(ids); const m = new Map<number, number>()
        for (const l of likes.values()) if (want.has(l.commentId)) m.set(l.commentId, (m.get(l.commentId) ?? 0) + 1)
        return m
      },
      async likedBy(userId, ids) { const want = new Set(ids); return new Set([...likes.values()].filter((l) => l.userId === userId && want.has(l.commentId)).map((l) => l.commentId)) },
    },
    reading: {
      async merge(userId, entries) {
        const m = reading.get(userId) ?? new Map<string, ReadingEntry>()
        for (const e of entries) {
          const o = m.get(e.key)
          if (!o) { m.set(e.key, copy(e)); continue }
          const newer = e.updatedAt >= o.updatedAt
          const done = [o.completedAt, e.completedAt].filter((x): x is number => x != null)
          m.set(e.key, {
            key: e.key, path: newer ? e.path : o.path, title: newer ? e.title : o.title, kind: e.kind,
            percent: Math.max(o.percent, e.percent), updatedAt: Math.max(o.updatedAt, e.updatedAt), completedAt: done.length ? Math.min(...done) : null,
          })
        }
        reading.set(userId, m)
      },
      async list(userId, limit) { return [...(reading.get(userId)?.values() ?? [])].sort((a, b) => b.updatedAt - a.updatedAt).slice(0, limit).map(copy) },
      async count(userId) { const all = [...(reading.get(userId)?.values() ?? [])]; return { started: all.length, completed: all.filter((e) => e.completedAt != null).length } },
      async clear(userId) { reading.delete(userId) },
    },
    favorites: {
      async add(userId, kind, slug, at) { if (!favorites.some((f) => f.userId === userId && f.kind === kind && f.slug === slug)) favorites.push({ userId, kind, slug, createdAt: at }) },
      async remove(userId, kind, slug) { const i = favorites.findIndex((f) => f.userId === userId && f.kind === kind && f.slug === slug); if (i >= 0) favorites.splice(i, 1) },
      async list(userId) { return favorites.filter((f) => f.userId === userId).sort((a, b) => b.createdAt - a.createdAt).map(({ kind, slug, createdAt }) => ({ kind, slug, createdAt })) },
      async recentByUsers(ids, limit, kind) { const set = new Set(ids); return favorites.filter((f) => set.has(f.userId) && f.kind === kind).sort((a, b) => b.createdAt - a.createdAt).slice(0, limit).map(copy) },
    },
    follows: {
      async follow(a, b, at) { if (a !== b && !follows.some((f) => f.a === a && f.b === b)) follows.push({ a, b, at }) },
      async unfollow(a, b) { const i = follows.findIndex((f) => f.a === a && f.b === b); if (i >= 0) follows.splice(i, 1) },
      async isFollowing(a, b) { return follows.some((f) => f.a === a && f.b === b) },
      async following(id, limit) { return follows.filter((f) => f.a === id).sort((x, y) => y.at - x.at).slice(0, limit).map((f) => f.b) },
      async followers(id, limit) { return follows.filter((f) => f.b === id).sort((x, y) => y.at - x.at).slice(0, limit).map((f) => f.a) },
      async counts(id) { return { followers: follows.filter((f) => f.b === id).length, following: follows.filter((f) => f.a === id).length } },
      async page(id, q) {
        const list = follows.filter((f) => (q.dir === 'followers' ? f.b : f.a) === id).map((f) => ({ userId: q.dir === 'followers' ? f.a : f.b, at: f.at }))
          .sort((x, y) => y.at - x.at || y.userId - x.userId)
        const b = q.before
        return (b ? list.filter((x) => x.at < b.at || (x.at === b.at && x.userId < b.userId)) : list).slice(0, q.limit)
      },
      async followedAmong(id, ids) { return follows.filter((f) => f.a === id && ids.includes(f.b)).map((f) => f.b) },
      async request(a, b, at) { if (a !== b && !requests.some((r) => r.a === a && r.b === b)) requests.push({ a, b, at }) },
      async dropRequest(a, b) { const i = requests.findIndex((r) => r.a === a && r.b === b); if (i >= 0) requests.splice(i, 1); return i >= 0 },
      async hasRequest(a, b) { return requests.some((r) => r.a === a && r.b === b) },
      async requestsFor(id, limit) { return requests.filter((r) => r.b === id).sort((x, y) => y.at - x.at || y.a - x.a).slice(0, limit).map((r) => ({ userId: r.a, at: r.at })) },
      async countRequests(id) { return requests.filter((r) => r.b === id).length },
    },
    aiCache: {
      async get(key, now) { const e = aiCache.get(key); return e && e.expiresAt > now ? e.value : null },
      async put(e) { aiCache.set(e.key, { ...e }) },
      async pruneBefore(now) { let n = 0; for (const [k, e] of aiCache) if (e.expiresAt <= now) { aiCache.delete(k); n++ } return n },
    },
    birthdays: {
      async create(row) { const id = birthdays.length + 1; birthdays.push({ ...row, id, sharedAt: null, shareMethod: null }); return id },
      async markShared(id, visitorHash, at, method) {
        const r = birthdays.find((b) => b.id === id && b.visitorHash === visitorHash)
        if (!r) return false
        r.sharedAt ??= at
        r.shareMethod ??= method
        return true
      },
      async count(f) { return birthdays.filter((r) => bdayMatch(r, f)).length },
      async countVisitors(f) { return new Set(birthdays.filter((r) => bdayMatch(r, f)).map((r) => r.visitorHash ?? r.ipHash)).size },
      async breakdown(field, q) {
        const counts = new Map<string | null, number>()
        for (const r of birthdays) if (bdayMatch(r, { since: q.since })) { const v = BDAY_GROUP[field](r); counts.set(v, (counts.get(v) ?? 0) + 1) }
        return [...counts].map(([value, count]) => ({ value, count }))
          .sort((a, b) => b.count - a.count || (a.value === b.value ? 0 : a.value === null ? -1 : b.value === null ? 1 : a.value < b.value ? -1 : 1))
          .slice(0, q.limit)
      },
      async list(q) { return [...birthdays].sort((a, b) => b.createdAt - a.createdAt || b.id - a.id).slice(q.offset, q.offset + q.limit).map(copy) },
    },
    retention: {
      async upsert(x) {
        const have = findSub(x.kind, x.channel, x.address)
        if (have) { have.month = x.month; have.day = x.day; return copy(have) }
        const row: Subscription = { id: subs.size ? Math.max(...subs.keys()) + 1 : 1, kind: x.kind, channel: x.channel, address: x.address, month: x.month, day: x.day, createdAt: x.at }
        subs.set(row.id, row)
        return copy(row)
      },
      async remove(kind, channel, address) {
        const have = findSub(kind, channel, address)
        if (!have) return false
        subs.delete(have.id)
        for (const [k, v] of sends) if (v.id === have.id) sends.delete(k)
        return true
      },
      async find(kind, channel, address) { const have = findSub(kind, channel, address); return have ? copy(have) : null },
      async due(q, afterId, limit) {
        return [...subs.values()]
          .filter((x) => x.id > afterId && x.kind === q.kind && (q.kind !== 'birthday' || q.days.some((d) => d.m === x.month && d.d === x.day)))
          .sort((a, b) => a.id - b.id).slice(0, limit).map(copy)
      },
      async claim(id, key, at) {
        const sub = subs.get(id)
        if (!sub || sends.has(`${id}|${key}`)) return false
        sends.set(`${id}|${key}`, { id, key, kind: sub.kind, claimedAt: at, sentAt: null })
        return true
      },
      async markSent(id, key, at) { const e = sends.get(`${id}|${key}`); if (e) e.sentAt = at },
      async release(id, key) { const e = sends.get(`${id}|${key}`); if (e && e.sentAt == null) sends.delete(`${id}|${key}`) },
      async pruneSendsBefore(t) { let n = 0; for (const [k, e] of sends) if (e.claimedAt < t) { sends.delete(k); n++ } return n },
      async stats(since) {
        return {
          subscriptions: tally([...subs.values()], (x) => `${x.kind}|${x.channel}`).map(({ item, count }) => ({ kind: item.kind, channel: item.channel, count })),
          sent: tally([...sends.values()].filter((x) => x.sentAt != null && x.sentAt >= since), (x) => x.kind).map(({ item, count }) => ({ kind: item.kind, count })),
        }
      },
    },
    passport: {
      async merge(userId, stamps) {
        if (!users.has(userId) || !stamps.length) return
        const m = passport.get(userId) ?? new Map<string, number>()
        for (const x of stamps) m.set(x.id, Math.min(m.get(x.id) ?? x.earnedAt, x.earnedAt))
        passport.set(userId, m)
      },
      async list(userId) {
        return [...(passport.get(userId) ?? new Map<string, number>())].map(([id, earnedAt]) => ({ id, earnedAt }))
          .sort((a, b) => a.earnedAt - b.earnedAt || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
      },
      async clear(userId) { passport.delete(userId) },
    },
    contributions: {
      async add(c) {
        const row: Contribution = { ...c, id: contributions.reduce((m, x) => Math.max(m, x.id), 0) + 1, status: 'pending', adminNote: '', decidedAt: null }
        contributions.push(row)
        return copy(row)
      },
      async get(id) { const c = contributions.find((x) => x.id === id); return c ? copy(c) : null },
      async listByUser(userId, limit) {
        return contributions.filter((c) => c.userId === userId).sort((a, b) => b.createdAt - a.createdAt || b.id - a.id).slice(0, limit).map(copy)
      },
      async list({ status, limit }) {
        return contributions.filter((c) => !status || c.status === status).sort((a, b) => b.createdAt - a.createdAt || b.id - a.id).slice(0, limit).map(copy)
      },
      async countPending(userId) { return contributions.filter((c) => c.userId === userId && c.status === 'pending').length },
      async countSince(userId, since) { return contributions.filter((c) => c.userId === userId && c.createdAt >= since).length },
      async countAccepted(userId) { return contributions.filter((c) => c.userId === userId && c.status === 'accepted').length },
      async decide(id, d) {
        const c = contributions.find((x) => x.id === id)
        if (!c || c.status !== 'pending') return null
        Object.assign(c, { status: d.status, adminNote: d.adminNote, decidedAt: d.at })
        return copy(c)
      },
    },
    medals: {
      async raise(userId, grades, at) {
        if (!users.has(userId) || !grades.length) return
        const m = medals.get(userId) ?? new Map<string, MedalAward>()
        for (const g of grades) {
          const held = m.get(g.medalId)
          if (!held || g.grade > held.grade) m.set(g.medalId, { medalId: g.medalId, grade: g.grade, awardedAt: at, seenAt: null })
        }
        medals.set(userId, m)
      },
      async list(userId) {
        return [...(medals.get(userId)?.values() ?? [])].map((a) => ({ ...a }))
          .sort((a, b) => a.awardedAt - b.awardedAt || (a.medalId < b.medalId ? -1 : a.medalId > b.medalId ? 1 : 0))
      },
      async markSeen(userId, medalIds, at) {
        const m = medals.get(userId)
        for (const id of medalIds) { const a = m?.get(id); if (a && a.seenAt == null) a.seenAt = at }
      },
      async clear(userId) { medals.delete(userId) },
    },
    games: {
      async merge(userId, days) {
        if (!users.has(userId) || !days.length) return
        const m = games.get(userId) ?? new Map<string, GameDay>()
        for (const x of days) {
          const k = `${x.game} ${x.day}`, held = m.get(k)
          if (!held || (x.done && !held.done) || (x.done === held.done && x.progress > held.progress)) m.set(k, { ...x })
        }
        games.set(userId, m)
      },
      async list(userId) {
        return [...(games.get(userId) ?? new Map<string, GameDay>()).values()].map((x) => ({ ...x }))
          .sort((a, b) => (a.game < b.game ? -1 : a.game > b.game ? 1 : a.day < b.day ? -1 : a.day > b.day ? 1 : 0))
      },
      async clear(userId) { games.delete(userId) },
    },
    gates: {
      async all() { return [...gateRows.values()].map((g) => ({ ...g })).sort((a, b) => (a.id < b.id ? -1 : 1)) },
      async set(g) { gateRows.set(g.id, { ...g }) },
    },
    polls: {
      async vote(pollId, userId, option) { if (!users.has(userId)) return; const m = pollVotes.get(pollId) ?? new Map<number, string>(); m.set(userId, option); pollVotes.set(pollId, m) },
      async counts(pollId) { const out: Record<string, number> = {}; for (const c of pollVotes.get(pollId)?.values() ?? []) out[c] = (out[c] ?? 0) + 1; return out },
      async choice(pollId, userId) { return pollVotes.get(pollId)?.get(userId) ?? null },
    },
    course: {
      async finish(userId, at) { if (users.has(userId) && !courseDone.has(userId)) courseDone.set(userId, at); return courseDone.get(userId) ?? at },
      async finishedAt(userId) { return courseDone.get(userId) ?? null },
    },
    invites: {
      async add(inviteeId, inviterId, at) { if (invites.has(inviteeId) || !users.has(inviteeId) || !users.has(inviterId)) return false; invites.set(inviteeId, { inviterId, at }); return true },
      async countFor(inviterId) { return [...invites].filter(([k, v]) => { const u = users.get(k); return v.inviterId === inviterId && !!u && u.emailVerifiedAt != null && !u.blocked }).length },
    },
    narrator: {
      async add(userId, a) { if (users.has(userId)) narratorAsks.push({ ...a, userId }) },
      async countSince(userId, since) { return narratorAsks.filter((a) => a.userId === userId && a.at >= since).length },
      async recent(limit) { return narratorAsks.map((a, i) => ({ a, i })).sort((x, y) => y.a.at - x.a.at || y.i - x.i).slice(0, limit).map(({ a }) => ({ question: a.question, hits: a.hits, top: a.top, at: a.at })) },
      async trim(keep) { narratorAsks = narratorAsks.map((a, i) => ({ a, i })).sort((x, y) => x.a.at - y.a.at || x.i - y.i).slice(-keep).map(({ a }) => a) },
    },
    notebook: {
      async list(userId) { return [...(notebooks.get(userId)?.values() ?? [])].map((n) => ({ ...n })).sort((a, b) => b.at - a.at || (a.id < b.id ? -1 : 1)) },
      async put(userId, rows) {
        if (!users.has(userId)) return
        const m = notebooks.get(userId) ?? new Map<string, import('../types').NotebookRow>()
        for (const n of rows) m.set(n.id, { ...n })
        notebooks.set(userId, m)
      },
      async prune(userId, before) { const m = notebooks.get(userId); if (m) for (const [k, n] of m) if (n.gone != null && n.gone < before) m.delete(k) },
    },
    replay: {
      async list(userId) { return [...(replays.get(userId)?.values() ?? [])].map((r) => ({ ...r })).sort((a, b) => (a.series < b.series ? -1 : 1)) },
      async put(userId, rows) {
        if (!users.has(userId)) return
        const m = replays.get(userId) ?? new Map<string, import('../types').ReplayRow>()
        for (const r of rows) m.set(r.series, { ...r })
        replays.set(userId, m)
      },
    },
    fal: {
      async add(userId, ghazal, at) { if (users.has(userId)) falDraws.set(userId, [...(falDraws.get(userId) ?? []), { ghazal, at }]) },
      async list(userId, limit) { return [...(falDraws.get(userId) ?? [])].reverse().sort((a, b) => b.at - a.at).slice(0, limit).map((d) => ({ ...d })) },
      async countSince(userId, since) { return (falDraws.get(userId) ?? []).filter((d) => d.at >= since).length },
      async trim(userId, keep) { const l = falDraws.get(userId); if (l && l.length > keep) falDraws.set(userId, [...l].sort((a, b) => a.at - b.at).slice(-keep)) },
    },
    ganj: {
      async getPlayer(userId) { const p = ganjPlayers.get(userId); return p ? { ...p } : null },
      async putPlayer(p) {
        if (!users.has(p.userId)) return
        const held = ganjPlayers.get(p.userId)
        ganjPlayers.set(p.userId, { ...p, startedAt: held?.startedAt ?? p.startedAt })
      },
      async listPlayers() { return [...ganjPlayers.values()].map((p) => ({ ...p })).sort((a, b) => b.lastAt - a.lastAt || a.userId - b.userId) },
      async listStages(userId) { return [...(ganjStages.get(userId)?.values() ?? [])].map((x) => ({ ...x })).sort((a, b) => a.stage - b.stage) },
      async putStage(userId, x) {
        if (!users.has(userId)) return
        const m = ganjStages.get(userId) ?? new Map<number, GanjStage>()
        m.set(x.stage, { ...x, openedAt: m.get(x.stage)?.openedAt ?? x.openedAt })
        ganjStages.set(userId, m)
      },
      async allStages() {
        return [...ganjStages].sort((a, b) => a[0] - b[0]).flatMap(([userId, m]) => [...m.values()].sort((a, b) => a.stage - b.stage).map((x) => ({ ...x, userId })))
      },
      async addAttempt(a) { if (users.has(a.userId)) ganjAttempts.push({ ...a }) },
      async recentAttempts(limit) { return ganjAttempts.map((a, i) => ({ a, i })).sort((x, y) => y.a.at - x.a.at || y.i - x.i).slice(0, limit).map(({ a }) => ({ ...a })) },
      async attemptsSince(since) {
        const list = ganjAttempts.filter((a) => a.at >= since)
        const ok = list.filter((a) => a.ok).length
        return { ok, wrong: list.length - ok }
      },
      async listSettings() { return [...ganjSettings.values()].map((x) => ({ ...x })).sort((a, b) => a.stage - b.stage) },
      async putSetting(x) { ganjSettings.set(x.stage, { ...x }) },
      async clear(userId) { ganjStages.delete(userId); ganjPlayers.delete(userId) },
    },
    caravan: {
      async get(userId) { return caravan.get(userId) ?? null },
      async put(userId, state) { if (users.has(userId)) caravan.set(userId, state) },
      async clear(userId) { caravan.delete(userId) },
    },
    secrets: {
      async getOrCreate(name, value) { if (!secrets.has(name)) secrets.set(name, value); return secrets.get(name)! },
    },
    cityRequests: {
      async add(row) { cityRequests.push({ id: cityRequests.length + 1, ...row }) },
      async topCities(q) {
        const m = new Map<string, { count: number; lastAt: number }>()
        for (const r of cityRequests) {
          if (r.kind !== 'view' || !r.citySlug || (q.since != null && r.createdAt < q.since)) continue
          const x = m.get(r.citySlug) ?? { count: 0, lastAt: 0 }
          m.set(r.citySlug, { count: x.count + 1, lastAt: Math.max(x.lastAt, r.createdAt) })
        }
        return [...m].map(([slug, x]) => ({ slug, ...x })).sort((a, b) => b.count - a.count || b.lastAt - a.lastAt).slice(0, q.limit)
      },
      async topUnmatched(q) {
        const m = new Map<string, { count: number; lastAt: number }>()
        for (const r of cityRequests) {
          if (r.kind !== 'unmatched' || !r.query || (q.since != null && r.createdAt < q.since)) continue
          const x = m.get(r.query) ?? { count: 0, lastAt: 0 }
          m.set(r.query, { count: x.count + 1, lastAt: Math.max(x.lastAt, r.createdAt) })
        }
        return [...m].map(([query, x]) => ({ query, ...x })).sort((a, b) => b.count - a.count || b.lastAt - a.lastAt).slice(0, q.limit)
      },
      async recent(q) { return [...cityRequests].reverse().slice(0, q.limit) },
      async totals(q) {
        const rows = cityRequests.filter((r) => q.since == null || r.createdAt >= q.since)
        return { views: rows.filter((r) => r.kind === 'view').length, unmatched: rows.filter((r) => r.kind === 'unmatched').length }
      },
    },
    posts: agora.repo,
    journey: journey.repo,
    audience: audience.repo,
    staff: staff.repo,
    social: {
      async findByProvider(provider, providerUserId) {
        const hit = socialAccounts.get(`${provider}:${providerUserId}`)
        return hit ? { ...hit } : null
      },
      async listForUser(userId) {
        return [...socialAccounts.values()].filter((x) => x.userId === userId).sort((a, b) => a.createdAt - b.createdAt).map((x) => ({ ...x }))
      },
      async link(a) {
        const key = `${a.provider}:${a.providerUserId}`
        for (const [k, v] of socialAccounts) {
          if (v.userId === a.userId && v.provider === a.provider && k !== key) socialAccounts.delete(k)
        }
        const prev = socialAccounts.get(key)
        socialAccounts.set(key, { ...a, createdAt: prev?.createdAt ?? a.createdAt })
      },
      async unlink(userId, provider) {
        let removed = false
        for (const [k, v] of socialAccounts) {
          if (v.userId === userId && v.provider === provider) { socialAccounts.delete(k); removed = true }
        }
        return removed
      },
    },
    async maintain() {},
    close() {},
  }
}

export const createMemoryStorage: StorageFactory = async () => memoryStorage()
