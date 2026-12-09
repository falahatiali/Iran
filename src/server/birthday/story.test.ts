import assert from 'node:assert/strict'
import test from 'node:test'
import { fromKey } from '../../lib/birthday/date'
import { readAiConfig } from '../ai/config'
import { createAiGateway } from '../ai/gateway'
import type { AiClient } from '../ai/types'
import { memoryStorage } from '../comments/storage/memory'
import { birthdayDay } from './day'
import { birthdayStoryUseCase, checkStoryRefs, storyFacts } from './story'
import { birthdayStories } from './stories'

const today = { y: 1405, m: 9, d: 17 }

test('the facts given to the model are the sourced ones on the page, each with an id and a link', async () => {
  const day = await birthdayDay(fromKey('05-28', today)!, today)
  const facts = storyFacts(day)
  assert.ok(facts.some((f) => f.id === 'e1' && f.href.startsWith('/')))
  assert.ok(facts.some((f) => f.id === 'm'))
  // the day's notables are facts too, linking to their Persian Wikipedia article
  const notable = facts.filter((f) => /^w\d+$/.test(f.id))
  assert.ok(notable.length >= 1 && notable.length <= 8)
  assert.ok(notable.every((f) => f.href.startsWith('https://fa.wikipedia.org/wiki/')))
  assert.equal(birthdayStoryUseCase().version, 2)
  assert.equal(new Set(facts.map((f) => f.id)).size, facts.length)
  const msgs = birthdayStoryUseCase().messages({ day, facts })
  assert.match(msgs[0].content, /هیچ نام، تاریخ، عدد، رویداد/)
  for (const f of facts) assert.ok(msgs[1].content.includes(`${f.id}: `))
})

test('a story may cite only the ids it was given', () => {
  const ids = new Set(['e1', 'm'])
  const ok = { title: 't', narrative: 'n', narrativeRefs: ['e1'], connections: [{ text: 'c', refs: ['m'] }], funFacts: [] }
  assert.deepEqual(checkStoryRefs(ok, ids), [])
  assert.equal(checkStoryRefs({ ...ok, funFacts: [{ text: 'f', refs: ['e9'] }] }, ids).length, 1)
})

test('the birthday story end to end with a mocked provider; off when AI is off', async () => {
  const db = memoryStorage()
  const ctx = { db, rl: null as never, ipKey: (s: string) => `h:${s}`, now: () => Date.UTC(2026, 11, 7) }
  const off = birthdayStories(ctx, createAiGateway({ config: readAiConfig({}) }))
  assert.deepEqual(await off.birthdayStory({ birthday: { calendar: 'jalali', m: 5, d: 28 } }, { ip: '1.2.3.4' }), { ok: false, reason: 'disabled' })

  const client: AiClient = { provider: 'mock', complete: async () => ({ model: 'mock', text: JSON.stringify({ title: 'روز تو', narrative: 'روایت', narrativeRefs: ['e1'], connections: [], funFacts: [{ text: 'نکته', refs: ['m'] }] }) }) }
  const on = birthdayStories(ctx, createAiGateway({ config: readAiConfig({ AI_ENABLED: '1', AI_BASE_URL: 'http://x', AI_MODEL: 'mock' }), client, cache: db.aiCache, log: () => undefined }))
  const r = await on.birthdayStory({ birthday: { calendar: 'jalali', m: 5, d: 28 } }, { ip: '1.2.3.4' })
  assert.equal(r.ok, true)
  if (r.ok) {
    assert.equal(r.story.title, 'روز تو')
    assert.ok(r.facts.some((f) => f.id === 'e1'))
    assert.ok(!('text' in r.facts[0]), 'only id, label and link go to the page')
  }
  const failing: AiClient = { provider: 'mock', complete: async () => { throw new Error('boom') } }
  const down = birthdayStories(ctx, createAiGateway({ config: readAiConfig({ AI_ENABLED: '1', AI_BASE_URL: 'http://x', AI_MODEL: 'mock', AI_RETRIES: '0' }), client: failing, log: () => undefined }))
  assert.deepEqual(await down.birthdayStory({ birthday: { calendar: 'jalali', m: 5, d: 28 } }, { ip: '1.2.3.4' }), { ok: false, reason: 'unavailable' })
  assert.deepEqual(await on.birthdayStory({ birthday: { calendar: 'jalali', m: 7, d: 31 } }, { ip: '1.2.3.4' }), { ok: false, reason: 'unavailable' })
})
