import { test } from 'node:test'
import assert from 'node:assert/strict'
import { MAP_CITIES } from '../../data/mapgame/cities'
import { MAP_COUNTIES } from '../../data/mapgame/counties'
import { MAP_TOWNS } from '../../data/mapgame/towns'
import { MAP_VILLAGES } from '../../data/mapgame/villages'
import { FAKE_PLACES } from '../../data/mapgame/fakes'
import { PROVINCE_SHAPES } from '../../data/provinces/map'
import { provinces } from '../../data/provinces'
import { mulberry32 } from '../play/rng'
import { askable, bigPlaces, countyPlaces, townPlaces } from './places'
import { ROUNDS, makeRound, withFakes } from './round'
import { COMPASS_FA, compass, isCoastal, isDesert, kmBetween, provinceAt, terrainAt, toMap } from './where'
import { TEASES, TEASE_COUNT, hintLine, isStreak, judgeMiss, missKind, tease, type TeaseKind } from './tease'
import { pitchFor } from './sound'
import { BOSS_EVERY, BOSS_MS, BOSS_SIZE, FLOOD_MS, LIVES, RULES, RULE_EVERY, SCORCH_FOR, advance, answer, lockedNow, newRun, stageOf, targetOf, tick, underWater, type Pools, type Run } from './endless'

const city = (slug: string) => { const c = MAP_CITIES.find((x) => x[0] === slug)!; return [c[3], c[4]] as const }

test('distance and direction between two cities are the real ones, roughly', () => {
  const t = city('tehran'), s = city('shiraz'), m = city('mashhad'), tb = city('tabriz')
  const d = kmBetween(t[0], t[1], s[0], s[1])
  assert.ok(d > 640 && d < 720, `tehran-shiraz ${d}`)
  assert.equal(compass(t[0], t[1], s[0], s[1]), 's')
  assert.equal(compass(t[0], t[1], m[0], m[1]), 'e')
  assert.equal(compass(t[0], t[1], tb[0], tb[1]), 'nw')
  assert.equal(compass(s[0], s[1], t[0], t[1]), 'n')
  assert.equal(Object.keys(COMPASS_FA).length, 8)
})

test('a point is found in its province, and the seas, the desert and the neighbours are told apart', () => {
  for (const [slug, , province, x, y] of MAP_CITIES.slice(0, 31)) {
    const found = provinceAt(x, y)
    // a coast or border town may fall just off the simplified outline
    assert.ok(found === province || found === undefined, `${slug}: ${found}`)
  }
  assert.equal(provinceAt(...city('yazd')), 'yazd')
  assert.equal(terrainAt(...toMap(51.5, 27)), 'gulf')
  assert.equal(terrainAt(...toMap(59, 24.6)), 'oman')
  assert.equal(terrainAt(...toMap(51, 38)), 'caspian')
  assert.equal(terrainAt(...toMap(44.4, 33.3)), 'abroad')
  assert.equal(terrainAt(...toMap(62.2, 34.3)), 'abroad')
  assert.equal(terrainAt(...toMap(54.5, 34.5)), 'desert')
  assert.equal(terrainAt(...city('tehran')), 'land')
  assert.ok(isCoastal(...city('bandar-abbas')) && isCoastal(...city('bushehr')) && isCoastal(...city('rasht')))
  assert.ok(!isCoastal(...city('yazd')) && !isCoastal(...city('tehran')) && !isCoastal(...city('shiraz')))
  assert.ok(isDesert(...toMap(58.5, 31)) && !isDesert(...city('rasht')))
})

test('the hint gives the distance and the way, in Persian digits', () => {
  assert.equal(hintLine(12.3, 'n'), 'فقط ۱۲ کیلومتر، کمی به شمال')
  assert.equal(hintLine(0.2, 'se'), 'فقط ۱ کیلومتر، کمی به جنوب شرق')
  assert.equal(hintLine(120, 'w'), '۱۲۰ کیلومتر، به سمت غرب')
  assert.equal(hintLine(683, 's'), 'حدود ۶۸۰ کیلومتر، خیلی دورتر به سمت جنوب')
})

test('the teasing lines: at least 25, all filled, none left with a hole', () => {
  assert.ok(TEASE_COUNT >= 25, String(TEASE_COUNT))
  const all = Object.values(TEASES).flat()
  assert.equal(new Set(all).size, all.length)
  for (const kind of Object.keys(TEASES) as TeaseKind[]) {
    for (let i = 0; i < TEASES[kind].length; i++) {
      const line = tease(kind, { name: 'بوشهر', km: 412, dir: 'sw', n: 5 }, i)
      assert.ok(line.length > 8 && !/[{}]/.test(line) && !/\d/.test(line), line)
    }
  }
  // the lines rotate, also for a negative turn
  assert.notEqual(tease('far', { name: 'x', km: 700, dir: 'n' }, 0), tease('far', { name: 'x', km: 700, dir: 'n' }, 1))
  assert.equal(tease('far', {}, -1), tease('far', {}, TEASES.far.length - 1))
})

test('a mistake earns the line that fits it, and an ordinary one earns none', () => {
  assert.equal(missKind({ km: 300, tap: 'gulf', targetCoastal: false }), 'gulf')
  assert.equal(missKind({ km: 300, tap: 'abroad', targetCoastal: false }), 'abroad')
  assert.equal(missKind({ km: 500, tap: 'desert', targetCoastal: true }), 'portInDesert')
  assert.equal(missKind({ km: 700, tap: 'desert', targetCoastal: false }), 'far')
  assert.equal(missKind({ km: 300, tap: 'land', targetCoastal: false }), 'mid')
  assert.equal(missKind({ km: 12, tap: 'land', targetCoastal: true }), 'close')
  assert.equal(missKind({ km: 120, tap: 'land', targetCoastal: false }), null)
  assert.deepEqual([1, 2, 3, 4, 5, 8, 10, 12, 15].filter(isStreak), [3, 5, 8, 10, 15])
})

test('a wrong tap is measured: to a dot by the straight line, to a province by its border', () => {
  const [tx, ty] = city('tehran'), [sx, sy] = city('shiraz'), [bx, by] = city('bandar-abbas')
  const a = judgeMiss({ x: tx, y: ty }, { x: sx, y: sy })
  assert.ok(a.km > 640 && a.km < 720); assert.equal(a.dir, 's'); assert.equal(a.kind, 'far'); assert.match(a.hint, /^حدود ۶[۴-۹]۰ کیلومتر، خیلی دورتر به سمت جنوب$/)
  // Tehran lies outside Fars: the distance to the province is shorter than to its capital, and never zero
  const p = judgeMiss({ x: tx, y: ty }, { x: PROVINCE_SHAPES.fars.at[0], y: PROVINCE_SHAPES.fars.at[1], d: PROVINCE_SHAPES.fars.d })
  assert.ok(p.km > 200 && p.km < a.km, String(p.km))
  const [dx, dy] = toMap(54.5, 34.5)
  assert.equal(judgeMiss({ x: dx, y: dy }, { x: bx, y: by }).kind, 'portInDesert')
  // the same tap for an inland city is only a middling miss
  assert.equal(judgeMiss({ x: dx, y: dy }, { x: sx, y: sy }).kind, 'mid')
})

test('the note of a right answer rises with the answers in a row and stops at an octave', () => {
  assert.ok(pitchFor(1) > pitchFor(0) && pitchFor(5) > pitchFor(4))
  assert.equal(pitchFor(12), pitchFor(40))
  assert.ok(Math.abs(pitchFor(12) / pitchFor(0) - 2) < 1e-9)
  assert.equal(pitchFor(-3), pitchFor(0))
})

/* ---------- «مگه داریم؟» ---------- */

const norm = (s: string) => s.replace(/[\u200c\u200d\s‌ـ-]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/[آأإ]/g, 'ا').replace(/ۀ|ة/g, 'ه')

test('the invented places: sixty or more, and none is a real name in any list of the game', () => {
  assert.ok(FAKE_PLACES.length >= 60, String(FAKE_PLACES.length))
  assert.equal(new Set(FAKE_PLACES.map(norm)).size, FAKE_PLACES.length)
  const real = new Set<string>()
  for (const p of provinces) { real.add(norm(p.name)); real.add(norm(p.capital)) }
  for (const c of MAP_CITIES) real.add(norm(c[1]))
  for (const list of Object.values(MAP_COUNTIES)) for (const c of list) { real.add(norm(c[1])); real.add(norm(c[2])) }
  for (const list of Object.values(MAP_TOWNS)) for (const t of list) real.add(norm(t[1]))
  for (const list of Object.values(MAP_VILLAGES)) for (const v of list) { real.add(norm(v[0])); if (v[1]) real.add(norm(v[1])) }
  assert.ok(real.size > 1500)
  for (const f of FAKE_PLACES) assert.ok(!real.has(norm(f)), `${f} is a real place of the game`)
})

test('the invented places mock nobody: no real province or big city inside them, no rude or group word', () => {
  // a name of three letters or more of a province or a big city must not be part of an invented one
  const known = [...provinces.map((p) => p.name), ...MAP_CITIES.map((c) => c[1])].map(norm).filter((n) => n.length >= 3)
  const banned = ['احمق', 'خنگ', 'کودن', 'الاغ', 'گاو', 'دیوانه', 'خل', 'گدا', 'دزد', 'کثیف', 'زشت', 'ترک', 'لر', 'کرد', 'عرب', 'بلوچ', 'فارس', 'گیلک', 'ترکمن', 'شیعه', 'سنی', 'یهود', 'مسیح', 'زرتشت', 'بهایی', 'افغان']
  for (const f of FAKE_PLACES) {
    const n = norm(f)
    assert.ok(n.length >= 5 && n.length <= 18, f)
    assert.ok(/^[\u0600-\u06ff\u200c ]+$/.test(f), `${f}: Persian letters only`)
    // word by word: letters that only meet across the joint of two words are no name
    for (const part of f.split(/[\u200c ]/).map(norm)) {
      for (const k of known) assert.ok(!part.includes(k), `${f} holds the real name ${k}`)
      for (const b of banned) assert.ok(!part.includes(b), `${f} holds ${b}`)
    }
  }
})

test('a round with invented names keeps its ten questions and never opens with an invented one', () => {
  const p = provinces.map((x) => x.slug), c = MAP_CITIES.map((x) => x[0])
  for (let seed = 1; seed <= 30; seed++) {
    const round = makeRound('mix', p, c, mulberry32(seed))
    const mixed = withFakes(round, FAKE_PLACES, 3, mulberry32(seed + 99))
    assert.equal(mixed.length, ROUNDS)
    assert.equal(mixed.filter((q) => q.fake).length, 3)
    assert.equal(mixed[0].fake, undefined)
    assert.deepEqual(mixed.map((q) => [q.type, q.slug]), round.map((q) => [q.type, q.slug]))
    assert.equal(new Set(mixed.filter((q) => q.fake).map((q) => q.fake)).size, 3)
  }
})

/* ---------- «ایرانِ بی‌پایان» ---------- */

const slugs = provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s])
const countyList = countyPlaces(MAP_COUNTIES), townList = townPlaces(MAP_TOWNS)
const keep = (list: typeof countyList) => { const ok = new Set(askable(list)); return list.filter((p) => ok.has(p.id)) }
const pools: Pools = {
  provinces: slugs, at: Object.fromEntries(slugs.map((s) => [s, PROVINCE_SHAPES[s].at])),
  cities: bigPlaces(MAP_CITIES), counties: keep(countyList), towns: keep(townList), fakes: FAKE_PLACES,
}
const bare: Pools = { ...pools, fakes: [] }
/** answers the open question rightly (a boss: all five) */
function solve(run: Run): Run {
  let r = run
  while (r.q && !r.result) r = answer(r, r.q.fake ? {} : { id: r.boss ? r.boss[0] : r.q.slug })
  return r
}
const miss = (run: Run, province?: string): Run => answer(run, run.q!.fake ? { id: 'nowhere', province } : run.q!.slug === 'tehran' ? { id: 'yazd', province } : { id: 'tehran', province })

test('a run opens with three lives and a province, and ends when the third life is lost', () => {
  const rnd = mulberry32(7)
  let run = advance(newRun(), pools, rnd)
  assert.equal(run.lives, LIVES); assert.equal(run.asked, 1); assert.equal(run.q!.type, 'province'); assert.equal(run.over, false)
  for (let i = 0; i < LIVES; i++) {
    run = miss(run)
    assert.equal(run.result, 'wrong'); assert.equal(run.lives, LIVES - 1 - i)
    // a second tap on an answered question changes nothing
    assert.equal(miss(run), run)
    run = advance(run, pools, rnd)
  }
  assert.equal(run.over, true); assert.equal(run.right, 0); assert.equal(run.cause, 'plain')
  assert.equal(advance(run, pools, rnd), run)
  assert.equal(answer(run, { id: 'x' }), run)
})

test('the questions get harder: provinces, big cities, then counties and small towns', () => {
  assert.deepEqual([0, 4, 5, 9, 10, 14, 15, 99].map(stageOf), [0, 0, 1, 1, 2, 2, 3, 3])
  const rnd = mulberry32(3)
  const types: Record<number, Set<string>> = { 0: new Set(), 1: new Set(), 2: new Set(), 3: new Set() }
  for (let i = 0; i < 40; i++) {
    let run = advance(newRun(), bare, rnd)
    while (run.right < 24) {
      if (!run.boss) types[stageOf(run.right)].add(run.q!.type)
      if (stageOf(run.right) === 1 && run.q!.type === 'city') assert.ok(pools.cities.findIndex((c) => c.id === run.q!.slug) < 30)
      assert.ok(run.q!.fake || targetOf(run.q!, bare), 'the place asked is one of the lists')
      run = advance(solve(run), bare, rnd)
    }
  }
  assert.deepEqual([...types[0]], ['province'])
  assert.deepEqual([...types[1]].sort(), ['city', 'province'])
  assert.deepEqual([...types[2]].sort(), ['city', 'county', 'province'])
  assert.deepEqual([...types[3]].sort(), ['city', 'county', 'province', 'town'])
})

test('a new rule switches on after every five right answers and the rules stack, in order', () => {
  const rnd = mulberry32(11)
  let run = advance(newRun(), bare, rnd)
  const seen: string[] = []
  while (run.right < 27) {
    run = advance(solve(run), bare, rnd)
    for (const n of run.news) if (n !== 'boss') seen.push(`${run.right}:${n}`)
    assert.equal(run.rules.length, Math.min(RULES.length, Math.floor(run.right / RULE_EVERY)))
  }
  assert.deepEqual(seen, ['5:invisible', '10:flood', '15:sand', '20:scorch', '25:deep'])
  assert.deepEqual(run.rules, [...RULES])
  assert.equal(run.deep, true)
})

test('no place is asked twice in a run while others are left', () => {
  const rnd = mulberry32(5)
  let run = advance(newRun(), bare, rnd)
  const asked: string[] = []
  while (run.right < 30) { if (!run.boss) asked.push(run.q!.slug); run = advance(solve(run), bare, rnd) }
  assert.equal(new Set(asked).size, asked.length)
})

test('the boss comes at every tenth question: five county centres of one province, near each other', () => {
  const rnd = mulberry32(21)
  let run = advance(newRun(), bare, rnd)
  while (run.asked < BOSS_EVERY) run = advance(solve(run), bare, rnd)
  assert.ok(run.boss && run.news.includes('boss'))
  assert.equal(run.boss.length, BOSS_SIZE); assert.equal(new Set(run.boss).size, BOSS_SIZE)
  assert.equal(run.clock, BOSS_MS); assert.equal(run.q!.slug, run.boss[0])
  const places = run.boss.map((id) => pools.counties.find((c) => c.id === id)!)
  assert.equal(new Set(places.map((p) => p.province)).size, 1)
  // a right tap moves to the next name without ending the question
  const step = answer(run, { id: run.boss[0] })
  assert.equal(step.result, null); assert.equal(step.boss!.length, BOSS_SIZE - 1); assert.equal(step.q!.slug, run.boss[1])
})

test('a beaten boss gives one life back, never more than three; a lost boss costs no life', () => {
  const rnd = mulberry32(22)
  let run = advance(newRun(), bare, rnd)
  run = advance(miss(run), bare, rnd)
  assert.equal(run.lives, 2)
  while (run.asked < BOSS_EVERY) run = advance(solve(run), bare, rnd)
  const won = solve(run)
  assert.equal(won.result, 'boss-won'); assert.equal(won.lives, 3); assert.equal(won.right, run.right + 1)
  // with three lives already, it stays three
  assert.equal(solve({ ...run, lives: 3 }).lives, 3)
  const wrong = answer(run, { id: run.boss![1] })
  assert.equal(wrong.result, 'boss-lost'); assert.equal(wrong.lives, 2); assert.equal(wrong.right, run.right)
  // and the twenty seconds run out
  const late = tick(tick(run, BOSS_MS - 1, bare), 1, bare)
  assert.equal(late.result, 'boss-lost'); assert.equal(late.lives, 2)
  assert.equal(advance(late, bare, rnd).over, false)
})

test('the flood rises with time, a right answer pushes it back, and a place under water must be found in time', () => {
  const rnd = mulberry32(31)
  const south: Run = { ...newRun(), lives: 3, right: 10, asked: 11, rules: ['invisible', 'flood'], flood: 0.3, q: { type: 'city', slug: 'bandar-abbas' } }
  assert.ok(underWater(south.q!, 0.3, bare))
  assert.ok(!underWater({ type: 'city', slug: 'tabriz' }, 0.3, bare))
  assert.ok(!underWater({ type: 'city', slug: 'bandar-abbas', fake: 'x' }, 0.3, bare))
  // the clock starts with the first tick and runs down
  const a = tick(south, 1000, bare)
  assert.ok(a.flood > south.flood); assert.equal(a.clock, FLOOD_MS - 1000)
  const drowned = tick(a, FLOOD_MS, bare)
  assert.equal(drowned.result, 'timeout'); assert.equal(drowned.lives, 2); assert.equal(drowned.cause, 'flood'); assert.ok(drowned.flood < a.flood)
  // a place on dry land has no clock, however long it takes
  const dry = tick({ ...south, q: { type: 'city', slug: 'tabriz' } }, 5000, bare)
  assert.equal(dry.clock, null); assert.equal(dry.result, null); assert.ok(dry.flood > south.flood)
  const pushed = answer(a, { id: 'bandar-abbas' })
  assert.equal(pushed.result, 'right'); assert.ok(pushed.flood < a.flood)
  // the water never covers the whole map
  let wet = { ...south, q: { type: 'city', slug: 'tabriz' } as const }
  for (let i = 0; i < 600; i++) wet = tick(wet, 1000, bare) as typeof wet
  assert.ok(wet.flood <= 0.9)
  // without the rule nothing rises
  assert.equal(tick({ ...south, rules: ['invisible'] }, 5000, bare).flood, 0.3)
  // a question that opens under water has its clock from the start
  let run = advance({ ...newRun(), right: 12, asked: 12, rules: ['invisible', 'flood'], flood: 0.9 }, bare, rnd)
  for (let i = 0; i < 20 && (run.boss || !underWater(run.q!, run.flood, bare)); i++) run = advance({ ...run, result: 'right' }, bare, rnd)
  assert.equal(run.clock, FLOOD_MS)
})

test('scorched earth: the province of a wrong tap is locked for a few questions and is not asked meanwhile', () => {
  const rnd = mulberry32(41)
  let run: Run = { ...advance(newRun(), bare, rnd), rules: [...RULES], right: 20, asked: 21, q: { type: 'province', slug: 'fars' } }
  run = answer(run, { id: 'kerman', province: 'kerman' })
  assert.equal(run.scorched.kerman, 21 + SCORCH_FOR)
  assert.deepEqual(lockedNow(run), ['kerman'])
  for (let i = 0; i < SCORCH_FOR; i++) {
    run = advance(run, bare, rnd)
    assert.deepEqual(lockedNow(run), ['kerman'])
    const p = run.q!.type === 'province' ? run.q!.slug : [...bare.cities, ...bare.counties, ...bare.towns].find((x) => x.id === run.q!.slug)!.province
    if (!run.boss) assert.notEqual(p, 'kerman')
    run = { ...run, result: 'right' }
  }
  assert.deepEqual(lockedNow(advance(run, bare, rnd)), [])
  // before the rule is on, a wrong tap burns nothing
  const early = answer({ ...advance(newRun(), bare, rnd), q: { type: 'province', slug: 'fars' } }, { id: 'kerman', province: 'kerman' })
  assert.deepEqual(early.scorched, {})
})

test('invented names in the endless game: «نداریم» is right, a tap is a lost life, and a real place cannot be denied', () => {
  const rnd = mulberry32(51)
  let run = advance(newRun(), pools, rnd), fakes = 0, twice = 0, last = false
  for (let i = 0; i < 400; i++) {
    if (run.q!.fake) {
      fakes++
      if (last) twice++
      assert.ok(FAKE_PLACES.includes(run.q!.fake)); assert.ok(run.right >= RULE_EVERY, 'no invented name among the first provinces')
      assert.equal(answer(run, {}).result, 'right')
      const fooled = answer(run, { id: run.q!.slug })
      assert.equal(fooled.result, 'wrong'); assert.equal(fooled.cause, 'fake')
    } else if (!run.boss) assert.equal(answer(run, {}).result, 'wrong')
    last = !!run.q!.fake
    run = advance(solve(run), pools, rnd)
  }
  assert.ok(fakes >= 20 && fakes <= 90, String(fakes))
  assert.equal(twice, 0)
})

test('the same seed gives the same run', () => {
  const play = (seed: number) => { const rnd = mulberry32(seed); let r = advance(newRun(), pools, rnd); const out: string[] = []; for (let i = 0; i < 40; i++) { out.push(`${r.q!.type}:${r.q!.slug}:${r.q!.fake ?? ''}`); r = advance(solve(r), pools, rnd) } return out }
  assert.deepEqual(play(9), play(9))
  assert.notDeepEqual(play(9), play(10))
})
