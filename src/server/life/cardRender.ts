/* The card of a life line, drawn on request (/card/life/<year>/<size>). The drawing room is server/og/draw.ts; the
 * picture is lib/og/lifeCard.ts. The card of a birth year changes as the site gains entries, so its id carries
 * what it shows. */
import { tehranToday } from '../../data/festivals/upcoming'
import { lifeCardSvg } from '../../lib/og/lifeCard'
import { isLifeSize, lifeParam, parseLifeParam } from '../../lib/life/model'
import { cardResponse, plainResponse } from '../og/draw'
import { lifeLine } from './line'

export function lifeCardResponse(p: { year: string; size: string }): Promise<Response> | Response {
  const { size } = p
  const now = tehranToday(new Date()).y
  const q = parseLifeParam(p.year, now)
  if (!q || !isLifeSize(size)) return plainResponse(404, 'not found')
  const line = lifeLine(q, now)
  return cardResponse(['life', lifeParam(q), size, now, line.total, ...line.highlights.map((h) => h.id)].join('|'), (measure) => lifeCardSvg(line, size, measure))
}
