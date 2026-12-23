import { test } from 'node:test'
import assert from 'node:assert/strict'
import stats from '../../data/shahnameh/dossier/stats.json'
import { buildDossierStats, quotedBayts } from '../../data/shahnameh/dossier/build'
import { allPeople, kin, people, personById } from '../../data/shahnameh/dossier/people'
import { dad } from '../../data/shahnameh/dossier/dad'
import type { Person } from '../../data/shahnameh/dossier/types'
import { wordsOf } from '../shahnamehWeave'
import { countPeople, matcherOf, names, quoteKey } from './count'
import { distance, graphOf, lineOf, puzzlePairs, shortestPath } from './kin'
import { dossierDescription } from './dossierView'
import { metaDescriptionProblem } from '../persianStyle/meta'
import { dailyPuzzle, decodeResult, encodeResult, PUZZLES } from './rahKhun'

const rostam = matcherOf(personById.rostam)
const named = (m: ReturnType<typeof matcherOf>, line: string) => names(m, wordsOf(line))

test('a name counts only as a whole word', () => {
  assert.equal(named(rostam, 'چو رستم بدید آن سر و یال او'), true)
  assert.equal(named(rostam, 'تهمتن به گرز گران دست برد'), true)
  // the joined prefixes and endings of the old spelling
  assert.equal(named(rostam, 'برستم چنین گفت کای نامدار'), true)
  assert.equal(named(rostam, 'من ایدون گمانم که تو رستمی'), true)
  assert.equal(named(rostam, 'که این رستمست'), true)
  // other words that only hold the letters
  assert.equal(named(rostam, 'به گردون برافراخته گوش رخش'), false)
  assert.equal(named(rostam, 'فرستم به نزدیک او نامه‌ای'), false)
  assert.equal(named(rostam, 'خدای جهان را بپرستم'), false)
})

test('look-alike words are kept out', () => {
  const tur = matcherOf(personById.tur)
  assert.equal(named(tur, 'ز سلم و ز تور و ز ایرج سخن'), true)
  assert.equal(named(tur, 'به توران زمین'), false)
  assert.equal(named(tur, 'تورا با من'), false)
  assert.equal(named(tur, 'چنین گفت دستور'), false)
  const salm = matcherOf(personById.salm)
  assert.equal(named(salm, 'ز پیوند تو نگسلم'), false)
  const sam = matcherOf(personById.sam)
  assert.equal(named(sam, 'بی سر و سامان'), false)
  assert.equal(named(matcherOf(personById.jamshid), 'بزرگان آن انجمن'), false)
  assert.equal(named(matcherOf(personById.rakhsh), 'رخشنده خورشید'), false)
})

test('a two-word name needs both words side by side', () => {
  const m = matcherOf(personById.anushirvan)
  assert.equal(named(m, 'چنین گفت نوشین‌روان با سپاه'), true)
  assert.equal(named(m, 'روان را به نوشین'), false)
  assert.equal(named(m, 'به کسری چنین گفت'), true)
})

test('counting: bayts, stories in book order, first and last, co-mentions', () => {
  const persons: Person[] = [personById.rostam, personById.sohrab, personById['bahram-gur']]
  const poem = (slug: string, lines: [string, string][]) => ({
    slug, fetchedAt: '', source: '', edition: '', poemCount: 1, coupletCount: lines.length,
    poems: [{ ganjoorId: slug.length, title: '', fullTitle: '', url: '', apiUrl: '', fullUrl: '', coupletCount: lines.length, range: { from: 1, to: lines.length }, couplets: lines.map(([a, b], i) => ({ n: i + 1, a, b })) }],
  })
  const s = countPeople([
    poem('sohrab', [['رستم و رستم', 'باز رستم'], ['سهراب آمد', 'تهمتن رفت'], ['بهرام گفت', 'هیچ']]),
    poem('bahram-gur', [['بهرام شاه', 'رخش'], ['چو سهراب', 'نبود']]),
  ], persons, [['sohrab', 6, 2]])
  assert.equal(s.baytCount, 5)
  // three «رستم» in one bayt are one bayt
  assert.deepEqual(s.people.rostam, { bayts: 2, stories: [['sohrab', 2]], first: ['sohrab', 6, 1], last: ['sohrab', 6, 2], co: [['sohrab', 1]] })
  assert.deepEqual(s.people.sohrab.stories, [['sohrab', 1], ['bahram-gur', 1]])
  // «بهرام» counts for Bahram Gur only inside his own story
  assert.equal(s.people['bahram-gur'].bayts, 1)
  assert.deepEqual(s.quotes, { 'sohrab:6:2': ['سهراب آمد', 'تهمتن رفت'] })
  assert.throws(() => countPeople([], persons, [['sohrab', 1, 1]]))
})

test('stats.json is what the script would write today', async () => {
  assert.deepEqual(JSON.parse(JSON.stringify(await buildDossierStats())), stats)
  assert.equal(stats.storyCount, 19)
  assert.ok(stats.people.rostam.bayts > 400)
  for (const r of quotedBayts()) assert.ok((stats.quotes as Record<string, string[]>)[quoteKey(r)], quoteKey(r))
})

test('people and kin hold together', () => {
  const ids = new Set(allPeople.map((p) => p.id))
  assert.equal(ids.size, allPeople.length)
  for (const p of allPeople) assert.match(p.id, /^[a-z][a-z-]*$/)
  for (const k of kin) { assert.ok(ids.has(k.a), k.a); assert.ok(ids.has(k.b), k.b); assert.notEqual(k.a, k.b) }
  // nobody has two fathers or two mothers
  for (const t of ['father', 'mother'] as const) {
    const seen = new Set<string>()
    for (const k of kin.filter((x) => x.t === t)) { assert.ok(!seen.has(k.a), `${k.a} has two ${t}s`); seen.add(k.a) }
  }
  for (const id of Object.keys(dad)) assert.ok(ids.has(id))
  for (const d of Object.values(dad)) for (const e of d.entries) assert.ok(e.bayts.length > 0)
})

test('every dossier has a meta description that fits a search result', () => {
  for (const p of allPeople) assert.equal(metaDescriptionProblem(dossierDescription(p.id)), null, `${p.id}: ${dossierDescription(p.id)}`)
})

const g = graphOf(kin)

test('BFS finds the shortest road of blood', () => {
  assert.deepEqual(shortestPath(g, 'rostam', 'rostam'), [])
  assert.deepEqual(shortestPath(g, 'sohrab', 'zal')?.map((s) => [s.to, s.tie]), [['rostam', 'father'], ['zal', 'father']])
  assert.deepEqual(shortestPath(g, 'zal', 'sohrab')?.map((s) => [s.to, s.tie]), [['rostam', 'child'], ['sohrab', 'child']])
  // Kay Khosrow is the grandson of both Kavus and Afrasiab
  assert.equal(distance(g, 'kaykhosrow', 'kavus'), 2)
  assert.equal(distance(g, 'kaykhosrow', 'afrasiab'), 2)
  // Rostam to Zahhak: mother, her father, his forefather
  assert.deepEqual(shortestPath(g, 'rostam', 'zahhak')?.map((s) => s.to), ['rudabeh', 'mehrab', 'zahhak'])
  assert.equal(shortestPath(g, 'rostam', 'rakhsh'), null)
  assert.equal(shortestPath(g, 'rostam', 'nobody'), null)
  // no road is longer than the graph
  const far = distance(g, 'sohrab', 'bahman')
  assert.ok(far !== null && far > 5)
})

test('BFS on a small made-up graph prefers the short way round', () => {
  const small = graphOf([
    { a: 'b', b: 'a', t: 'father' }, { a: 'c', b: 'b', t: 'father' }, { a: 'd', b: 'c', t: 'father' },
    { a: 'd', b: 'a', t: 'spouse' }, { a: 'x', b: 'y', t: 'father' },
  ])
  assert.deepEqual(shortestPath(small, 'a', 'd')?.map((s) => s.to), ['d'])
  assert.deepEqual(shortestPath(small, 'a', 'c')?.map((s) => s.to), ['b', 'c'])
  assert.equal(shortestPath(small, 'a', 'x'), null)
})

test('the line of forefathers', () => {
  assert.deepEqual(lineOf(g, 'rostam').map((s) => s.to), ['zal', 'sam', 'nariman', 'garshasp'])
  assert.deepEqual(lineOf(g, 'rostam', 'mother').map((s) => s.to), ['rudabeh', 'mehrab', 'zahhak', 'merdas'])
  assert.deepEqual(lineOf(g, 'kaykhosrow').map((s) => s.to), ['siyavash', 'kavus', 'kayqobad', 'fereydun', 'abtin', 'tahmuras', 'hushang', 'siamak', 'keyumars'])
  assert.deepEqual(lineOf(g, 'kaykhosrow', 'mother').map((s) => s.to).slice(0, 5), ['farangis', 'afrasiab', 'pashang', 'zadsham', 'tur'])
  assert.deepEqual(lineOf(g, 'keyumars'), [])
})

test('the puzzles of «راه خون»', () => {
  assert.ok(PUZZLES.length > 100)
  for (const [a, b] of puzzlePairs(g, people.map((p) => p.id), 3, 7).slice(0, 50)) { const d = distance(g, a, b)!; assert.ok(d >= 3 && d <= 7) }
  const one = dailyPuzzle(20000)
  assert.deepEqual(dailyPuzzle(20000), one)
  assert.notDeepEqual(dailyPuzzle(20001), one)
  assert.ok(personById[one.from] && personById[one.to])
  assert.equal(one.par, distance(g, one.from, one.to))
  // a result code survives the trip and lies are refused
  const code = encodeResult(one.from, one.to, one.par + 2)
  assert.deepEqual(decodeResult(code), { from: one.from, to: one.to, steps: one.par + 2, par: one.par })
  assert.equal(decodeResult(encodeResult(one.from, one.to, one.par - 1)), null)
  assert.equal(decodeResult('rostam.rakhsh.3'), null)
  assert.equal(decodeResult('x'), null)
})
