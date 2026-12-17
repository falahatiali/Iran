/* The card of a play in the Friday cup, drawn on request (/card/cup/<week>/<pub>/<size>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/cupCard.ts. A place can change until the cup closes, so the card's id
 * carries what it shows. */
import { cupCardSvg } from '../../lib/og/cupCard'
import { isCupSize } from '../../lib/cup/model'
import { cup } from '../cupApi'
import { cardResponse, plainResponse } from '../og/draw'

export async function cupCardResponse(p: { week: string; pub: string; size: string }): Promise<Response> {
  const { size } = p
  if (!isCupSize(size)) return plainResponse(404, 'not found')
  const card = await (await cup()).card(p.week, p.pub)
  if (!card) return plainResponse(404, 'not found')
  return cardResponse(['cup', p.week, p.pub, size, card.row.rank, card.players, card.final ? 'final' : 'open'].join('|'), (measure) => cupCardSvg(card, size, measure))
}
