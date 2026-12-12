/* Calls for «انجمن»: reads never throw (a lost connection is an answer too), writes carry the CSRF token. */
import type { ApiResult } from '../../lib/commentTypes'

type Fn<D, R> = (opts: { data: D }) => Promise<R>
type Res = { ok: boolean; error?: string }

/** a read: the answer, or `{ ok: false, error: 'network' }` */
export async function read<D, R extends Res>(fn: Fn<D, R>, data: D): Promise<R | { ok: false; error: string }> {
  try { return await fn({ data }) } catch { return { ok: false, error: 'network' } }
}
export type { ApiResult }
