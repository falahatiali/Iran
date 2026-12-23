/* The card of a «راه خون» result, drawn on request (/card/rah-khun/<from.to.steps>/<size>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/rahKhunCard.ts. A code the kin graph does not allow has no card. */
import { rahKhunCardSvg } from '../../lib/og/rahKhunCard'
import { decodeResult, isRahSize } from '../../lib/shahnameh/rahKhun'
import { cardResponse, plainResponse } from '../og/draw'

export function rahCardResponse(p: { code: string; size: string }): Promise<Response> | Response {
  const result = decodeResult(p.code)
  const { size } = p
  if (!result || !isRahSize(size)) return plainResponse(404, 'not found')
  return cardResponse(['rah-khun', p.code, size].join('|'), (measure) => rahKhunCardSvg(result, size, measure))
}
