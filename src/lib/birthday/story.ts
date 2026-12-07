/* «روایت هوش مصنوعی» of a birthday, as the page receives it: generated text grounded on the day's sourced facts, each
 * item pointing back at the facts it uses. Shared by the server (schema) and the client (rendering). */
import { z } from 'zod'

const text = (max: number) => z.string().trim().min(1).max(max)
const refs = z.array(z.string().max(40)).min(1).max(6)

export const birthdayStorySchema = z.object({
  title: text(90),
  /** the narrative of the day across the centuries */
  narrative: text(1400),
  /** what a day like this looked like back then, only from the supplied facts */
  scene: text(700).optional(),
  narrativeRefs: refs,
  connections: z.array(z.object({ text: text(400), refs })).max(4).default([]),
  funFacts: z.array(z.object({ text: text(280), refs })).max(5).default([]),
})
export type BirthdayStory = z.infer<typeof birthdayStorySchema>

/** one fact the model may use, with the link a reader can follow to its sourced page */
export interface StoryFact { id: string; label: string; href: string }

export type BirthdayStoryResult =
  | { ok: true; story: BirthdayStory; facts: StoryFact[]; cached: boolean }
  | { ok: false; reason: 'disabled' | 'unavailable' | 'busy' }
