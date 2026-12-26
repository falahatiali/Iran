/* «ویژهٔ اعضا» on the server: which doors are closed to guests (lib/gates.ts, switched by the admin), and «دفتر فال»,
 * the ghazals a member drew. The doors' state is the same for every visitor, so it is cached in the process for a
 * few seconds; a change by the admin is seen by this process at once. */
import { AppError } from '../comments/errors'
import type { SessionUser } from '../comments/service'
import type { AccountContext } from '../accounts/context'
import { needPermission } from '../accounts/staff'
import { FAL, GATES, GATE_IDS, isGateId, resolveGates, type FalDraw, type GateId, type GateState } from '../../lib/gates'
import { GHAZAL_COUNT } from '../../data/library/hafez/paths'

const CACHE_MS = 15_000
const DAY = 86_400_000

export interface AdminGate { id: GateId; label: string; where: string; pitch: string; enabled: boolean; defaultOn: boolean; updatedAt: number | null }

export function membershipService(ctx: Pick<AccountContext, 'db' | 'now'>) {
  const { db, now } = ctx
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

    async falDiary(user: SessionUser | null): Promise<{ draws: FalDraw[] }> {
      if (!user) throw new AppError('unauthorized')
      return { draws: await db.fal.list(user.id, FAL.keep) }
    },
  }
}
