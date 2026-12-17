/* The greeting cards, drawn on request (/card/greeting/<occasion>/<verse>/<design>/<size>?…): with names on them
 * they cannot be drawn ahead of time. The drawing room (two at a time, a short line, the cards just drawn kept) is
 * server/og/draw.ts; the picture is lib/og/greetingCard.ts. */
import { greetingCardSvg } from '../../lib/og/greetingCard'
import { cardYear, greetingFrom, isGreetingSize, isOccasion, parseSearch } from '../../lib/greeting/model'
import { tehranToday } from '../../data/festivals/upcoming'
import { cardResponse, plainResponse } from '../og/draw'

/** The route's answer: the image, a 404 for a card that cannot exist, or «busy» with a time to try again. */
export async function greetingCardResponse(p: { occasion: string; verse: string; design: string; size: string }, url: URL): Promise<Response> {
  const { size } = p
  if (!isGreetingSize(size) || !isOccasion(p.occasion)) return plainResponse(404, 'not found')
  const g = greetingFrom(p.occasion, p.verse, p.design, parseSearch(Object.fromEntries(url.searchParams)), cardYear(p.occasion, tehranToday(new Date())))
  if (!g) return plainResponse(404, 'not found')
  const id = ['greeting', g.occasion, g.verse.id, g.design, size, g.line, g.year, g.to ?? '', g.from ?? ''].join('|')
  return cardResponse(id, (measure) => greetingCardSvg(g, size, measure))
}
