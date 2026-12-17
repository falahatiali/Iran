/* On-demand PNG share card for Live Moshaereh (/card/moshaereh/<code>/<size>). */
import { isMoshaerehSize, moshaerehCardSvg } from '../../lib/og/moshaerehCard'
import { soundMoshaereh, type VerseRef } from '../../lib/moshaereh/rules'
import { getArena } from '../arenaApi'
import { cardResponse, plainResponse } from '../og/draw'

export async function moshaerehCardResponse(p: { code: string; size: string }): Promise<Response> {
  const size = p.size
  if (!isMoshaerehSize(size)) return plainResponse(404, 'not found')
  const snap = await (await getArena()).publicSnapshot(p.code)
  if (!snap || snap.game !== 'moshaereh' || !soundMoshaereh(snap.state)) return plainResponse(404, 'not found')
  const st = snap.state
  const verses: VerseRef[] = st.history
    .filter((e): e is Extract<typeof e, { kind: 'verse' }> => e.kind === 'verse')
    .slice(-3)
    .reverse()
    .map((e) => e.verse)
  const id = ['moshaereh', p.code, p.size, String(st.scores[0]), String(st.scores[1]), String(snap.winner ?? 'd'), ...verses.map((v) => v.id)].join('|')
  return cardResponse(id, (measure) => moshaerehCardSvg({
    players: snap.players,
    scores: st.scores,
    winner: snap.winner === 0 || snap.winner === 1 ? snap.winner : null,
    verses,
  }, size, measure))
}
