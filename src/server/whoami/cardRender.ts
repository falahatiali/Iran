/* The result card of «تو کدام چهرهٔ تاریخی؟», drawn on request (/card/whoami/<code>/<size>?n=…). The drawing room
 * is server/og/draw.ts; the picture is lib/og/whoamiCard.ts. */
import { whoamiCardSvg } from '../../lib/og/whoamiCard'
import { decodeAnswers, isWhoSize, parseName, resultOf } from '../../lib/whoami/model'
import { cardResponse, plainResponse } from '../og/draw'

export async function whoamiCardResponse(p: { code: string; size: string }, url: URL): Promise<Response> {
  const { size } = p
  const answers = decodeAnswers(p.code)
  if (!answers || !isWhoSize(size)) return plainResponse(404, 'not found')
  const name = parseName(Object.fromEntries(url.searchParams)).n ?? null
  const result = resultOf(answers)
  return cardResponse(['whoami', p.code, size, name ?? ''].join('|'), (measure) => whoamiCardSvg(result, name, size, measure))
}
