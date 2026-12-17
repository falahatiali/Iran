/* The card of a day of «کجای ایران؟», drawn on request (/card/where/<day>/<code|new>/<size>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/whereCard.ts. A day that has not come yet (in Tehran, with a day's grace
 * for clocks) has no card, so tomorrow's outline cannot be read from here. */
import { whereCardSvg } from '../../lib/og/whereCard'
import { isoDate, tehranToday, dayNumber } from '../../lib/daily/calendar'
import { codeTones, isWhereSize, whereDay } from '../../lib/where/model'
import { cardResponse, plainResponse } from '../og/draw'

export function whereCardResponse(p: { day: string; code: string; size: string }, now: Date = new Date()): Promise<Response> | Response {
  const { size } = p
  const day = whereDay(p.day)
  const tones = p.code === 'new' ? [] : codeTones(p.code)
  if (!day || !tones || !isWhereSize(size)) return plainResponse(404, 'not found')
  if (dayNumber(day.ymd) > dayNumber(tehranToday(now)) + 1) return plainResponse(404, 'not found')
  return cardResponse(['where', isoDate(day.ymd), p.code, size].join('|'), (measure) => whereCardSvg(day, tones, size, measure))
}
