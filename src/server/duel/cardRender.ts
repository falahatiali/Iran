/* The card of a duel, drawn on request (/card/duel/<code>/<size>). The drawing room is server/og/draw.ts; the
 * picture is lib/og/duelCard.ts. The card changes as friends play, so its id carries the plays it shows. */
import { duelCardSvg } from '../../lib/og/duelCard'
import { isDuelSize } from '../../lib/duel/model'
import { duels } from '../duelApi'
import { cardResponse, plainResponse } from '../og/draw'

export async function duelCardResponse(p: { code: string; size: string }): Promise<Response> {
  const { size } = p
  if (!isDuelSize(size)) return plainResponse(404, 'not found')
  const card = await (await duels()).card(p.code)
  if (!card) return plainResponse(404, 'not found')
  const shown = card.plays.slice(0, 4)
  const id = ['duel', p.code, size, card.plays.length > 1 ? 'many' : 'one', ...shown.map((x) => `${x.name ?? ''}:${x.score}:${x.ms}`)].join('|')
  return cardResponse(id, (measure) => duelCardSvg(card.plays, size, measure))
}
