/* The invitation card of a class, drawn on request (/card/class/<code>/<size>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/classCard.ts. Its id carries what it shows, so a renamed class or a new
 * lesson is a new picture. */
import { classCardSvg } from '../../lib/og/classCard'
import { isClassSize } from '../../lib/class/model'
import { classes } from '../classApi'
import { cardResponse, plainResponse } from '../og/draw'

export async function classCardResponse(p: { code: string; size: string }): Promise<Response> {
  const { size } = p
  if (!isClassSize(size)) return plainResponse(404, 'not found')
  const card = await (await classes()).card(p.code)
  if (!card) return plainResponse(404, 'not found')
  return cardResponse(['class', p.code, size, card.title, card.teacher ?? '', card.lessons].join('|'), (measure) => classCardSvg({ code: p.code, ...card }, size, measure))
}
