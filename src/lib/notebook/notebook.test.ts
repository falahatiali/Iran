import assert from 'node:assert/strict'
import { test } from 'node:test'
import { INTERVALS, addNote, cloze, isDue, noteId, parseNotebook, removeNote, review } from './notebook'

const T = 'کوروش بزرگ بابل را بی‌نبرد گرفت و مردم را به خانه‌هایشان بازگرداند.'
const empty = parseNotebook(null)

test('addNote keeps one note per sentence and refuses too short, too long or foreign paths', () => {
  const a = addNote(empty, '/king/cyrus-ii', 'کوروش', `  ${T}  `, 1000)
  assert.equal(a.notes.length, 1)
  assert.equal(a.notes[0].text, T)
  assert.equal(addNote(a, '/king/cyrus-ii', 'کوروش', T, 2000).notes.length, 1)
  assert.equal(addNote(a, '/king/cyrus-ii', 'کوروش', 'کوتاه', 2000).notes.length, 1)
  assert.equal(addNote(a, '/king/cyrus-ii', 'کوروش', 'ا '.repeat(200), 2000).notes.length, 1)
  assert.equal(addNote(a, 'https://evil.example/', 'x', T, 2000).notes.length, 1)
  assert.equal(removeNote(a, noteId('/king/cyrus-ii', T)).notes.length, 0)
})

test('parseNotebook drops broken records', () => {
  assert.deepEqual(parseNotebook('{oops'), empty)
  const bad = JSON.stringify({ v: 1, notes: [{ id: 'a', path: 'http://x', title: 't', text: T, at: 1 }, { id: 'b', path: '/x', title: 't', text: 'کوتاه', at: 1 }] })
  assert.equal(parseNotebook(bad).notes.length, 0)
})

test('review schedule: due after a day, then a week, then a month; a miss starts over', () => {
  const DAY = 86_400_000
  let s = addNote(empty, '/king/cyrus-ii', 'کوروش', T, 0)
  const n = () => s.notes[0]
  assert.equal(isDue(n(), DAY - 1), false)
  assert.equal(isDue(n(), DAY), true)
  s = review(s, n().id, true, DAY)
  assert.equal(isDue(n(), DAY + 6 * DAY), false)
  assert.equal(isDue(n(), DAY + INTERVALS[1] * DAY), true)
  s = review(s, n().id, false, 10 * DAY)
  assert.equal(n().step, 0)
})

test('cloze hides the longest word and says which', () => {
  const c = cloze(T)!
  assert.ok(c.shown.includes('_____'))
  assert.ok(!c.shown.includes(c.answer))
  assert.equal(c.shown.replace('_____', c.answer), T)
  assert.equal(cloze('او را'), null)
})
