import { test } from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import {
  DEFAULT_VERSE_PREFS, VERSE_BOOT_SCRIPT, columnEm, VERSE_STORAGE_KEY, fitLines, loadVersePrefs, moveIndex, normalizeVersePrefs,
  parseVersePrefs, readProgress, saveVersePrefs, scaleOf, stepSize, verseShareText, versePrefAttrs, type VerseStorage,
} from './verseReader'

const mem = (): VerseStorage & { data: Map<string, string> } => {
  const data = new Map<string, string>()
  return { data, getItem: (k) => data.get(k) ?? null, setItem: (k, v) => void data.set(k, v), removeItem: (k) => void data.delete(k) }
}

test('normalizes junk to safe prefs', () => {
  assert.deepEqual(normalizeVersePrefs({ size: 99, theme: 'neon', font: 'comic', focus: 'yes' }), { size: 4, theme: 'auto', font: 'naskh', focus: false })
  assert.deepEqual(normalizeVersePrefs(null), DEFAULT_VERSE_PREFS)
  assert.deepEqual(parseVersePrefs('{not json'), DEFAULT_VERSE_PREFS)
  assert.deepEqual(parseVersePrefs('{"size":2.6,"theme":"night","font":"nastaliq","focus":true}'), { size: 3, theme: 'night', font: 'nastaliq', focus: true })
})

test('size steps stay inside the scale', () => {
  let p = { ...DEFAULT_VERSE_PREFS }
  for (let i = 0; i < 10; i++) p = stepSize(p, 1)
  assert.equal(p.size, 4)
  assert.equal(scaleOf(p), 1.42)
  for (let i = 0; i < 10; i++) p = stepSize(p, -1)
  assert.equal(p.size, 0)
})

test('saves only non-default prefs and round-trips', () => {
  const s = mem()
  saveVersePrefs(s, DEFAULT_VERSE_PREFS)
  assert.equal(s.data.size, 0)
  const p = { size: 3, theme: 'sepia', font: 'nastaliq', focus: true } as const
  saveVersePrefs(s, p)
  assert.deepEqual(loadVersePrefs(s), p)
  saveVersePrefs(s, DEFAULT_VERSE_PREFS)
  assert.equal(s.data.has(VERSE_STORAGE_KEY), false)
  const broken: VerseStorage = { getItem: () => { throw new Error('denied') }, setItem: () => { throw new Error('denied') }, removeItem: () => {} }
  assert.deepEqual(loadVersePrefs(broken), DEFAULT_VERSE_PREFS)
  assert.doesNotThrow(() => saveVersePrefs(broken, p))
})

test('maps prefs to html attributes, defaults to none', () => {
  assert.deepEqual(versePrefAttrs(DEFAULT_VERSE_PREFS), { theme: null, font: null, focus: null, scale: '1' })
  assert.deepEqual(versePrefAttrs({ size: 0, theme: 'night', font: 'nastaliq', focus: true }), { theme: 'night', font: 'nastaliq', focus: '1', scale: '0.88' })
})

test('boot script applies the same attributes as the app', () => {
  const attrs = new Map<string, string>()
  const style = new Map<string, string>()
  const stored = JSON.stringify({ size: 4, theme: 'sepia', font: 'nastaliq', focus: true })
  const ctx = {
    localStorage: { getItem: (k: string) => (k === VERSE_STORAGE_KEY ? stored : null) },
    document: { documentElement: { setAttribute: (k: string, v: string) => attrs.set(k, v), style: { setProperty: (k: string, v: unknown) => style.set(k, String(v)) } } },
  }
  vm.runInNewContext(VERSE_BOOT_SCRIPT, ctx)
  assert.equal(attrs.get('data-vr-theme'), 'sepia')
  assert.equal(attrs.get('data-vr-font'), 'nastaliq')
  assert.equal(attrs.get('data-vr-focus'), '1')
  assert.equal(style.get('--vr-scale'), '1.42')
})

test('share text keeps the verse intact and adds the attribution', () => {
  assert.equal(
    verseShareText(['الا یا ایها الساقی ادر کاسا و ناولها ', ' که عشق آسان نمود اول ولی افتاد مشکل‌ها'], 'حافظ، غزل ۱', 'https://iiraan.com/library/hafez/ghazal/1#b-1'),
    'الا یا ایها الساقی ادر کاسا و ناولها\nکه عشق آسان نمود اول ولی افتاد مشکل‌ها\n— حافظ، غزل ۱\nhttps://iiraan.com/library/hafez/ghazal/1#b-1',
  )
  assert.equal(verseShareText(['یک', ''], 'سعدی'), 'یک\n— سعدی')
})

test('keyboard movement and progress stay in range', () => {
  assert.equal(moveIndex(-1, 1, 5), 0)
  assert.equal(moveIndex(-1, -1, 5), 4)
  assert.equal(moveIndex(4, 1, 5), 4)
  assert.equal(moveIndex(2, -1, 5), 1)
  assert.equal(moveIndex(0, 1, 0), -1)
  assert.equal(readProgress(-1, 10), 0)
  assert.equal(readProgress(4, 10), 0.5)
  assert.equal(readProgress(20, 10), 1)
})

test('fitLines wraps words without losing any', () => {
  const lines = fitLines('a bb ccc dddd', 6, (s) => s.length)
  assert.deepEqual(lines, ['a bb', 'ccc', 'dddd'])
  assert.equal(lines.join(' '), 'a bb ccc dddd')
})

test('column width follows the longest hemistich', () => {
  assert.equal(columnEm([200, 330, 310], 22, 1), 15)
  assert.equal(columnEm([220], 22), 10.3)
  assert.equal(columnEm([], 22), null)
  assert.equal(columnEm([Number.NaN, 0], 22), null)
  assert.equal(columnEm([100], 0), null)
})
