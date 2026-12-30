/* The correction card of a checked sentence, drawn on request (/card/rasti/<id>/<size>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/rastiCard.ts. The id names a curated entry, so nothing a visitor types is drawn. */
import { rastiCardSvg } from '../../lib/og/rastiCard'
import { getEntry, isRastiSize } from '../../lib/rasti/model'
import { cardResponse, plainResponse } from '../og/draw'

export function rastiCardResponse(p: { id: string; size: string }): Promise<Response> | Response {
  const entry = getEntry(p.id)
  const { size } = p
  if (!entry || !isRastiSize(size)) return plainResponse(404, 'not found')
  return cardResponse(['rasti', entry.id, entry.verdict, size].join('|'), (measure) => rastiCardSvg(entry, size, measure))
}
