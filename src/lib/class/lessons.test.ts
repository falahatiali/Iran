import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dynasties } from '../../data/dynasties'
import { eraNames } from '../format'
import { capitalsOf, cleanLessonPicks, isTopic, LESSON_QUESTIONS, lessonQuestions, lessonScore, topicChoices, topicHref, topicTitle, type Topic } from './lessons'

const topics = topicChoices().flatMap((g) => g.topics.map((t) => t.topic))

test('topics: the mixed quiz and every dynasty with enough rulers, era by era', () => {
  assert.equal(topics[0], 'mix')
  assert.equal(topics.length, 1 + dynasties.filter((d) => d.rulers.length >= 3).length)
  assert.deepEqual(topicChoices().slice(1).map((g) => g.era), Object.values(eraNames))
  assert.ok(isTopic('dynasty:safavids') && isTopic('mix'))
  for (const bad of ['dynasty:atlantis', 'dynasty:', 'safavids', '', 5, null]) assert.equal(isTopic(bad), false, String(bad))
  assert.deepEqual([topicTitle('dynasty:safavids'), topicHref('dynasty:safavids'), topicHref('mix')], ['صفویان', '/dynasty/safavids', null])
})

test('every lesson has its questions, each with one right answer that the data backs', () => {
  for (const topic of topics) {
    for (const seed of [1, 77, 123456]) {
      const qs = lessonQuestions(topic, seed)
      assert.ok(qs.length >= (topic === 'mix' ? 10 : 6) && qs.length <= 10, `${topic} ${seed}: ${qs.length}`)
      assert.deepEqual(qs, lessonQuestions(topic, seed), 'the same for everyone')
      assert.equal(new Set(qs.map((q) => `${q.q}|${q.options.join('|')}`)).size, qs.length, `${topic}: a question twice`)
      for (const q of qs) {
        assert.ok(q.options.length >= 2 && q.options.length <= 4 && new Set(q.options).size === q.options.length, `${topic}: ${q.q}`)
        assert.ok(q.answer >= 0 && q.answer < q.options.length)
        assert.ok(q.fact.length > 5 && q.href.startsWith('/'))
      }
    }
  }
  assert.equal(lessonQuestions('dynasty:safavids', 5).length, LESSON_QUESTIONS)
  assert.notDeepEqual(lessonQuestions('dynasty:safavids', 5).map((q) => q.q + q.options), lessonQuestions('dynasty:safavids', 6).map((q) => q.q + q.options))
})

test('the answers are the data\'s own', () => {
  const safavids = dynasties.find((d) => d.slug === 'safavids')!
  const names = new Set(safavids.rulers.map((r) => r.name))
  for (let seed = 1; seed <= 40; seed++) {
    for (const q of lessonQuestions('dynasty:safavids', seed)) {
      const right = q.options[q.answer]
      if (q.q === 'کدام‌یک از فرمانروایان صفویان بود؟') { assert.ok(names.has(right)); assert.equal(q.options.filter((o) => names.has(o)).length, 1) }
      if (q.q === 'کدام‌یک از فرمانروایان صفویان نبود؟') { assert.ok(!names.has(right)); assert.equal(q.options.filter((o) => !names.has(o)).length, 1) }
      if (q.q.startsWith('کدام‌یک زودتر')) {
        const [a, b] = q.options.map((o) => safavids.rulers.find((r) => r.name === o)!)
        assert.ok((q.answer === 0 ? a.start < b.start : b.start < a.start))
      }
      if (q.q.includes('پایتخت')) { assert.ok(capitalsOf(safavids).includes(right)); assert.equal(q.options.filter((o) => capitalsOf(safavids).includes(o)).length, 1) }
      if (q.q.includes('کدام دوره')) assert.equal(right, eraNames[safavids.era])
      if (q.q.startsWith('کدام دودمان پیش از')) { assert.ok(dynasties.find((d) => d.name === right)!.start < safavids.start); assert.equal(q.options.filter((o) => dynasties.find((d) => d.name === o)!.start < safavids.start).length, 1) }
      if (q.q.startsWith('کدام دودمان پس از')) { assert.ok(dynasties.find((d) => d.name === right)!.start > safavids.start); assert.equal(q.options.filter((o) => dynasties.find((d) => d.name === o)!.start > safavids.start).length, 1) }
    }
  }
  // a capital line that is a description, not a list, is never asked about
  assert.deepEqual(capitalsOf({ capital: 'کوهستان خوزستان؛ گاهی شوش' } as never), [])
  assert.deepEqual(capitalsOf({ capital: 'شوش، انشان' } as never), ['شوش', 'انشان'])
})

test('picks and score', () => {
  const qs = lessonQuestions('dynasty:safavids' as Topic, 9)
  const right = qs.map((q) => q.answer)
  assert.equal(lessonScore(qs, right), qs.length)
  assert.equal(lessonScore(qs, right.map(() => -1)), 0)
  assert.deepEqual(cleanLessonPicks(3, [0, 9, 'x']), [0, -1, -1])
  assert.equal(cleanLessonPicks(3, [0, 1]), null)
  assert.equal(cleanLessonPicks(3, 'nope'), null)
})
