/* «روایت هوش مصنوعی» for a birthday, behind the AI gateway. The page never waits for it: the sourced content is
 * already on screen; this answers later, or says calmly that it cannot. */
import type { AccountContext } from '../accounts/context'
import { readAiConfig } from '../ai/config'
import { createAiGateway, type AiGateway } from '../ai/gateway'
import { resolveBirthday } from '../../lib/birthday/date'
import type { BirthdayStoryResult } from '../../lib/birthday/story'
import { tehranToday } from '../../data/festivals/upcoming'
import { birthdayDay } from './day'
import { birthdayStoryUseCase, storyFacts } from './story'

export function birthdayStories(ctx: Pick<AccountContext, 'db' | 'rl' | 'ipKey' | 'now'>, gateway?: AiGateway) {
  const ai = gateway ?? createAiGateway({ config: readAiConfig(process.env), cache: ctx.db.aiCache, rl: ctx.rl, now: ctx.now })
  const useCase = birthdayStoryUseCase()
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
  }
}
