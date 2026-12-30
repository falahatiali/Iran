/* A reader's four corners as an image, drawn on request (/card/corners/<code>/<size>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/cornersCard.ts. */
import { cornersCardSvg } from '../../lib/og/cornersCard'
import { isCornersSize } from '../../lib/corners/model'
import { cardResponse, plainResponse } from '../og/draw'
import { cornersFor } from './resolve'

export async function cornersCardResponse(p: { code: string; size: string }): Promise<Response> {
  const { size } = p
  const corners = isCornersSize(size) ? await cornersFor(p.code) : null
  if (!corners || !isCornersSize(size)) return plainResponse(404, 'not found')
  return cardResponse(['corners', p.code, size].join('|'), (measure) => cornersCardSvg(corners, size, measure))
}
