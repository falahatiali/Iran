/* A reader's map of Iran as an image, drawn on request (/card/seen/<code>/<size>?n=…). The drawing room is
 * server/og/draw.ts; the picture is lib/og/seenCard.ts. */
import { seenCardSvg } from '../../lib/og/seenCard'
import { decodeSeen, isSeenSize, parseName } from '../../lib/seen/model'
import { cardResponse, plainResponse } from '../og/draw'

export async function seenCardResponse(p: { code: string; size: string }, url: URL): Promise<Response> {
  const { size } = p
  const seen = decodeSeen(p.code)
  if (!seen || !isSeenSize(size)) return plainResponse(404, 'not found')
  const name = parseName(Object.fromEntries(url.searchParams)).n ?? null
  return cardResponse(['seen', p.code, size, name ?? ''].join('|'), (measure) => seenCardSvg(seen, name, size, measure))
}
