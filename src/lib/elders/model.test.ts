import assert from 'node:assert/strict'
import { test } from 'node:test'
import type { LifeYear } from '../life/model'
import { bookOf, bookSources, bookTitle, cleanElder, cleanSheet, eventQuestions, generalQuestions, LIMITS, packFile, THEMES, unpackFile, type Question } from './model'

const ev = (id: string, title: string) => ({ id, title, page: 'صفحه', href: `/p/${id}`, sources: [{ title: 'منبع', url: 'https://example.org/' }] })
const year = (jalali: number, born: number, ...events: ReturnType<typeof ev>[]): LifeYear => ({ age: jalali - born, jalali, gregorian: jalali + 621, events, more: 0 })
const YEARS = [
  year(1331, 1330, ev('a', 'رویداد در یک‌سالگی')),
  year(1340, 1330, ev('b', 'رویدادی بزرگ'), ev('c', 'رویدادی دیگر'), ev('d', 'سومی')),
  year(1357, 1330, ev('e', 'انقلابی در تبریز'), ev('f', 'چیز دیگر')),
  year(1395, 1330, ev('g', 'در پیری')),
]

test('the fixed bank covers every theme and names the town when there is one', () => {
  const qs = generalQuestions({ town: 'تبریز' })
  for (const t of THEMES) assert.ok(qs.some((q) => q.theme === t.id), t.id)
  assert.ok(qs.some((q) => q.text.includes('تبریز')))
  assert.equal(new Set(qs.map((q) => q.id)).size, qs.length)
  assert.ok(generalQuestions({ town: '' }).every((q) => !q.text.includes('undefined')))
})

test('event questions repeat the site\'s title, ask openly, and carry one why-line with the source', () => {
  const qs = eventQuestions(YEARS, { town: '' })
  assert.ok(qs.every((q) => q.text.startsWith('آیا از «') && q.text.endsWith('چیزی به یاد دارید یا شنیده‌اید؟')))
  assert.ok(qs.every((q) => q.why && q.why.href.startsWith('/p/') && q.why.source === 'منبع'))
  assert.ok(!qs.some((q) => q.id === 'e-a'), 'nothing from before the age of four')
})

test('a title that names the town ranks first; at most two per year; oldest first', () => {
  const qs = eventQuestions(YEARS, { town: 'تبریز' }, 3)
  assert.ok(qs.some((q) => q.id === 'e-e'))
  assert.ok(qs.find((q) => q.id === 'e-e')!.why!.line.includes('تبریز'))
  const all = eventQuestions(YEARS, { town: '' }, 50)
  assert.ok(all.filter((q) => q.id === 'e-b' || q.id === 'e-c' || q.id === 'e-d').length <= 2)
  assert.deepEqual(qs.map((q) => q.id), [...qs.map((q) => q.id)].sort((a, b) => 'abcdefg'.indexOf(a[2]) - 'abcdefg'.indexOf(b[2])))
})

test('an elder needs a real birth year; text is cut and cleaned', () => {
  assert.equal(cleanElder({ born: 1200 }, 1405), null)
  assert.equal(cleanElder({ born: 1500 }, 1405), null)
  assert.equal(cleanElder({}, 1405), null)
  const e = cleanElder({ born: 1330, name: 'x'.repeat(100), town: 5 }, 1405)!
  assert.equal(e.name.length, LIMITS.name)
  assert.equal(e.town, '')
})

test('a sheet from outside keeps only well-formed keys and bounded answers', () => {
  const s = cleanSheet({ answers: { 'g-h1': 'پاسخ', 'bad key': 'x', 'g-h2': '   ', 'g-h3': 'y'.repeat(9000) }, removed: ['g-s1', 'g-s1', 7, '../x'] })
  assert.deepEqual(Object.keys(s.answers), ['g-h1', 'g-h3'])
  assert.equal(s.answers['g-h3'].length, LIMITS.answer)
  assert.deepEqual(s.removed, ['g-s1'])
  assert.deepEqual(cleanSheet(null), { removed: [], answers: {} })
})

test('the saved file comes back the same, and a broken one is refused', () => {
  const elder = cleanElder({ born: 1330, name: 'نام', town: 'یزد', relation: 'مادربزرگ' }, 1405)!
  const sheet = cleanSheet({ answers: { 'g-h1': 'پاسخ' }, removed: ['g-h2'] })
  assert.deepEqual(unpackFile(packFile(elder, sheet), 1405), { elder, sheet })
  assert.equal(unpackFile('not json', 1405), null)
  assert.equal(unpackFile('{"v":2}', 1405), null)
})

test('the book keeps themes in order, drops removed questions but never an answered one, and lists sources once', () => {
  const qs: Question[] = [...generalQuestions({ town: '' }), ...eventQuestions(YEARS, { town: '' })]
  const book = bookOf(qs, { removed: ['g-h1', 'g-h2'], answers: { 'g-h2': 'ماند', 'g-s1': 'مدرسه' } })
  assert.deepEqual(book.map((t) => t.id), ['home', 'school', 'work', 'move', 'property', 'days'])
  const home = book[0].items.map((i) => i.q.id)
  assert.ok(!home.includes('g-h1') && home.includes('g-h2'))
  assert.equal(book[1].items[0].answer, 'مدرسه')
  assert.equal(bookSources(book).length, 1)
  assert.equal(bookTitle({ name: 'علی', relation: '' }), 'کتاب زندگیِ علی')
})
