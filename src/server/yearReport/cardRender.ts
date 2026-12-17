/* The card of a year's report, drawn on request (/card/year/<code>/<size>?n=name). The drawing room is
 * server/og/draw.ts; the picture is lib/og/yearCard.ts. The numbers are the code itself: nothing is looked up. */
import { yearCardSvg } from '../../lib/og/yearCard'
import { decodeYear, encodeYear, isYearSize, yearName } from '../../lib/yearReport/model'
import { cardResponse, plainResponse } from '../og/draw'

export function yearCardResponse(p: { code: string; size: string }, url: URL): Promise<Response> | Response {
  const { size } = p
  const n = decodeYear(p.code)
  if (!n || !isYearSize(size)) return plainResponse(404, 'not found')
  const name = yearName(url.searchParams.get('n'))
  return cardResponse(['year', encodeYear(n), size, name ?? ''].join('|'), (measure) => yearCardSvg(n, name, size, measure))
}
