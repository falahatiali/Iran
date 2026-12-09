import assert from 'node:assert/strict'
import test from 'node:test'
import { fromKey } from '../../lib/birthday/date'
import { readAiConfig } from '../ai/config'
import { createAiGateway } from '../ai/gateway'
import { extractJson } from '../ai/structured'
import type { AiClient, AiRequest } from '../ai/types'
import { memoryStorage } from '../comments/storage/memory'
import { birthdayDay } from './day'
import { birthdayDayEventsUseCase, dayEventsCacheKey } from './aiEvents'
import { cleanAiEvents, parseYear, plainText } from './aiEventsParse'
import { AI_EVENTS_MAX, aiEventsToShow } from '../../lib/birthday/aiEvents'
import { AiError } from '../ai/types'
import { birthdayStories } from './stories'

const today = { y: 1405, m: 9, d: 17 }

const item = (o: Record<string, unknown>) => ({ title: 'یک رویداد تاریخی', description: 'توضیحی کوتاه دربارهٔ این رویداد تاریخی.', yearGregorian: 1500, ...o })

test('plainText: tags, scripts, links, markdown and odd spaces go; the words stay', () => {
  assert.equal(plainText('<b>سلام</b> <a href="https://x.example/a">دنیا</a>'), 'سلام دنیا')
  assert.equal(plainText('<script>alert(1)</script>متن'), 'متن')
  assert.equal(plainText('ببین [منبع](https://a.example) و www.b.example/x و c.org'), 'ببین منبع و و')
  assert.equal(plainText('**پررنگ**   متن'), 'پررنگ متن')
  assert.equal(plainText(42), '42')
  assert.equal(plainText(null), '')
})

test('parseYear: numbers, Persian digits, BCE words, «حدود»', () => {
  assert.deepEqual(parseYear(1979), { year: 1979, circa: false })
  assert.deepEqual(parseYear('۱۳۵۷'), { year: 1357, circa: false })
  assert.deepEqual(parseYear('۵۵۰ پیش از میلاد'), { year: -550, circa: false })
  assert.deepEqual(parseYear('331 BC'), { year: -331, circa: false })
  assert.deepEqual(parseYear('حدود ۱۶۴۳'), { year: 1643, circa: true })
  assert.deepEqual(parseYear({ year: 1200, circa: true }), { year: 1200, circa: true })
  assert.equal(parseYear('نامعلوم'), null)
  assert.equal(parseYear(0), null)
  assert.equal(parseYear(99999), null)
})

test('cleanAiEvents: tolerant of shape and keys, strict on content', () => {
  const raw = {
    result: {
      items: [
        item({ title: 'رویداد جهانی', category: 'world' }),
        { 'عنوان': '<i>رویداد ایرانی</i>', 'توضیح': 'شرح فارسی این رویداد با [پیوند](https://x.example).', 'سال میلادی': '۱۲۵۰', 'سال خورشیدی': 629, category: 'تاریخ ایران' },
        item({ title: 'رویداد ایرانی', description: 'تکراری است و باید حذف شود.' }),
        item({ title: 'کم‌اطمینان', confidence: 'low' }),
        item({ title: 'بی‌سال', yearGregorian: null }),
        'not an object',
        { title: 'ab', description: 'کوتاه', yearGregorian: 1 },
        item({ title: 'زادروز دانشمند', category: 'birth of a person', confidence: 0.6, yearGregorian: 'حدود ۱۶۴۳' }),
      ],
    },
  }
  const { events } = cleanAiEvents(raw)
  assert.deepEqual(events.map((e) => e.title), ['رویداد ایرانی', 'رویداد جهانی', 'زادروز دانشمند'])
  assert.equal(events[0].description, 'شرح فارسی این رویداد با پیوند.')
  assert.deepEqual(events[0].gregorian, { year: 1250, circa: false })
  assert.deepEqual(events[0].jalali, { year: 629, circa: false })
  assert.equal(events[0].category, 'iran')
  assert.equal(events[2].category, 'birth')
  assert.equal(events[2].confidence, 'medium')
  assert.deepEqual(events[2].gregorian, { year: 1643, circa: true })
  // a bare list works too
  assert.equal(cleanAiEvents([item({})]).events.length, 1)
  // iran: false is respected even if the category says Iran
  const no = cleanAiEvents([item({ title: 'جهانی ولی دسته ایران', iran: false, category: 'iran' }), item({ title: 'ایرانی', iran: true })]).events
  assert.deepEqual(no.map((e) => e.title), ['ایرانی', 'جهانی ولی دسته ایران'])
})

test('cleanAiEvents: caps lengths and count, drops the name the site never mentions', () => {
  const many = Array.from({ length: 20 }, (_, i) => item({ title: `رویداد شمارهٔ ${i} از فهرست`, yearGregorian: 1000 + i }))
  assert.equal(cleanAiEvents(many).events.length, 15)
  const long = cleanAiEvents([item({ title: 'ع '.repeat(200), description: 'توضیح '.repeat(200) })]).events[0]
  assert.ok(long.title.length <= 110 && long.title.endsWith('…'))
  assert.ok(long.description.length <= 420)
  const banned = ['\u062c', '\u0646', '\u062a', '\u200c', '\u062e', '\u0648', '\u0627', '\u0647'].join('')
  assert.equal(cleanAiEvents([item({ description: `دربارهٔ ${banned} نوشته شده است.` })]).events.length, 0)
})

test('extractJson reads a bare JSON list', () => {
  assert.deepEqual(extractJson('sure: [{"a":1}] done'), [{ a: 1 }])
})

test('the prompt asks for care: only confident items, no political attacks, respect for the Pahlavis', async () => {
  const day = await birthdayDay(fromKey('05-28', today)!, today)
  const [system, user] = birthdayDayEventsUseCase().messages({ day })
  assert.match(system.content, /مطمئن نیستی، آن را نیاور/)
  assert.match(system.content, /حمله یا داوری سیاسی/)
  assert.match(system.content, /شاهزاده رضا پهلوی/)
  assert.match(system.content, /پهلوی با احترام/)
  assert.match(user.content, /۲۸ امرداد/)
  assert.equal(dayEventsCacheKey({ day }), 'j05-28:g08-19')
})

function scripted(answers: (string | Error)[]) {
  const calls: AiRequest[] = []
  const client: AiClient = {
    provider: 'mock',
    complete: async (req) => {
      calls.push(req)
      const a = answers.shift() ?? '{}'
      if (a instanceof Error) throw a
      return { model: 'mock', text: a }
    },
  }
  return { client, calls }
}

test('«بیشتر از این روز» end to end: cleaned, cached per day, off when AI is off, calm when the answer is garbage', async () => {
  const db = memoryStorage()
  const ctx = { db, rl: null as never, ipKey: (s: string) => `h:${s}`, now: () => Date.UTC(2026, 11, 7) }
  const cfg = (extra: Record<string, string> = {}) => readAiConfig({ AI_ENABLED: '1', AI_BASE_URL: 'http://x', AI_MODEL: 'mock', AI_RETRIES: '0', ...extra })

  const off = birthdayStories(ctx, createAiGateway({ config: readAiConfig({}) }))
  assert.deepEqual(await off.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 5, d: 28 } }, { ip: '1.1.1.1' }), { ok: false, reason: 'disabled' })

  const good = JSON.stringify({ events: [item({ title: 'رویداد جهانی' }), item({ title: 'رویداد ایرانی', iran: true })] })
  const s = scripted([good])
  const on = birthdayStories(ctx, createAiGateway({ config: cfg(), client: s.client, cache: db.aiCache, log: () => undefined }))
  const r = await on.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 5, d: 28 } }, { ip: '1.1.1.1' })
  assert.equal(r.ok, true)
  if (r.ok) {
    assert.deepEqual(r.events.map((e) => e.title), ['رویداد ایرانی', 'رویداد جهانی'])
    assert.equal(r.cached, false)
  }
  // same day, also with a year or from the Gregorian calendar's same day: served from the cache, no new call
  const again = await on.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 5, d: 28, y: 1360 } }, { ip: '2.2.2.2' })
  assert.ok(again.ok && again.cached)
  assert.equal(s.calls.length, 1)

  // garbage twice (the answer and the repair) → unavailable, nothing cached
  const g = scripted(['no json here', 'still nothing'])
  const bad = birthdayStories(ctx, createAiGateway({ config: cfg(), client: g.client, log: () => undefined }))
  assert.deepEqual(await bad.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 6, d: 1 } }, { ip: '1.1.1.1' }), { ok: false, reason: 'unavailable' })
  assert.equal(g.calls.length, 2)

  // a list of only bad items is garbage too
  const empty = scripted([JSON.stringify({ events: [{ title: 'x' }] }), JSON.stringify([])])
  const bad2 = birthdayStories(ctx, createAiGateway({ config: cfg(), client: empty.client, log: () => undefined }))
  assert.deepEqual(await bad2.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 6, d: 2 } }, { ip: '1.1.1.1' }), { ok: false, reason: 'unavailable' })

  // the provider is down
  const down = scripted([new Error('boom')])
  const d = birthdayStories(ctx, createAiGateway({ config: cfg(), client: down.client, log: () => undefined }))
  assert.deepEqual(await d.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 6, d: 3 } }, { ip: '1.1.1.1' }), { ok: false, reason: 'unavailable' })

  // a day that does not exist
  assert.deepEqual(await on.birthdayAiEvents({ birthday: { calendar: 'jalali', m: 7, d: 31 } }, { ip: '1.1.1.1' }), { ok: false, reason: 'unavailable' })
})

test('the page shows «بیشتر از این روز» only for an answer with valid events; every failure shows nothing', async () => {
  const db = memoryStorage()
  const ctx = { db, rl: null as never, ipKey: (x: string) => `h:${x}`, now: () => Date.UTC(2026, 11, 7) }
  const cfg = readAiConfig({ AI_ENABLED: '1', AI_BASE_URL: 'http://x', AI_MODEL: 'mock', AI_RETRIES: '0' })
  const b = { birthday: { calendar: 'jalali', m: 5, d: 28 } }

  const off = birthdayStories(ctx, createAiGateway({ config: readAiConfig({}) }))
  assert.equal(aiEventsToShow(await off.birthdayAiEvents(b, { ip: '1.1.1.1' })), null)

  const good = scripted([JSON.stringify({ events: [item({})] })])
  const on = birthdayStories(ctx, createAiGateway({ config: cfg, client: good.client, log: () => undefined }))
  assert.equal(aiEventsToShow(await on.birthdayAiEvents(b, { ip: '1.1.1.1' }))?.length, 1)

  const failures: (string | Error)[][] = [
    [new AiError('http', 'provider answered 503', 503)],
    [new AiError('timeout', 'late')],
    ['garbage', 'still garbage'],
    [JSON.stringify({ events: [item({ confidence: 'low' })] }), JSON.stringify({ events: [] })],
  ]
  for (const answers of failures) {
    const f = scripted(answers)
    const svc = birthdayStories(ctx, createAiGateway({ config: cfg, client: f.client, log: () => undefined }))
    assert.equal(aiEventsToShow(await svc.birthdayAiEvents(b, { ip: '1.1.1.1' })), null)
  }
  // rate limited
  const rl = { exceeded: async () => true, hit: async () => undefined } as never
  const limited = birthdayStories({ ...ctx, rl }, createAiGateway({ config: cfg, client: scripted(['{}']).client, rl, log: () => undefined }))
  const lr = await limited.birthdayAiEvents(b, { ip: '1.1.1.1' })
  assert.deepEqual(lr, { ok: false, reason: 'busy' })
  assert.equal(aiEventsToShow(lr), null)
  // the network failed on the way to the page
  assert.equal(aiEventsToShow({ ok: false, error: 'network' }), null)
  assert.equal(aiEventsToShow({ ok: true, events: [] }), null)
  assert.equal(aiEventsToShow(undefined), null)
})

test('the use case asks for 10–15 events with room for them, under a fresh cache version', () => {
  const uc = birthdayDayEventsUseCase()
  assert.equal(uc.version, 2)
  assert.ok((uc.maxTokens ?? 0) >= 4000)
  assert.equal(AI_EVENTS_MAX, 15)
})
