/* The reader's own shelf: reading progress, favorite figures, suggestions, and profile settings.
 * Reading and favorites merge with what the browser kept before sign-in. */
import { realEmail } from '../../lib/accountEmail'
import { AppError } from '../comments/errors'
import { cleanLine, cleanPath, cleanText } from '../comments/sanitize'
import type { ReadingEntry, Storage } from '../comments/storage/types'
import type { SessionUser } from '../comments/service'
import { avatarFor, isAvatarKey, type AccountSettings, type ReadingItem, type Suggestion } from '../../lib/accountTypes'
import type { AccountContext } from './context'
import { allFigures, figureBySlug, LANDMARKS, titleForPath } from './catalog'
import { assignUsername, validUsername } from './usernames'

export const READING = { batch: 100, keep: 1000, keyRe: /^[a-z0-9][a-z0-9:/._~-]{0,159}$/, kindRe: /^[a-z][a-z-]{0,23}$/, done: 90 } as const
/** the `favorites` kind of a hearted figure (followed entries share the table under their own kind) */
export const FIGURE = 'figure'

/** Untrusted entries from the browser → clean rows, or dropped. Times in the future are clamped to now. */
export function cleanEntries(raw: unknown, now: number): ReadingEntry[] {
  if (!Array.isArray(raw)) throw new AppError('invalid_input')
  const out = new Map<string, ReadingEntry>()
  for (const e of raw.slice(0, READING.batch)) {
    if (!e || typeof e !== 'object') continue
    const r = e as Record<string, unknown>
    const key = typeof r.key === 'string' ? r.key : ''
    const path = cleanPath(r.path)
    const kind = typeof r.kind === 'string' && READING.kindRe.test(r.kind) ? r.kind : 'page'
    const percent = Math.round(Math.min(100, Math.max(0, Number(r.percent) || 0)))
    const updatedAt = Math.min(now, Math.max(0, Number(r.updatedAt) || now))
    if (!READING.keyRe.test(key) || path === null || percent <= 0) continue
    const title = cleanLine(r.title, 120) || titleForPath(path).slice(0, 120)
    const completedAt = percent >= READING.done ? Math.min(now, Number(r.completedAt) || updatedAt) : null
    out.set(key, { key, path, title, kind, percent, updatedAt, completedAt })
  }
  return [...out.values()]
}

/** a reader's hearted figures that still exist in the content data, newest first */
export async function favoriteFiguresOf(db: Storage, userId: number) {
  return (await db.favorites.list(userId)).filter((f) => f.kind === FIGURE).flatMap((f) => {
    const fig = figureBySlug(f.slug)
    return fig ? [{ slug: fig.slug, name: fig.name, dynasty: fig.dynasty, years: fig.years, path: fig.path }] : []
  })
}

export function libraryService(ctx: AccountContext) {
  const { db, now, rl, limits: L } = ctx
  const need = (u: SessionUser | null): SessionUser => { if (!u) throw new AppError('unauthorized'); return u }
  const toItem = (e: ReadingEntry): ReadingItem => ({ ...e })

  const favoriteFigures = (userId: number) => favoriteFiguresOf(db, userId)

  const api = {
    /* ---------- reading progress ---------- */

    /** Merge the browser's progress into the account, return the merged list (newest first). Idempotent. */
    async syncReading(user: SessionUser | null, entries: unknown): Promise<{ items: ReadingItem[] }> {
      const u = need(user)
      const clean = cleanEntries(entries, now())
      if (clean.length) {
        if (await rl.exceeded(`read:user:${u.id}`, 240, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
        await rl.hit(`read:user:${u.id}`)
        await db.reading.merge(u.id, clean)
      }
      return { items: (await db.reading.list(u.id, READING.keep)).map(toItem) }
    },

    async clearReading(user: SessionUser | null) {
      await db.reading.clear(need(user).id)
      return {}
    },

    /** What to read next: unread rulers near what was read or loved, then the landmark pages. */
    async suggestions(user: SessionUser | null): Promise<{ items: Suggestion[] }> {
      const u = need(user)
      const read = await db.reading.list(u.id, READING.keep)
      const seen = new Set(read.map((r) => r.path))
      const favs = (await db.favorites.list(u.id)).filter((f) => f.kind === FIGURE).map((f) => figureBySlug(f.slug)).filter((f) => !!f)
      const readFigs = read.flatMap((r) => (r.path.startsWith('/king/') ? [figureBySlug(r.path.slice(6))] : [])).filter((f) => !!f)
      const out: Suggestion[] = []
      const add = (s: Suggestion) => { if (!seen.has(s.path) && !out.some((o) => o.path === s.path)) out.push(s) }
      // half-read pages first: the easiest win
      for (const r of read) if (r.percent < READING.done && out.length < 3) out.push({ path: r.path, title: r.title, kind: r.kind, reason: `ادامهٔ خواندن · ${Math.round(r.percent).toLocaleString('fa-IR')}٪` })
      const near = [...favs, ...readFigs]
      for (const f of near) {
        const kin = allFigures().filter((x) => x.dynastySlug === f.dynastySlug && x.featured).sort((a, b) => Math.abs(a.start - f.start) - Math.abs(b.start - f.start))
        for (const k of kin.slice(0, 3)) add({ path: k.path, title: k.name, kind: 'king', reason: `هم‌دودمان ${f.name} · ${k.dynasty}` })
        if (out.length >= 8) break
      }
      for (const l of LANDMARKS) { if (out.length >= 10) break; add(l) }
      for (const f of allFigures().filter((x) => x.featured)) { if (out.length >= 12) break; add({ path: f.path, title: f.name, kind: 'king', reason: `${f.dynasty} · ${f.years}` }) }
      return { items: out.slice(0, 12) }
    },

    /* ---------- favorite figures ---------- */

    async favorites(user: SessionUser | null) {
      return { figures: await favoriteFigures(need(user).id) }
    },

    async setFavorite(user: SessionUser | null, slug: unknown, on: unknown) {
      const u = need(user)
      if (typeof slug !== 'string' || !figureBySlug(slug)) throw new AppError('not_found')
      if (on) await db.favorites.add(u.id, FIGURE, slug, now())
      else await db.favorites.remove(u.id, FIGURE, slug)
      return { slug, on: !!on }
    },

    /** union with what the browser kept while signed out */
    async syncFavorites(user: SessionUser | null, slugs: unknown) {
      const u = need(user)
      if (!Array.isArray(slugs)) throw new AppError('invalid_input')
      for (const s of slugs.slice(0, 200)) if (typeof s === 'string' && figureBySlug(s)) await db.favorites.add(u.id, FIGURE, s, now())
      return { figures: await favoriteFigures(u.id) }
    },

    /* ---------- settings ---------- */

    async settings(user: SessionUser | null): Promise<AccountSettings> {
      const u = (await db.users.findById(need(user).id))!
      const username = u.username ?? (await assignUsername(db.users, u))
      return {
        email: realEmail(u.email), displayName: u.displayName, username, bio: u.bio, avatar: avatarFor(u.avatar, u.email),
        profilePublic: u.profilePublic, showReading: u.showReading, showFavorites: u.showFavorites, showLikes: u.showLikes, journeyOff: u.journeyOff, hasPassword: !!u.passwordHash, createdAt: u.createdAt,
      }
    },

    async updateProfile(user: SessionUser | null, p: { displayName?: unknown; username?: unknown; bio?: unknown; avatar?: unknown; profilePublic?: unknown; showReading?: unknown; showFavorites?: unknown; showLikes?: unknown; journeyOff?: unknown }) {
      const u = need(user)
      if (u.blocked) throw new AppError('blocked')
      const patch: Parameters<typeof db.users.updateProfile>[1] = {}
      if (p.displayName !== undefined) {
        const n = cleanLine(p.displayName, L.nameMax)
        if (!n) throw new AppError('invalid_name')
        patch.displayName = n
      }
      if (p.username !== undefined) {
        const n = validUsername(p.username)
        if (!n) throw new AppError('invalid_username')
        patch.username = n
      }
      if (p.bio !== undefined) {
        const b = cleanText(p.bio, L.bioMax + 1)
        if (b.length > L.bioMax) throw new AppError('too_long', { max: L.bioMax })
        if ((b.match(/https?:\/\//gi) ?? []).length > 1) throw new AppError('spam')
        patch.bio = b || null
      }
      if (p.avatar !== undefined) { if (!isAvatarKey(p.avatar)) throw new AppError('invalid_input'); patch.avatar = p.avatar }
      if (p.profilePublic !== undefined) patch.profilePublic = !!p.profilePublic
      if (p.showReading !== undefined) patch.showReading = !!p.showReading
      if (p.showFavorites !== undefined) patch.showFavorites = !!p.showFavorites
      if (p.showLikes !== undefined) patch.showLikes = !!p.showLikes
      if (p.journeyOff !== undefined) patch.journeyOff = !!p.journeyOff
      // a profile opened to everyone has nobody left waiting at its door: those who asked are let in
      if (patch.profilePublic === true) {
        for (const r of await db.follows.requestsFor(u.id, 500)) { await db.follows.follow(r.userId, u.id, now()); await db.follows.dropRequest(r.userId, u.id) }
      }
      if (!(await db.users.updateProfile(u.id, patch))) throw new AppError('username_taken')
      return api.settings(u)
    },
  }
  return api
}
