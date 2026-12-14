import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  clampIndex, flattenPoem, indexFromHash, indexFromKey, isReadHash, loadPositions, markWords, plainFa, readHash, savePosition, sceneOf, storyProgress, windowIndexes,
} from './shahnamehReader'
import type { StoryPoemText } from '../data/shahnameh/poems/types'

const poem = {
  slug: 't', fetchedAt: '', source: '', edition: '', poemCount: 2, coupletCount: 3,
  poems: [
    { ganjoorId: 10, title: 'بخش ۱ - آغاز', fullTitle: '', url: 'u1', apiUrl: '', fullUrl: '', coupletCount: 2, range: { from: 1, to: 2 }, couplets: [{ n: 1, a: 'الف', b: 'ب' }, { n: 2, a: 'ج', b: 'د' }] },
    { ganjoorId: 11, title: 'بخش ۲ - پایان', fullTitle: '', url: 'u2', apiUrl: '', fullUrl: '', coupletCount: 1, range: { from: 1, to: 1 }, couplets: [{ n: 1, a: 'ه', b: 'و' }] },
  ],
} as unknown as StoryPoemText

test('flattens scenes into one numbered list with notes attached', () => {
  const { bayts, scenes } = flattenPoem(poem, { slug: 't', status: 'complete', notes: { '10:2': { meaning: 'm' } } })
  assert.equal(bayts.length, 3)
  assert.deepEqual(scenes.map((s) => [s.title, s.start, s.count]), [['آغاز', 0, 2], ['پایان', 2, 1]])
  assert.equal(bayts[1].note?.meaning, 'm')
  assert.equal(bayts[2].anchor, 'v-11-1')
  assert.equal(sceneOf(scenes, 1)?.index, 0)
  assert.equal(sceneOf(scenes, 2)?.index, 1)
})

test('hashes find their bayt', () => {
  const { bayts } = flattenPoem(poem, { slug: 't', status: 'complete', notes: {} })
  assert.equal(indexFromHash('#read-11-1', bayts), 2)
  assert.equal(indexFromHash('#v-10-2', bayts), 1)
  assert.equal(indexFromHash('#read', bayts), 0)
  assert.equal(indexFromHash('#v-99-1', bayts), 0)
  assert.ok(isReadHash('#read') && isReadHash('#read-10-1') && !isReadHash('#readx'))
  assert.equal(readHash(bayts[2]), '#read-11-1')
  assert.equal(indexFromKey('10:2', bayts), 1)
  assert.equal(indexFromKey('x', bayts), -1)
})

test('window and clamp stay inside the story', () => {
  assert.deepEqual(windowIndexes(0, 10, 2), [0, 1, 2])
  assert.deepEqual(windowIndexes(5, 10, 2), [3, 4, 5, 6, 7])
  assert.deepEqual(windowIndexes(9, 10, 2), [7, 8, 9])
  assert.equal(clampIndex(-3, 5), 0)
  assert.equal(clampIndex(99, 5), 4)
  assert.equal(clampIndex(3, 0), 0)
  assert.equal(storyProgress(0, 4), 0.25)
  assert.equal(storyProgress(-1, 4), 0)
})

test('glossary words are found in a hemistich, ignoring marks and half-spaces', () => {
  assert.equal(plainFa('نِیا'), 'نیا')
  const p = markWords('به جای نیا تاج بر سر نهاد', ['نیا'])
  assert.deepEqual(p.map((x) => [x.text, x.word]), [['به جای ', undefined], ['نیا', 0], [' تاج بر سر نهاد', undefined]])
  assert.equal(markWords('سخن', ['هفت کشور']).length, 1)
  const q = markWords('که بر هفت کشور منم پادشا', ['هفت کشور', 'کشور'])
  assert.deepEqual(q.filter((x) => x.word !== undefined).map((x) => x.text), ['هفت کشور'])
  assert.equal(markWords('ab', []).length, 1)
  // whole text is always preserved
  assert.equal(markWords('که بر هفت کشور منم پادشا', ['هفت کشور', 'منم']).map((x) => x.text).join(''), 'که بر هفت کشور منم پادشا')
})

test('resume positions survive junk and blocked storage', () => {
  const data = new Map<string, string>()
  const s = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) }
  savePosition(s, 'zal', '10:5')
  savePosition(s, 'sohrab', '11:2')
  assert.deepEqual(loadPositions(s), { zal: '10:5', sohrab: '11:2' })
  data.set('iiraan.shahnameh.pos.v1', '{"a":"bad","b":"1:2"}')
  assert.deepEqual(loadPositions(s), { b: '1:2' })
  data.set('iiraan.shahnameh.pos.v1', '{{')
  assert.deepEqual(loadPositions(s), {})
  assert.deepEqual(loadPositions(null), {})
  savePosition(null, 'x', '1:1')
})
