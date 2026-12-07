/* The AI sections of a birthday, behind the one AI gateway (so they share its circuit breaker): «روایت هوش مصنوعی»,
 * grounded on the day's sourced facts, and «بیشتر از این روز», more events the model writes from its own knowledge and
 * the page labels unverified. The page never waits for them: the sourced content is already on screen; they answer
 * later, or say calmly that they cannot. */
import type { AccountContext } from '../accounts/context'
import { readAiConfig } from '../ai/config'
import { createAiGateway, type AiGateway } from '../ai/gateway'
import { resolveBirthday } from '../../lib/birthday/date'
import type { BirthdayStoryResult } from '../../lib/birthday/story'
import { tehranToday } from '../../data/festivals/upcoming'
import { birthdayDay } from './day'
import { birthdayStoryUseCase, storyFacts } from './story'
import { birthdayDayEventsUseCase } from './aiEvents'
import type { BirthdayAiEventsResult } from '../../lib/birthday/aiEvents'

export function birthdayStories(ctx: Pick<AccountContext, 'db' | 'rl' | 'ipKey' | 'now'>, gateway?: AiGateway) {
  const ai = gateway ?? createAiGateway({ config: readAiConfig(process.env), cache: ctx.db.aiCache, rl: ctx.rl, now: ctx.now })
  const useCase = birthdayStoryUseCase()
  const dayEvents = birthdayDayEventsUseCase()
  return {
    get birthdayStoryEnabled() { return ai.enabled },
    async birthdayStory(raw: { birthday?: unknown }, req: { ip: string }): Promise<BirthdayStoryResult> {
      if (!ai.enabled) return { ok: false, reason: 'disabled' }
      const today = tehranToday(new Date(ctx.now()))
      const b = resolveBirthday(raw?.birthday, today)
      if (!b) return { ok: false, reason: 'unavailable' }
      const day = await birthdayDay(b, today)
      const facts = storyFacts(day)
      if (!facts.length) return { ok: false, reason: 'unavailable' }
      const r = await ai.run(useCase, { day, facts }, { ipHash: ctx.ipKey(req.ip) })
      if (!r.ok) return { ok: false, reason: r.reason === 'rate_limited' ? 'busy' : r.reason === 'disabled' ? 'disabled' : 'unavailable' }
      return { ok: true, story: r.value, facts: facts.map(({ id, label, href }) => ({ id, label, href })), cached: r.cached }
    },
    async birthdayAiEvents(raw: { birthday?: unknown }, req: { ip: string }): Promise<BirthdayAiEventsResult> {
      if (!ai.enabled) return { ok: false, reason: 'disabled' }
      const today = tehranToday(new Date(ctx.now()))
      const b = resolveBirthday(raw?.birthday, today)
      if (!b) return { ok: false, reason: 'unavailable' }
      const day = await birthdayDay(b, today)
      const r = await ai.run(dayEvents, { day }, { ipHash: ctx.ipKey(req.ip) })
      if (!r.ok) return { ok: false, reason: r.reason === 'rate_limited' ? 'busy' : r.reason === 'disabled' ? 'disabled' : 'unavailable' }
      return { ok: true, events: r.value.events, cached: r.cached }
    },
  }
}
