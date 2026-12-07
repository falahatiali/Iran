/* «بیشتر از این روز»: more events of a birthday, written by the AI from its own knowledge and shown apart from the
 * site's sourced data, always labelled «تولید هوش مصنوعی — تأییدنشده». Shared by the server (which cleans and checks
 * the model's answer) and the page (which renders it). Never stored as site data, never in share cards or SEO. */
import { z } from 'zod'

export const AI_EVENT_CATEGORIES = ['iran', 'world', 'science', 'culture', 'birth', 'death'] as const
export type AiEventCategory = (typeof AI_EVENT_CATEGORIES)[number]
export const AI_EVENT_CONFIDENCE = ['high', 'medium'] as const
export type AiEventConfidence = (typeof AI_EVENT_CONFIDENCE)[number]

export const AI_EVENTS_MAX = 10
export const AI_EVENT_TITLE_MAX = 110
export const AI_EVENT_TEXT_MAX = 420

export interface AiEventYear {
  year: number
  /** the model's own «حدوداً» */
  circa: boolean
}

export interface AiDayEvent {
  title: string
  description: string
  category: AiEventCategory
  confidence: AiEventConfidence
  gregorian: AiEventYear | null
  jalali: AiEventYear | null
}

export const AI_EVENT_CATEGORY_FA: Record<AiEventCategory, string> = {
  iran: 'ایران',
  world: 'جهان',
  science: 'علم و فناوری',
  culture: 'فرهنگ و هنر',
  birth: 'زادروز',
  death: 'درگذشت',
}

const yearSchema = z.object({ year: z.number().int().min(-4000).max(2200).refine((y) => y !== 0), circa: z.boolean() })

export const aiDayEventSchema = z.object({
  title: z.string().min(3).max(AI_EVENT_TITLE_MAX),
  description: z.string().min(10).max(AI_EVENT_TEXT_MAX),
  category: z.enum(AI_EVENT_CATEGORIES),
  confidence: z.enum(AI_EVENT_CONFIDENCE),
  gregorian: yearSchema.nullable(),
  jalali: yearSchema.nullable(),
})

export type BirthdayAiEventsResult =
  | { ok: true; events: AiDayEvent[]; cached: boolean }
  | { ok: false; reason: 'disabled' | 'unavailable' | 'busy' }

/** What the page shows of an answer: the events when the AI returned some valid ones, otherwise null (show nothing:
 * AI off, error, timeout, garbage, nothing valid, rate limited, or a network failure on the way). */
export function aiEventsToShow(r: unknown): AiDayEvent[] | null {
  if (!r || typeof r !== 'object') return null
  const o = r as { ok?: unknown; events?: unknown }
  return o.ok === true && Array.isArray(o.events) && o.events.length > 0 ? (o.events as AiDayEvent[]) : null
}
