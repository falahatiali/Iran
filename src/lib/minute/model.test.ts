import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { Leaf } from '../today/types'
import { chunk, frameAt, FRAME_CHARS, MINUTE, MINUTE_KEY, minuteImagePath, minuteText, storyOf } from './model'

const leaf = (over: Partial<Leaf['lead']> = {}, also: Leaf['also'] = []): Leaf => ({
  key: '09-26', m: 9, d: 26, gregorian: '۱۷ دسامبر', total: 1 + also.length + 3, prev: '09-25', next: '09-27', also,
  lead: { id: 'site:x', kind: 'event', own: true, title: 'عنوان برگ', text: 'جملهٔ نخست. جملهٔ دوم؟ جملهٔ سوم!', date: '۲۶ آذر ۱۳۰۰', ago: 105, sourceCalendar: false, href: '/x', hrefLabel: 'داستان کامل', external: false, sources: [{ title: 'کتاب نخست', at: 'ص ۱۲' }, { title: 'کتاب دوم', url: 'https://example.org' }, { title: 'E. Yarshater, Encyclopaedia Iranica' }], ...over },
})

test('a text is cut only at sentence ends', () => {
  assert.deepEqual(chunk('یک. دو؟ سه!'), { parts: ['یک. دو؟ سه!'], cut: false })
  const long = Array.from({ length: 12 }, (_, i) => `این جملهٔ شمارهٔ ${i} است که کمی درازتر نوشته شده تا جا بگیرد.`).join(' ')
  const { parts, cut } = chunk(long)
  assert.equal(parts.length, 2)
  assert.equal(cut, true)
  for (const p of parts) { assert.ok(p.length <= FRAME_CHARS, String(p.length)); assert.ok(p.endsWith('.')) }
  // every part is the text's own, in order
  assert.ok(long.startsWith(parts.join(' ')))
  // one endless sentence is cut at a word, and says so
  const endless = chunk('واژه '.repeat(200).trim())
  assert.deepEqual([endless.parts.length, endless.cut, endless.parts[0].endsWith('…'), endless.parts[0].length <= FRAME_CHARS], [1, true, true, true])
  assert.deepEqual(chunk('  '), { parts: [], cut: false })
  assert.deepEqual(chunk('گفت: «تمام شد.» و رفت.').parts, ['گفت: «تمام شد.» و رفت.'])
})

test('the story of a leaf: its own words, layer by layer', () => {
  const s = storyOf(leaf({ lens: 'خوانش سایت از این رویداد.' }, [
    { id: 'wd:1', kind: 'birth', title: 'فلانی', year: '۱۳۱۰', href: '#', external: true },
    { id: 'wd:2', kind: 'event', title: 'رویدادی دیگر', year: '۱۲۸۵', href: '#', external: true },
  ]))
  assert.deepEqual(s.frames.map((f) => [f.kind, f.layer]), [['open', null], ['lead', 'evidence'], ['story', 'evidence'], ['lens', 'reading'], ['also', 'evidence'], ['sources', null], ['close', null]])
  assert.deepEqual([s.day, s.frames[0].title, s.frames[0].foot, s.leafPath], ['۲۶ آذر', '۲۶ آذر', 'برابر با ۱۷ دسامبر', '/today/09-26'])
  assert.deepEqual([s.frames[1].title, s.frames[1].kicker, s.frames[1].foot], ['عنوان برگ', 'رویداد · همین روز', '۱۰۵ سال پیش، ۲۶ آذر ۱۳۰۰'])
  assert.deepEqual([s.frames[2].text, s.frames[2].kicker, s.frames[2].foot], ['جملهٔ نخست. جملهٔ دوم؟ جملهٔ سوم!', 'چه شد؟', undefined])
  // the reading is its own frame and says what it is
  assert.deepEqual([s.frames[3].text, s.frames[3].kicker, s.frames[3].foot], ['خوانش سایت از این رویداد.', 'نگاه ما', 'این خوانش سایت است، نه گزارش رویداد.'])
  assert.deepEqual(s.frames[4].items, [{ main: 'زادروز فلانی', side: '۱۳۱۰' }, { main: 'رویدادی دیگر', side: '۱۲۸۵' }])
  assert.equal(s.frames[4].foot, 'و ۳ مورد دیگر در برگ امروز')
  assert.deepEqual(s.frames[5].items, [{ main: 'کتاب نخست', side: 'ص ۱۲' }, { main: 'کتاب دوم' }, { main: 'E. Yarshater, Encyclopaedia Iranica', latin: true }])
  assert.equal(minuteText(s), 'ایران در یک دقیقه، ۲۶ آذر: عنوان برگ')
})

test('a thin leaf is a short story; a full one never runs past a minute', () => {
  const thin = storyOf(leaf({ own: false, text: 'شاعر ایرانی', sources: [], kind: 'birth', title: 'زادروز فلانی', sourceCalendar: true, ago: 0, date: '17 December 1700' }))
  assert.deepEqual(thin.frames.map((f) => f.kind), ['open', 'lead', 'story', 'close'])
  assert.deepEqual([thin.frames[1].kicker, thin.frames[1].foot, thin.frames[2].kicker], ['زادروز · همین روز', '17 December 1700 (تقویم منبع)', 'در یک خط'])
  assert.deepEqual(storyOf(leaf({ text: undefined, sources: [] })).frames.map((f) => f.kind), ['open', 'lead', 'close'])

  const sentence = 'این جمله‌ای است که برای پر کردن قاب نوشته شده و هیچ معنای تاریخی ندارد و فقط دراز است.'
  const full = storyOf(leaf({ text: Array(10).fill(sentence).join(' '), lens: Array(6).fill(sentence).join(' ') }, Array.from({ length: 6 }, (_, i) => ({ id: `wd:${i}`, kind: 'death' as const, title: `کس ${i}`, year: '۱۳۰۰', href: '#', external: true }))))
  assert.deepEqual(full.frames.map((f) => f.kind), ['open', 'lead', 'story', 'story', 'lens', 'also', 'sources', 'close'])
  assert.ok(full.seconds <= MINUTE && full.seconds >= 45, String(full.seconds))
  assert.ok(full.frames.every((f) => f.seconds >= 3))
  assert.equal(full.frames[3].foot, 'ادامه در برگ امروز')
  assert.equal(full.frames[4].foot, 'ادامه در برگ امروز')
  assert.equal(full.frames[5].items?.length, 4)
})

test('where a moment falls, addresses', () => {
  const frames = [{ seconds: 4 }, { seconds: 6 }]
  assert.deepEqual(frameAt(frames, 0), { index: 0, part: 0, done: false })
  assert.deepEqual(frameAt(frames, 7000), { index: 1, part: 0.5, done: false })
  assert.deepEqual(frameAt(frames, 10_000), { index: 1, part: 1, done: true })
  assert.deepEqual(frameAt(frames, -5), { index: 0, part: 0, done: false })
  assert.deepEqual(['09-26', '12-30', '13-01', '00-10', '9-26', '09-32'].map((k) => MINUTE_KEY.test(k)), [true, true, false, false, false, false])
  assert.equal(minuteImagePath('09-26', 2, 'story', 1405), '/card/minute/09-26/2/story?v=1405')
})
