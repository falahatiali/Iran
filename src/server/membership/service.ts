/* «ویژهٔ اعضا» on the server: which doors are closed to guests (lib/gates.ts, switched by the admin), and «دفتر فال»,
 * the ghazals a member drew. The doors' state is the same for every visitor, so it is cached in the process for a
 * few seconds; a change by the admin is seen by this process at once. */
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { needPermission } from '../accounts/staff'
import { FAL, GATES, GATE_IDS, isGateId, resolveGates, type FalDraw, type GateId, type GateState } from '../../lib/gates'
import { GHAZAL_COUNT } from '../../data/library/hafez/paths'
import { pollClosesAt, pollOpen, publicAt, readingMinutes, weeklyState, WEEKLY_SLUG, type WeeklyBody, type WeeklyCard, type WeeklyPiece, type WeeklyPoll, type WeeklyPollView } from '../../lib/weekly'
import { testPieces, WEEKLY_PIECES, WEEKLY_POLL } from '../weekly/pieces'
import { ask, cleanQuestion, NARRATOR, type Index, type NarratorAnswer } from '../../lib/narrator'
import { narratorIndex } from '../narrator/corpus'
import type { NarratorAsk } from '../comments/storage/types'
import { INVITE, mayClaim, memberNoOf } from '../../lib/invite'
import { COURSE } from '../../data/play/course'
import type { Note } from '../../lib/notebook/notebook'
import { cleanJourneys, JOURNEY_SYNC, mergeJourneys, type Journeys } from '../../lib/replay/journeys'
import { cleanGone, cleanNote, liveNotes, mergeNotebook, NOTEBOOK_SYNC } from '../../lib/notebook/sync'

const CACHE_MS = 15_000
const DAY = 86_400_000

export interface AdminGate { id: GateId; label: string; where: string; pitch: string; enabled: boolean; defaultOn: boolean; updatedAt: number | null }

const weeklyCard = (p: WeeklyPiece, state: WeeklyCard['state']): WeeklyCard => ({ slug: p.slug, kicker: p.kicker, title: p.title, lead: p.lead, release: p.release, state, publicAt: publicAt(p.release), minutes: readingMinutes(p) })
const weeklyBody = (p: WeeklyPiece): WeeklyBody => ({ sections: p.sections, sources: p.sources, more: p.more })

export function membershipService(ctx: Pick<AccountContext, 'db' | 'now'> & Partial<Pick<AccountContext, 'rl'>> & { weekly?: readonly WeeklyPiece[]; narrator?: Index; poll?: WeeklyPoll | null }) {
  const { db, now, rl } = ctx
  const poll = ctx.poll === undefined ? WEEKLY_POLL : ctx.poll
  async function pollView(): Promise<WeeklyPollView | null> {
    if (!poll) return null
    const counts = await db.polls.counts(poll.id)
    const options = poll.options.map((o) => ({ ...o, votes: counts[o.id] ?? 0 }))
    return { id: poll.id, question: poll.question, open: pollOpen(poll.until, now()), closesAt: pollClosesAt(poll.until), options, total: options.reduce((s, o) => s + o.votes, 0) }
  }
  const pieces = ctx.weekly ?? (process.env.WEEKLY_TEST_PIECES === '1' ? testPieces(now()) : WEEKLY_PIECES)
  let cached: { at: number; state: GateState } | null = null
  async function gateStates(): Promise<GateState> {
    const t = now()
    if (cached && t - cached.at < CACHE_MS && t >= cached.at) return cached.state
    const state = resolveGates(await db.gates.all())
    cached = { at: t, state }
    return state
  }
  return {
    gateStates,

    async adminGates(viewer: SessionUser | null): Promise<{ gates: AdminGate[] }> {
      needPermission(viewer, 'content.manage')
      const rows = new Map((await db.gates.all()).map((r) => [r.id, r]))
      return { gates: GATE_IDS.map((id) => ({ id, label: GATES[id].label, where: GATES[id].where, pitch: GATES[id].pitch, defaultOn: GATES[id].defaultOn, enabled: rows.get(id)?.enabled ?? GATES[id].defaultOn, updatedAt: rows.get(id)?.updatedAt ?? null })) }
    },

    async adminSetGate(viewer: SessionUser | null, rawId: unknown, rawOn: unknown): Promise<{ id: GateId; enabled: boolean }> {
      const me = needPermission(viewer, 'content.manage')
      if (!isGateId(rawId) || typeof rawOn !== 'boolean') throw new AppError('invalid_input')
      await db.gates.set({ id: rawId, enabled: rawOn, updatedAt: now(), updatedBy: me.id })
      cached = null
      return { id: rawId, enabled: rawOn }
    },

    /** A member's draw goes into their «دفتر فال». Quietly ignored past the day's cap: the fal itself never fails. */
    async logFal(user: SessionUser | null, rawGhazal: unknown): Promise<{ saved: boolean }> {
      if (!user) throw new AppError('unauthorized')
      if (typeof rawGhazal !== 'number' || !Number.isInteger(rawGhazal) || rawGhazal < 1 || rawGhazal > GHAZAL_COUNT) throw new AppError('invalid_input')
      const t = now()
      if (await db.fal.countSince(user.id, t - DAY) >= FAL.perDay) return { saved: false }
      await db.fal.add(user.id, rawGhazal, t)
      await db.fal.trim(user.id, FAL.keep)
      return { saved: true }
    },

    /** «پروندهٔ هفته»: the released pieces, newest first. The same for every visitor. */
    async weeklyList(): Promise<{ pieces: WeeklyCard[] }> {
      const t = now()
      const early = (await gateStates())['weekly-early']
      return { pieces: pieces.flatMap((p) => { const s = weeklyState(p.release, t, early); return s === 'scheduled' ? [] : [weeklyCard(p, s)] }).sort((a, b) => (a.release < b.release ? 1 : -1)) }
    },

    /** One piece. Its words are sent only when this reader may read them: everyone once it is public, a member
     * from its release. `user` undefined = the shared, cacheable answer that never looks at the session. */
    async weeklyPiece(rawSlug: unknown, user?: SessionUser | null): Promise<{ piece: WeeklyCard; body: WeeklyBody | null }> {
      const p = typeof rawSlug === 'string' && WEEKLY_SLUG.test(rawSlug) ? pieces.find((x) => x.slug === rawSlug) : undefined
      const state = p ? weeklyState(p.release, now(), (await gateStates())['weekly-early']) : 'scheduled'
      if (!p || state === 'scheduled') throw new AppError('not_found')
      if (user === null) throw new AppError('unauthorized')
      return { piece: weeklyCard(p, state), body: state === 'public' || user ? weeklyBody(p) : null }
    },

    /** «از راوی بپرس»: the passages of the site's own texts that fit the question, word for word. A member's
     * question is kept (the day's cap, and so the admin sees what readers look for); a guest may ask only while
     * the admin keeps the door open, and nothing of theirs is kept. */
    async askNarrator(user: SessionUser | null, rawQuestion: unknown): Promise<{ answers: NarratorAnswer[]; left: number | null }> {
      if (!user && (await gateStates()).narrator) throw new AppError('unauthorized')
      const question = cleanQuestion(rawQuestion)
      if (!question) throw new AppError('invalid_input')
      const t = now()
      if (!user) {
        if (rl) { if (await rl.exceeded('narrator:guests', 600, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 }); await rl.hit('narrator:guests') }
        return { answers: ask(ctx.narrator ?? narratorIndex(), question), left: null }
      }
      const used = await db.narrator.countSince(user.id, t - DAY)
      if (used >= NARRATOR.perDay) throw new AppError('too_many_requests', { retryAfter: 3600 })
      const answers = ask(ctx.narrator ?? narratorIndex(), question)
      await db.narrator.add(user.id, { question, hits: answers.length, top: answers[0]?.href ?? null, at: t })
      if (used % 50 === 0) await db.narrator.trim(NARRATOR.keep)
      return { answers, left: NARRATOR.perDay - used - 1 }
    },

    /** what members asked lately, without who asked: the admin sees what readers look for and what found nothing */
    async adminNarrator(viewer: SessionUser | null): Promise<{ asks: NarratorAsk[] }> {
      needPermission(viewer, 'content.manage')
      return { asks: await db.narrator.recent(100) }
    },

    /** «دعوت دوستان»: who stands behind an invitation link. The name is shown only when that member's profile is
     * public; the same answer for every visitor. */
    async inviteInfo(rawNo: unknown): Promise<{ memberNo: number; name: string | null }> {
      const no = memberNoOf(rawNo)
      const host = no ? await db.users.findById(no) : null
      if (!host || host.blocked) throw new AppError('not_found')
      return { memberNo: host.id, name: host.profilePublic ? host.displayName : null }
    },

    /** A new member says whose link brought them. Counted once, only for a young account, never for oneself.
     * Quiet when it cannot be counted: the friend's sign-up never fails because of it. */
    async claimInvite(user: SessionUser | null, rawNo: unknown): Promise<{ counted: boolean }> {
      if (!user) throw new AppError('unauthorized')
      const no = memberNoOf(rawNo)
      if (!no || no === user.id) return { counted: false }
      const [me, host] = await Promise.all([db.users.findById(user.id), db.users.findById(no)])
      if (!me || !host || host.blocked || !mayClaim(me.createdAt, now())) return { counted: false }
      // the host must have been here first
      if (host.createdAt >= me.createdAt) return { counted: false }
      return { counted: await db.invites.add(me.id, host.id, now()) }
    },

    /** how many friends came by this member's link (proven addresses only) */
    async myInvites(user: SessionUser | null): Promise<{ friends: number; hostAt: number }> {
      if (!user) throw new AppError('unauthorized')
      return { friends: await db.invites.countFor(user.id), hostAt: INVITE.hostAt }
    },

    /** «هفت روز با ایران»: a member who marked every day gets the certificate; the first day it was asked for
     * is its date and never moves. The days are the reader's own word, as on the course page itself. */
    async finishCourse(user: SessionUser | null, rawDays: unknown): Promise<{ at: number; memberNo: number; name: string | null }> {
      if (!user) throw new AppError('unauthorized')
      const days = new Set(Array.isArray(rawDays) ? rawDays.filter((d): d is number => typeof d === 'number') : [])
      const already = await db.course.finishedAt(user.id)
      if (already == null && !COURSE.every((c) => days.has(c.day))) throw new AppError('invalid_input')
      return { at: already ?? await db.course.finish(user.id, now()), memberNo: user.id, name: user.displayName }
    },

    /** «رأی اعضا»: the poll and its count, the same for every visitor. */
    async weeklyPoll(): Promise<{ poll: WeeklyPollView | null }> { return { poll: await pollView() } },

    /** a member's own choice in the open poll */
    async myPollChoice(user: SessionUser | null): Promise<{ choice: string | null }> {
      if (!user) throw new AppError('unauthorized')
      return { choice: poll ? await db.polls.choice(poll.id, user.id) : null }
    },

    /** A member votes, or changes their vote, while the poll is open. The answer is the new count. */
    async votePoll(user: SessionUser | null, rawPoll: unknown, rawOption: unknown): Promise<{ poll: WeeklyPollView; choice: string }> {
      if (!user) throw new AppError('unauthorized')
      if (user.blocked) throw new AppError('blocked')
      if (!poll || rawPoll !== poll.id || typeof rawOption !== 'string' || !poll.options.some((o) => o.id === rawOption)) throw new AppError('invalid_input')
      if (!pollOpen(poll.until, now())) throw new AppError('forbidden')
      if (rl) {
        const bucket = `poll:user:${user.id}`
        if (await rl.exceeded(bucket, 20, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
        await rl.hit(bucket)
      }
      await db.polls.vote(poll.id, user.id, rawOption, now())
      return { poll: (await pollView())!, choice: rawOption }
    },

    /** «دفتر من»: join this browser's notes and removal marks with the account's; the answer is what the account
     * holds now. Idempotent. Untrusted input is cleaned first (lib/notebook/sync.ts). */
    async syncNotebook(user: SessionUser | null, raw: unknown): Promise<{ notes: Note[] }> {
      if (!user) throw new AppError('unauthorized')
      const r = (raw && typeof raw === 'object' ? raw : {}) as { notes?: unknown; gone?: unknown }
      const t = now()
      const notes = (Array.isArray(r.notes) ? r.notes.slice(0, NOTEBOOK_SYNC.keep) : []).flatMap((n) => { const c = cleanNote(n, t); return c ? [c] : [] })
      const gone = cleanGone(r.gone, t)
      const held = await db.notebook.list(user.id)
      if (!notes.length && !Object.keys(gone).length) return { notes: liveNotes(held) }
      if (rl) {
        const bucket = `notebook:user:${user.id}`
        if (await rl.exceeded(bucket, NOTEBOOK_SYNC.rate, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
        await rl.hit(bucket)
      }
      const merged = mergeNotebook(held, notes, gone)
      const before = new Map(held.map((n) => [n.id, JSON.stringify(n)]))
      // only the newest notes are kept; the rest are marked removed, so the cap holds on every browser
      const keep = new Set(liveNotes(merged).map((n) => n.id))
      const final = merged.map((n) => (n.gone == null && !keep.has(n.id) ? { ...n, gone: t } : n))
      await db.notebook.put(user.id, final.filter((n) => before.get(n.id) !== JSON.stringify(n)))
      await db.notebook.prune(user.id, t - NOTEBOOK_SYNC.goneDays * DAY)
      return { notes: liveNotes(final) }
    },

    /** «نامه می‌رسد»: join this browser's journeys (series → start day) with the account's; the copy set last stands. */
    async syncReplay(user: SessionUser | null, raw: unknown): Promise<{ journeys: Journeys }> {
      if (!user) throw new AppError('unauthorized')
      const t = now()
      const sent = cleanJourneys((raw as { journeys?: unknown } | null)?.journeys, t)
      const held: Journeys = Object.fromEntries((await db.replay.list(user.id)).map((r) => [r.series, { start: r.start, at: r.at }]))
      if (!Object.keys(sent).length) return { journeys: held }
      if (rl) {
        const bucket = `replay:user:${user.id}`
        if (await rl.exceeded(bucket, JOURNEY_SYNC.rate, 3_600_000)) throw new AppError('too_many_requests', { retryAfter: 600 })
        await rl.hit(bucket)
      }
      const merged = mergeJourneys(held, sent)
      const changed = Object.entries(merged).filter(([id, j]) => held[id]?.start !== j.start || held[id]?.at !== j.at)
      if (changed.length) await db.replay.put(user.id, changed.map(([series, j]) => ({ series, start: j.start, at: j.at })))
      return { journeys: merged }
    },

    async falDiary(user: SessionUser | null): Promise<{ draws: FalDraw[] }> {
      if (!user) throw new AppError('unauthorized')
      return { draws: await db.fal.list(user.id, FAL.keep) }
    },
  }
}
