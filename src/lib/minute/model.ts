/* «ایران در یک دقیقه»: the leaf of a day (lib/today) told as a vertical story of a few frames that lasts a minute.
 * Every word on a frame is the leaf's own: its title, its account cut at sentence ends, the site's reading when the
 * leaf has one (labelled as a reading, never mixed with the account), the rest of the day, and the sources. Nothing
 * is written here. Pure. */
import { JALALI_MONTHS } from '../daily/calendar'
import type { Leaf } from '../today/types'

const fa = (n: number) => n.toLocaleString('fa-IR', { useGrouping: false })

export type FrameKind = 'open' | 'lead' | 'story' | 'lens' | 'also' | 'sources' | 'close'
/** which of the site's three layers a frame belongs to (docs/FOUNDATIONAL_PHILOSOPHY.md); null for the frames around */
export type FrameLayer = 'evidence' | 'reading' | null
export interface Frame {
  kind: FrameKind
  layer: FrameLayer
  /** the small line over the frame */
  kicker: string
  title?: string
  /** a paragraph */
  text?: string
  /** short lines: the rest of the day, or the sources */
  /** `latin`: the line has Latin letters (a source in another script); an image may not be able to draw every one of them */
  items?: { main: string; side?: string; latin?: true }[]
  /** the small line under it */
  foot?: string
  /** how long it stays */
  seconds: number
}
export interface Story { key: string; day: string; gregorian: string; frames: Frame[]; seconds: number; leafPath: string }

export const MINUTE = 60
export const LAYER_LABEL = { evidence: 'شواهد تاریخی', reading: 'نگاه ما (تفسیر)' } as const
/** letters a text frame holds */
export const FRAME_CHARS = 250
export const STORY_FRAMES = 2

/** A text as frames of whole sentences. A sentence longer than a frame is cut at a word, with an ellipsis. */
export function chunk(text: string, max = FRAME_CHARS, frames = STORY_FRAMES): { parts: string[]; cut: boolean } {
  const sentences = text.replace(/\s+/g, ' ').trim().match(/[^.!؟?]+[.!؟?]+[»"”)]*|[^.!؟?]+$/g)?.map((s) => s.trim()).filter(Boolean) ?? []
  const parts: string[] = []
  let cur = ''
  let cut = false
  for (const s of sentences) {
    if (cur && (cur.length + 1 + s.length) > max) { parts.push(cur); cur = '' }
    if (parts.length >= frames) { cut = true; break }
    if (s.length > max) {
      const words = s.slice(0, max - 1).split(' ')
      if (words.length > 1) words.pop()
      cur = (cur ? cur + ' ' : '') + words.join(' ') + '…'
      parts.push(cur); cur = ''
      cut = true
      if (parts.length >= frames) break
      continue
    }
    cur = cur ? `${cur} ${s}` : s
  }
  if (cur && parts.length < frames) parts.push(cur)
  else if (cur) cut = true
  return { parts, cut }
}

const KIND_WORD = { birth: 'زادروز', death: 'درگذشت', event: 'رویداد' } as const
const readSeconds = (chars: number) => Math.max(5, Math.min(13, Math.round(chars / 21)))

/** The story of a leaf. The frames' seconds add up to a minute at most. */
export function storyOf(leaf: Leaf): Story {
  const day = `${fa(leaf.d)} ${JALALI_MONTHS[leaf.m - 1]}`
  const lead = leaf.lead
  const frames: Frame[] = []
  frames.push({ kind: 'open', layer: null, kicker: 'ایران در یک دقیقه', title: day, foot: `برابر با ${leaf.gregorian}`, seconds: 4 })
  frames.push({
    kind: 'lead', layer: 'evidence', kicker: `${KIND_WORD[lead.kind]} · همین روز`, title: lead.title,
    // the years come first and words stand between the two numbers, so no bidi run can swap them
    foot: `${lead.ago > 0 ? `${fa(lead.ago)} سال پیش، ` : ''}${lead.date}${lead.sourceCalendar ? ' (تقویم منبع)' : ''}`, seconds: 7,
  })
  // the account: the site's own lines, or a Wikidata description (a short line about who or what)
  const account = lead.text?.trim()
  if (account) {
    const { parts, cut } = chunk(account)
    parts.forEach((p, i) => frames.push({
      kind: 'story', layer: 'evidence', kicker: lead.own ? 'چه شد؟' : 'در یک خط', text: p,
      ...(cut && i === parts.length - 1 ? { foot: 'ادامه در برگ امروز' } : {}), seconds: readSeconds(p.length),
    }))
  }
  if (lead.lens) {
    const { parts, cut } = chunk(lead.lens, FRAME_CHARS, 1)
    if (parts[0]) frames.push({ kind: 'lens', layer: 'reading', kicker: 'نگاه ما', text: parts[0], foot: cut ? 'ادامه در برگ امروز' : 'این خوانش سایت است، نه گزارش رویداد.', seconds: readSeconds(parts[0].length) })
  }
  if (leaf.also.length) {
    const items = leaf.also.slice(0, 4).map((it) => ({ main: `${it.kind === 'event' ? '' : `${KIND_WORD[it.kind]} `}${it.title}`, side: it.year }))
    const more = leaf.total - 1 - items.length
    frames.push({ kind: 'also', layer: 'evidence', kicker: 'همین روز، در سال‌های دیگر', items, ...(more > 0 ? { foot: `و ${fa(more)} مورد دیگر در برگ امروز` } : {}), seconds: 4 + items.length * 2 })
  }
  if (lead.sources.length) {
    frames.push({ kind: 'sources', layer: null, kicker: 'از کجا می‌دانیم؟', items: lead.sources.slice(0, 3).map((s) => ({ main: s.title, ...(s.at ? { side: s.at } : {}), ...(/[A-Za-z]/.test(`${s.title}${s.at ?? ''}`) ? { latin: true as const } : {}) })), foot: 'پیوند منبع‌ها در برگ امروز است.', seconds: 6 })
  }
  frames.push({ kind: 'close', layer: null, kicker: 'ایران در یک دقیقه', title: 'فردا، برگی دیگر', foot: 'هر روز یک برگ از تاریخ ایران', seconds: 4 })

  // a minute at most: when the frames ask for more, each gives up its share (never under three seconds)
  const asked = frames.reduce((n, f) => n + f.seconds, 0)
  if (asked > MINUTE) for (const f of frames) f.seconds = Math.max(3, Math.floor((f.seconds * MINUTE) / asked))
  return { key: leaf.key, day, gregorian: leaf.gregorian, frames, seconds: frames.reduce((n, f) => n + f.seconds, 0), leafPath: `/today/${leaf.key}` }
}

export const MINUTE_KEY = /^(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/
export const MINUTE_PATH = '/minute'
export const minutePath = (key: string) => `/minute/${key}`
export const MINUTE_SIZES = { story: { w: 1080, h: 1920 }, wide: { w: 1200, h: 630 } } as const
export type MinuteSize = keyof typeof MINUTE_SIZES
export const isMinuteSize = (s: unknown): s is MinuteSize => s === 'story' || s === 'wide'
/** `v` is the Solar Hijri year the leaf is read in: the «سال پیش» changes with it */
export const minuteImagePath = (key: string, frame: number, size: MinuteSize, v: number) => `/card/minute/${key}/${frame}/${size}?v=${v}`
export const minuteFileName = (key: string, frame: number) => `iiraan-minute-${key}-${frame + 1}.png`
export const minuteVideoName = (key: string, ext: string) => `iiraan-minute-${key}.${ext}`
export const minuteText = (s: Story) => `ایران در یک دقیقه، ${s.day}: ${s.frames.find((f) => f.kind === 'lead')?.title ?? ''}`

/** Where the story stands at a moment (ms from its start): the frame, and how far into it (0 to 1). */
export function frameAt(frames: readonly Pick<Frame, 'seconds'>[], ms: number): { index: number; part: number; done: boolean } {
  let t = Math.max(0, ms)
  for (let i = 0; i < frames.length; i++) {
    const len = frames[i].seconds * 1000
    if (t < len) return { index: i, part: t / len, done: false }
    t -= len
  }
  return { index: Math.max(0, frames.length - 1), part: 1, done: true }
}
