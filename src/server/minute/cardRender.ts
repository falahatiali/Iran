/* A frame of a day's story, drawn on request (/card/minute/<MM-DD>/<frame>/<story|wide>). The drawing room is
 * server/og/draw.ts; the picture is lib/og/minuteCard.ts. Its id carries the year the leaf is read in, since the
 * «سال پیش» on it changes with the year. */
import { minuteFrameSvg } from '../../lib/og/minuteCard'
import { isMinuteSize } from '../../lib/minute/model'
import { cardResponse, plainResponse } from '../og/draw'
import { storyFor, storyYear } from './story'

export function minuteCardResponse(p: { key: string; frame: string; size: string }): Promise<Response> | Response {
  const { size } = p
  if (!isMinuteSize(size) || !/^\d{1,2}$/.test(p.frame)) return plainResponse(404, 'not found')
  const jy = storyYear()
  const story = storyFor(p.key, jy)
  const index = Number(p.frame)
  const frame = story?.frames[index]
  if (!story || !frame) return plainResponse(404, 'not found')
  return cardResponse(['minute', jy, story.key, index, size, frame.title ?? '', (frame.text ?? '').length, frame.items?.length ?? 0].join('|'), (measure) => minuteFrameSvg(story, frame, index, story.frames.length, size, measure))
}
