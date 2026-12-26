import { test } from 'node:test'
import assert from 'node:assert/strict'
import { noteId, type Note } from './notebook'
import { cleanGone, cleanNote, liveNotes, mergeNotebook, type SyncNote } from './sync'

const NOW = Date.UTC(2026, 11, 26)
const TEXT = 'جمله‌ای که خواننده از یک صفحه نگه داشته است.'
const note = (over: Partial<Note> = {}): Note => {
  const path = over.path ?? '/king/cyrus-ii', text = over.text ?? TEXT
  return { id: noteId(path, text), path, title: 'کوروش', text, at: NOW - 5000, step: 0, last: NOW - 5000, ...over }
}
const held = (n: Note, gone: number | null = null): SyncNote => ({ ...n, gone })

test('a note is kept only when its id, page and words agree', () => {
  assert.deepEqual(cleanNote(note(), NOW), note())
  assert.equal(cleanNote({ ...note(), id: 'zzz' }, NOW), null)
  assert.equal(cleanNote({ ...note(), path: 'https://evil.example/x' }, NOW), null)
  assert.equal(cleanNote({ ...note({ text: 'کوتاه' }) }, NOW), null)
  assert.equal(cleanNote(null, NOW), null)
  // a time from the future is brought back to now; a wild step is capped
  const c = cleanNote({ ...note(), last: NOW + 9e9, step: 99 }, NOW)!
  assert.equal(c.last, NOW); assert.equal(c.step, 3)
})

test('removal marks: only plain ids with a real time', () => {
  assert.deepEqual(cleanGone({ abc12: NOW - 1, 'bad id': NOW, zero: 0, far: NOW + 1e9 }, NOW), { abc12: NOW - 1, far: NOW })
  assert.deepEqual(cleanGone([1, 2], NOW), {})
})

test('the copy reviewed last wins; a tie keeps the account\'s', () => {
  const a = note({ step: 1, last: NOW - 100 })
  assert.equal(liveNotes(mergeNotebook([held(note())], [a], {}))[0].step, 1)
  assert.equal(liveNotes(mergeNotebook([held(a)], [note()], {}))[0].step, 1)
  assert.equal(liveNotes(mergeNotebook([held(note({ title: 'حساب' }))], [note({ title: 'مرورگر' })], {}))[0].title, 'حساب')
})

test('a removed note stays removed everywhere, unless it was underlined again later', () => {
  const n = note()
  // removed in this browser after the account's copy was last touched
  assert.deepEqual(liveNotes(mergeNotebook([held(n)], [], { [n.id]: NOW - 10 })), [])
  // another browser still holds the old copy: the account's mark stands
  assert.deepEqual(liveNotes(mergeNotebook([held(n, NOW - 10)], [n], {})), [])
  // underlined again after the removal: it is back
  const again = note({ at: NOW - 1, last: NOW - 1 })
  assert.equal(liveNotes(mergeNotebook([held(n, NOW - 10)], [again], {})).length, 1)
  // a mark older than the note's last review does not remove it
  assert.equal(liveNotes(mergeNotebook([held(n)], [], { [n.id]: n.last - 1 })).length, 1)
})

test('two browsers\' notes are a union, newest first', () => {
  const a = note(), b = note({ path: '/dynasty/medes', at: NOW - 100, last: NOW - 100 })
  assert.deepEqual(liveNotes(mergeNotebook([held(a)], [b], {})).map((n) => n.path), ['/dynasty/medes', '/king/cyrus-ii'])
})
