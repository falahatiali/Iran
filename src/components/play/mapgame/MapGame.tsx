import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { provinces } from '../../../data/provinces'
import { PROVINCE_SHAPES } from '../../../data/provinces/map'
import type { MapCity } from '../../../data/mapgame/cities'
import type { MAP_COUNTIES } from '../../../data/mapgame/counties'
import type { MAP_TOWNS } from '../../../data/mapgame/towns'
import type { MAP_VILLAGES } from '../../../data/mapgame/villages'
import { FAKE_PLACES } from '../../../data/mapgame/fakes'
import { fa } from '../../../lib/format'
import { logStep } from '../../../lib/featureSteps'
import { factLine, type Fact, type FactData } from '../../../lib/mapgame/facts'
import { EMPTY_MINE, found, mineStore, nearestGoal, scored, weakest, type CountyIds, type Mine } from '../../../lib/mapgame/mine'
import { compare, makeupRound, parseBits, parseSeed, seededRound, squares, toBits, MAX_SEED, type Spots } from '../../../lib/mapgame/practice'
import { tehranDaySeed } from '../../../lib/play/rng'
import { SITE_URL } from '../../../lib/seo'
import { startGamePlay, type GamePlayHandle } from '../../../lib/games/track'
import { MIN_CHOICES, allPlaces, askable, bigPlaces, countyPlaces, townPlaces, villagePlaces, type Place } from '../../../lib/mapgame/places'
import { ROUNDS, makeRound, withFakes, type Question, type RoundKind } from '../../../lib/mapgame/round'
import { playTone, setSound, soundOn } from '../../../lib/mapgame/sound'
import { isStreak, judgeMiss, tease, type TeaseKind } from '../../../lib/mapgame/tease'
import { terrainAt } from '../../../lib/mapgame/where'
import { GameLeaderboard } from '../../games/GameLeaderboard'
import { IranMap, type Borders, type Fx, type Mark, type Pt } from './IranMap'
import { RoundEnd, type EndRow } from './RoundEnd'
import '../play.css'
import './mapgame.css'

/** 'custom' has no button: a make-up round, a strengthening round or a friend's round */
type Tab = RoundKind | 'daily' | 'endless' | 'mine' | 'explore' | 'custom'
const TABS: [Tab, string][] = [['mix', 'آمیخته'], ['daily', 'ده پرسش امروز'], ['province', 'استان‌ها'], ['city', 'شهرهای بزرگ'], ['county', 'شهرستان‌ها'], ['town', 'شهرهای کوچک'], ['village', 'روستاها (چالش بیشتر)'], ['endless', 'ایرانِ بی‌پایان'], ['mine', 'ایرانِ من'], ['explore', 'گشت روی نقشه']]
const NEW_TABS: readonly Tab[] = ['daily', 'endless', 'mine']
const KINDS: readonly string[] = ['mix', 'province', 'city', 'county', 'town', 'village']
const isKind = (t: Tab): t is RoundKind => KINDS.includes(t)
/** a round that is not drawn by chance; `back` is the tab «دور تازه» returns to */
type Custom =
  | { kind: 'makeup' | 'weak'; questions: Question[]; back: Tab }
  | { kind: 'friend'; seed: number; theirs: boolean[] | null }
const CUSTOM_TITLE = { makeup: 'دور جبرانی', weak: 'دور تقویتی', friend: 'دور دوستانه' } as const
const DAILY_KEY = 'ih_mapgame_daily'
const MineMap = lazy(() => import('./MineMap'))
/** the endless game is its own small chunk, fetched when its button is pressed */
const EndlessGame = lazy(() => import('./EndlessGame'))
/** invented names in a practice round */
const FAKES_IN_ROUND = 3
const NO_CITIES: readonly MapCity[] = []
const NO_PLACES: Place[] = []
/** one small file of county borders for each province, fetched when the province is first shown */
const BORDERS = import.meta.glob<Record<string, string>>('../../../data/mapgame/borders/*.json', { import: 'default' })
const LOAD_FAILED = 'فهرست شهرها بار نشد. صفحه را دوباره باز کن.'
const provinceName = (slug: string) => provinces.find((p) => p.slug === slug)?.name ?? slug

export function MapGamePage() {
  const [tab, setTab] = useState<Tab>('mix')
  const [cities, setCities] = useState(NO_CITIES)
  const [round, setRound] = useState<Question[]>([])
  const [roundNo, setRoundNo] = useState(0)
  const [at, setAt] = useState(0)
  const [score, setScore] = useState(0)
  const [marks, setMarks] = useState<Record<string, Mark>>({})
  const [say, setSay] = useState('')
  const [chosen, setChosen] = useState<string>()
  const [hint, setHint] = useState('')
  const [quip, setQuip] = useState('')
  const [ghosts, setGhosts] = useState<ReadonlySet<string>>(() => new Set())
  const [fx, setFx] = useState<Fx>()
  const [shake, setShake] = useState(0)
  const [sound, setSoundState] = useState(true)
  const [fakes, setFakes] = useState(false)
  const [slot, setSlot] = useState<HTMLDivElement | null>(null)
  const [custom, setCustom] = useState<Custom | null>(null)
  const [rows, setRows] = useState<EndRow[]>([])
  const [mine, setMine] = useState<Mine>(EMPTY_MINE)
  const [record, setRecord] = useState<{ best: number; fresh: boolean }>()
  const [factData, setFactData] = useState<FactData>()
  const [wantFacts, setWantFacts] = useState(false)
  const [fact, setFact] = useState<Fact | null>(null)
  const [shared, setShared] = useState<'result' | 'invite'>()
  /** today's first result of the ten of the day, as stored: «<day>:<bits>» */
  const [dailyDone, setDailyDone] = useState<boolean[] | null>(null)
  const [day, setDay] = useState(0)
  const seed = useRef(0)
  const streak = useRef(0)
  const turn = useRef(0)
  const tries = useRef(0)
  const locked = useRef(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  const play = useRef<GamePlayHandle | null>(null)

  const [countyData, setCountyData] = useState<typeof MAP_COUNTIES>()
  const [townData, setTownData] = useState<typeof MAP_TOWNS>()
  const [villageData, setVillageData] = useState<typeof MAP_VILLAGES>()
  const [zoom, setZoom] = useState(1)
  const [inView, setInView] = useState('')
  const [borders, setBorders] = useState<Borders>({})
  const onView = useCallback((k: number, list: string) => { setZoom(k); setInView(list) }, [])
  const loadBorders = useCallback((province: string) => {
    const load = BORDERS[`../../../data/mapgame/borders/${province}.json`]
    if (load) void load().then((shapes) => setBorders((all) => (all[province] ? all : { ...all, [province]: shapes }))).catch(() => {})
  }, [])

  // each list is its own small chunk, fetched when a game or the zoom first needs it
  const exploringNow = tab === 'explore'
  const customTypes = custom && 'questions' in custom ? custom.questions.map((q) => q.type) : []
  const wantCounties = tab === 'county' || tab === 'town' || tab === 'endless' || tab === 'mine' || customTypes.includes('county') || (exploringNow && zoom >= 2.5)
  const wantTowns = tab === 'town' || tab === 'endless' || customTypes.includes('town') || (exploringNow && zoom >= 4.5)
  const failed = () => setSay(LOAD_FAILED)
  useEffect(() => { void import('../../../data/mapgame/cities').then((m) => setCities(m.MAP_CITIES)).catch(failed) }, [])
  useEffect(() => { if (wantCounties) void import('../../../data/mapgame/counties').then((m) => setCountyData(m.MAP_COUNTIES)).catch(failed) }, [wantCounties])
  useEffect(() => { if (wantTowns) void import('../../../data/mapgame/towns').then((m) => setTownData(m.MAP_TOWNS)).catch(failed) }, [wantTowns])
  // only for the reader who asks for the villages
  const wantVillages = tab === 'village' || customTypes.includes('village')
  useEffect(() => { if (wantVillages) void import('../../../data/mapgame/villages').then((m) => setVillageData(m.MAP_VILLAGES)).catch(failed) }, [wantVillages])
  const villages = useMemo(() => (villageData ? villagePlaces(villageData) : NO_PLACES), [villageData])
  const big = useMemo(() => bigPlaces(cities), [cities])
  const counties = useMemo(() => (countyData ? countyPlaces(countyData) : NO_PLACES), [countyData])
  const towns = useMemo(() => (townData ? townPlaces(townData) : NO_PLACES), [townData])
  const free = useMemo(() => allPlaces(big, counties, towns), [big, counties, towns])
  useEffect(() => {
    logStep('mapgame', 'open')
    setSoundState(soundOn())
    setMine(mineStore.read())
    const today = tehranDaySeed()
    setDay(today)
    try { const [d, bits] = (localStorage.getItem(DAILY_KEY) ?? '').split(':'); if (Number(d) === today) setDailyDone(parseBits(bits, ROUNDS)) } catch { /* private mode */ }
    // a shared link opens on its own game: the endless one, the ten of the day, or a friend's ten questions
    const link = new URLSearchParams(location.search)
    const friend = parseSeed(link.get('c'))
    if (friend) { setCustom({ kind: 'friend', seed: friend, theirs: parseBits(link.get('r'), ROUNDS) }); setTab('custom'); logStep('mapgame', 'friend-open') }
    else if (link.get('m') === 'endless') setTab('endless')
    else if (link.get('m') === 'daily') setTab('daily')
  }, [])
  // the lines about a place are a chunk of their own, fetched after the first answer
  useEffect(() => { if (wantFacts) void import('../../../data/mapgame/facts').then(setFactData).catch(() => {}) }, [wantFacts])
  useEffect(() => () => clearTimeout(timer.current), [])

  const begin = (next: Tab, with_: Custom | null = null) => {
    clearTimeout(timer.current)
    setCustom(with_)
    setRows([]); setRecord(undefined); setFact(null); setShared(undefined)
    if (next === 'mine') { setMine(mineStore.read()); logStep('mapgame', 'mine') }
    play.current = null
    tries.current = 0
    streak.current = 0
    locked.current = false
    setTab(next)
    setAt(0); setScore(0); setMarks({}); setSay(''); setChosen(undefined)
    setHint(''); setQuip(''); setGhosts(new Set()); setFx(undefined)
    setRoundNo((n) => n + 1)
    setRound([])
    if (next === 'explore') logStep('mapgame', 'explore')
  }
  const slugs = useMemo(() => provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s]), [])
  useEffect(() => {
    const cityIds = cities.map((c) => c[0])
    if (tab === 'custom') {
      if (!custom) return
      if ('questions' in custom) {
        // the lists of every kind it asks must have arrived
        const have = { province: true, city: big.length > 0, county: counties.length > 0, town: towns.length > 0, village: villages.length > 0 }
        if (custom.questions.every((q) => have[q.type])) setRound(custom.questions)
      } else if (cityIds.length) { seed.current = custom.seed; setRound(seededRound(custom.seed, slugs, cityIds)) }
      return
    }
    if (tab === 'daily') { if (cityIds.length && day) { seed.current = day; setRound(seededRound(day, slugs, cityIds)) } return }
    if (!isKind(tab)) return
    const pool = tab === 'county' ? askable(counties) : tab === 'town' ? askable(towns) : tab === 'village' ? askable(villages) : cityIds
    if (!pool.length) return
    // a mixed round is drawn from a number, so a friend can be sent the same ten questions
    seed.current = tab === 'mix' ? 1 + Math.floor(Math.random() * (MAX_SEED - 1)) : 0
    const made = tab === 'mix' ? seededRound(seed.current, slugs, pool) : makeRound(tab, slugs, pool)
    if (fakes) seed.current = 0
    setRound(fakes ? withFakes(made, FAKE_PLACES, FAKES_IN_ROUND) : made)
  }, [tab, roundNo, cities, big, counties, towns, villages, slugs, fakes, custom, day])

  const target = round[at]
  const finished = round.length > 0 && at >= round.length
  const shownQ = target ?? round[round.length - 1]
  const kind = shownQ?.type ?? 'province'
  const list = kind === 'county' ? counties : kind === 'town' ? towns : kind === 'village' ? villages : big
  const find = (id?: string) => list.find((p) => p.id === id)
  /** a county, town or village question is asked inside one province, and only its dots are drawn */
  const focus = kind === 'county' || kind === 'town' || kind === 'village' ? find(shownQ?.slug)?.province : undefined
  const dots = useMemo(() => (focus ? list.filter((p) => p.province === focus) : list), [list, focus])
  // a county tapped on the map may be one with no dot of its own: its id ends with its name
  const nameOf = (q: Question) => q.fake ?? (q.type === 'province' ? provinceName(q.slug) : find(q.slug)?.name ?? q.slug.split(':').pop()!)
  /** where a province (its middle) or a dot lies */
  const spot = (q: Question): Pt | undefined => {
    if (q.type === 'province') { const s = PROVINCE_SHAPES[q.slug]; return s && { x: s.at[0], y: s.at[1] } }
    return find(q.slug)
  }
  const line = (kind: TeaseKind, facts: Parameters<typeof tease>[1]) => setQuip(tease(kind, facts, turn.current++))
  const wantBorders = focus ?? (tab === 'explore' && zoom >= 3 ? inView : '')
  useEffect(() => {
    // a border that fails to load leaves the dots, which answer on their own
    for (const province of wantBorders ? wantBorders.split(',') : []) loadBorders(province)
  }, [wantBorders, loadBorders])

  /** why this round is only practice for the public table: nothing for one of the six counted kinds played as it is */
  const practice = custom ? custom.kind : tab === 'daily' ? 'daily' : fakes ? 'fakes' : null
  const roundKind = custom ? custom.kind : tab
  const next = (points: number) => {
    const total = score + points
    const done: EndRow = { key: `${at}`, name: nameOf(target), right: points === 1, ...(target.fake ? {} : target.type === 'province' ? { province: target.slug } : { city: find(target.slug)?.slug }) }
    const all = [...rows, done]
    setRows(all)
    setMarks({}); setSay(''); setHint(''); setQuip(''); setFx(undefined)
    tries.current = 0
    locked.current = false
    setAt(at + 1)
    if (at + 1 >= round.length) {
      // a practice round is reported without a score, so the public table never counts it
      if (practice) play.current?.finish({ outcome: 'completed', movesCount: round.length, meta: { kind: roundKind, practice, right: total, ...(tab === 'daily' ? { day } : {}) } })
      else play.current?.finish({ outcome: 'completed', score: total, movesCount: round.length, meta: { kind: tab } })
      play.current = null
      logStep('mapgame', 'finish', { kind: roundKind, score: total, ...(practice ? { practice } : {}) })
      if (!practice && isKind(tab)) {
        const r = scored(mineStore.read(), tab, total)
        if (r.record) mineStore.write(r.mine)
        setRecord({ best: r.best, fresh: r.record }); setMine(r.mine)
      }
      // the first result of the day stands; a second go is only practice
      if (tab === 'daily' && !dailyDone) {
        const bits = all.map((r) => r.right)
        setDailyDone(bits)
        try { localStorage.setItem(DAILY_KEY, `${day}:${toBits(bits)}`) } catch { /* private mode */ }
      }
    }
  }
  const started = () => {
    if (play.current) return
    setWantFacts(true)
    play.current = startGamePlay({ gameId: 'mapgame', mode: 'solo', meta: { kind: roundKind, ...(practice ? { practice } : {}) } })
    logStep('mapgame', 'start', { kind: roundKind, ...(practice ? { practice } : {}) })
  }
  /** the line about the place just settled; it stays while the next question is asked */
  const tell = () => {
    if (!target || !factData) return
    const place = target.type === 'province' ? undefined : find(target.slug)
    setFact(factLine(target, target.type === 'province' ? provinceName(target.slug) : place?.centre ?? place?.name ?? '', place?.slug, factData))
  }
  const wait = (ms: number, points: number) => { locked.current = true; timer.current = setTimeout(() => next(points), ms) }
  const right = (at?: Pt) => {
    const point = tries.current === 0 ? 1 : 0
    streak.current = point ? streak.current + 1 : 0
    setScore(score + point)
    setSay('درست بود!')
    setHint('')
    if (at) setFx({ ...at, key: Date.now(), kind: 'right' })
    playTone('right', streak.current)
    if (target?.fake) line('fakeCaught', { name: target.fake })
    else if (point && isStreak(streak.current)) line('streak', { n: streak.current })
    else if (!point && turn.current % 2 === 0) line('secondTry', {})
    else setQuip('')
    // «ایرانِ من»: a province or a county found at the first tap is coloured, in any kind of round
    if (point && target && !target.fake && (target.type === 'province' || target.type === 'county')) { const m = found(mineStore.read(), target); mineStore.write(m); setMine(m) }
    tell()
    wait(900, point)
  }
  /** a wrong answer: the second one shows the right place, which then stays faintly marked for the round */
  const wrong = (said: string, at?: Pt) => {
    tries.current += 1
    streak.current = 0
    if (at) setFx({ ...at, key: Date.now(), kind: 'wrong' })
    setShake((n) => n + 1)
    playTone('wrong')
    if (tries.current < 2) { setSay(`${said} یک بار دیگر بزن.`); return false }
    setGhosts((g) => new Set(g).add(target!.slug))
    tell()
    wait(1800, 0)
    return true
  }
  /** «همچین جایی نداریم!» */
  const deny = () => {
    if (!target || finished || locked.current) return
    started()
    if (target.fake) { setMarks({}); right(); return }
    line('realDenied', { name: nameOf(target) })
    setHint('')
    if (wrong(`داریم! «${nameOf(target)}» روی نقشه هست.`)) {
      setMarks({ [target.slug]: 'right' })
      setSay(`«${nameOf(target)}» واقعی بود. پاسخ درست با رنگ سبز روشن شد.`)
    }
  }
  const answer = (slug: string, at?: Pt) => {
    if (!target || finished || locked.current) return
    started()
    const tapped = at ?? spot({ type: target.type, slug })
    if (target.fake) {
      // an invented name has no place: any tap is a miss, and one is enough
      tries.current = 2
      streak.current = 0
      setMarks({ [slug]: 'wrong' })
      setHint('')
      if (tapped) setFx({ ...tapped, key: Date.now(), kind: 'wrong' })
      setShake((n) => n + 1)
      playTone('wrong')
      line('fakeFooled', { name: target.fake })
      setSay(`«${target.fake}» ساختگی بود. همچین جایی نداریم!`)
      wait(1800, 0)
      return
    }
    if (slug === target.slug) { setMarks({ [slug]: 'right' }); right(tapped); return }
    const goal = spot(target)
    const miss = tapped && goal ? judgeMiss(tapped, { ...goal, d: target.type === 'province' ? PROVINCE_SHAPES[target.slug].d : undefined }) : null
    setHint(miss?.hint ?? '')
    if (miss?.kind) line(miss.kind, { name: nameOf(target), km: miss.km, dir: miss.dir })
    else setQuip('')
    const name = `${target.type === 'county' ? 'شهرستان ' : ''}${nameOf({ type: target.type, slug })}`
    if (wrong(`آن‌جا «${name}» است.`, tapped)) {
      setMarks({ [slug]: 'wrong', [target.slug]: 'right' })
      setSay(`آن‌جا «${name}» بود. پاسخ درست با رنگ سبز روشن شد.`)
    } else setMarks({ [slug]: 'wrong' })
  }
  /** a tap on the sea or across the border while a province is asked: no try is lost, the map only says so */
  const offMap = (at: Pt) => {
    if (!target || finished || locked.current) return
    const where = terrainAt(at.x, at.y)
    if (where !== 'land' && where !== 'desert') line(where, { name: nameOf(target) })
  }
  const toggleSound = () => { const on = !sound; setSound(on); setSoundState(on); if (on) playTone('news'); logStep('mapgame', 'sound', { on }) }
  const toggleFakes = () => { setFakes(!fakes); logStep('mapgame', 'fakes', { on: !fakes }); begin(tab) }

  const countyIds = useMemo<CountyIds>(() => {
    const out: Record<string, string[]> = {}
    for (const c of counties) (out[c.province] ??= []).push(c.id)
    return out
  }, [counties])
  /** «اشتباه‌هایم را جبران کنم»: the places missed in this round and their neighbours */
  const makeup = () => {
    const spots: Spots = {
      province: slugs.map((s) => ({ id: s, x: PROVINCE_SHAPES[s].at[0], y: PROVINCE_SHAPES[s].at[1], province: s })),
      city: big, county: counties, town: towns, village: villages,
    }
    const questions = makeupRound(round.filter((_, i) => rows[i] && !rows[i].right), spots, ROUNDS)
    if (!questions.length) { begin(tab, custom); return }
    logStep('mapgame', 'makeup', { n: questions.length })
    begin('custom', { kind: 'makeup', questions, back: custom && 'back' in custom ? custom.back : tab === 'custom' ? 'mix' : tab })
  }
  /** «این بخش را قوی کن»: the weakest part of the reader's own map */
  const strengthen = () => {
    const w = weakest(mineStore.read(), slugs, countyIds, ROUNDS, MIN_CHOICES)
    logStep('mapgame', 'strengthen', { kind: w.province ? 'county' : 'province' })
    begin('custom', { kind: 'weak', questions: w.questions, back: 'mine' })
  }
  const again = () => (custom && 'back' in custom ? begin(custom.back) : begin(tab, custom))
  const send = async (what: 'result' | 'invite', text: string, url: string) => {
    try {
      if (typeof navigator.share === 'function') await navigator.share({ title: 'نقشه‌بازی', text, url })
      else { await navigator.clipboard.writeText(`${text}\n${url}`); setShared(what) }
      logStep('mapgame', 'share', { what, kind: roundKind })
    } catch { /* dismissed or denied */ }
  }
  const results = rows.map((r) => r.right)
  const theirs = custom?.kind === 'friend' ? custom.theirs : null
  const goal = nearestGoal(mine, slugs, countyIds)
  const dailyBits = dailyDone ?? results

  const exploring = tab === 'explore'
  const endless = tab === 'endless'
  const mineTab = tab === 'mine'
  const apart = endless || mineTab
  const mode = exploring ? 'explore' : kind === 'province' ? 'province' : 'quiz'
  const picked = exploring ? free.find((p) => p.id === chosen) : undefined
  const asked = target && target.type !== 'province' ? find(target.slug) : undefined
  // an invented name is asked with the province only: the real place behind it stays unnamed
  const detail = target?.fake ? undefined : asked

  return (
    <div className="pl mg mx-auto max-w-6xl px-4 py-10">
      <header>
        <p className="pl-kicker">نقشه‌بازی</p>
        <h1 className="pl-h1">استان و شهر را پیدا کن</h1>
        <p className="pl-lede">{fa(ROUNDS)} پرسش: نام یک استان، شهرستان یا شهر را می‌بینی و باید آن را روی نقشه بزنی. دو بار اشتباه، پاسخ را نشان می‌دهیم.</p>
      </header>
      <div className="mg-stage">
      <div className="mg-side">
      <div className="mg-tabs" role="group" aria-label="نوع بازی">
        {TABS.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} data-new={NEW_TABS.includes(id) || undefined} onClick={() => begin(id)}>{label}</button>)}
      </div>
      <div className="mg-opts">
        <button type="button" className="mg-opt" aria-pressed={sound} onClick={toggleSound}>{sound ? 'صدا روشن است' : 'صدا خاموش است'}</button>
        {isKind(tab) && <button type="button" className="mg-opt" aria-pressed={fakes} onClick={toggleFakes}>مگه داریم؟</button>}
      </div>
      {fakes && isKind(tab) && <p className="mg-optnote">چند نام ساختگی هم می‌آید. اگر نامی ساختگی بود، دکمهٔ «همچین جایی نداریم!» را بزن. این دور تمرینی است و در تالار حساب نمی‌شود.</p>}
      {endless ? (
        <Suspense fallback={<p className="pl-target">…</p>}>
          <EndlessGame big={big} counties={counties} towns={towns} borders={borders} loadBorders={loadBorders} slot={slot} />
        </Suspense>
      ) : mineTab ? (
        <Suspense fallback={<p className="pl-target">…</p>}>
          <MineMap mine={mine} countyIds={countyIds} borders={borders} loadBorders={loadBorders} slot={slot} onStrengthen={strengthen} />
        </Suspense>
      ) : (<>
      <div className="mg-bar">
        {exploring ? (
          <p className="pl-target">روی یک شهر بزن. با بزرگ‌کردن نقشه، نام‌های بیشتری دیده می‌شود.</p>
        ) : finished ? (
          <RoundEnd
            title={custom ? CUSTOM_TITLE[custom.kind] : tab === 'daily' ? 'ده پرسش امروز' : 'پایان دور'}
            rows={rows} score={score} record={record} shared={shared}
            practice={practice === 'fakes' ? 'دور تمرینی بود.' : practice === 'daily' ? 'این بازی در تالار حساب نمی‌شود.' : practice ? 'دور تمرینی بود و در تالار حساب نمی‌شود.' : undefined}
            note={tab === 'daily' && dailyDone && toBits(dailyDone) !== toBits(results) ? `نتیجهٔ ثبت‌شدهٔ امروزت ${fa(dailyDone.filter(Boolean).length)} از ${fa(ROUNDS)} بود. این بار فقط تمرین بود.` : undefined}
            versus={theirs && results.length === theirs.length ? { ...compare(results, theirs), mine: results, theirs } : undefined}
            goal={goal ? (goal.kind === 'province' ? `فقط ${fa(goal.left)} استان تا کامل شدن نقشهٔ استان‌های تو` : `فقط ${fa(goal.left)} شهرستان تا کامل شدن ${provinceName(goal.province)}`) : undefined}
            onMakeup={makeup} onAgain={again}
            onShare={tab === 'daily' ? () => void send('result', `ده پرسش امروزِ نقشه‌بازی: ${fa(dailyBits.filter(Boolean).length)} از ${fa(ROUNDS)}\n${squares(dailyBits)}`, `${SITE_URL}/mapgame?m=daily`) : undefined}
            onInvite={seed.current ? () => void send('invite', `در نقشه‌بازی ${fa(score)} از ${fa(ROUNDS)} گرفتم. همین ده پرسش را تو هم بزن:`, `${SITE_URL}/mapgame?c=${seed.current}&r=${toBits(results)}`) : undefined}
          />
        ) : (
          <>
            <p className="pl-target" role="status" aria-live="polite">{target ? <>{target.type === 'province' ? 'استان' : target.type === 'county' ? 'شهرستان' : target.type === 'village' ? 'روستای' : 'شهر'} «<b>{nameOf(target)}</b>»{detail?.county && <> (مرکز: {detail.centre})</>}{detail?.rural && <> (دهستان {detail.rural})</>}{(target.type === 'county' || target.type === 'town' || target.type === 'village') && asked && <> در استان {provinceName(asked.province)}</>} کجاست؟</> : '…'}</p>
            {target && <p className="mg-count">{custom ? `${CUSTOM_TITLE[custom.kind]} · ` : tab === 'daily' ? 'ده پرسش امروز · ' : ''}پرسش {fa(at + 1)} از {fa(round.length)} · امتیاز {fa(score)}</p>}
            {theirs && at === 0 && <p className="mg-optnote">دوستت در همین ده پرسش {fa(theirs.filter(Boolean).length)} از {fa(ROUNDS)} گرفته است. ببین تو چند می‌گیری.</p>}
            {tab === 'daily' && dailyDone && at === 0 && <p className="mg-optnote">امروز را بازی کرده‌ای: {fa(dailyDone.filter(Boolean).length)} از {fa(ROUNDS)}. این بار فقط تمرین است.</p>}
            {target && (fakes || target.fake) && <button type="button" className="pl-btn mg-none" onClick={deny}>همچین جایی نداریم!</button>}
          </>
        )}
        <p className="mg-say" aria-live="polite">{say}</p>
        {!exploring && <p className="mg-hint" data-testid="mg-hint">{hint}</p>}
        {quip && !exploring && <p className="mg-tease" data-testid="mg-tease"><small>نقشهٔ بی‌رحم</small>{quip}</p>}
        {fact && !exploring && !finished && <p className="mg-fact" data-testid="mg-fact">{fact.text}</p>}
      </div>
      {picked && (
        <p className="mg-card" role="status">
          <b>{picked.name}</b> <span>{picked.county ? `مرکز شهرستان ${picked.county}، ` : ''}استان {provinceName(picked.province)}</span>
          {picked.slug && <Link to="/city/$slug" params={{ slug: picked.slug }} onClick={() => logStep('mapgame', 'city-open', { city: picked.slug! })}>صفحهٔ شهر ←</Link>}
        </p>
      )}
      </>)}
      </div>
      {apart && <div ref={setSlot} />}
      {!apart && (
        <IranMap places={exploring ? free : mode === 'province' ? NO_PLACES : dots} mode={mode} marks={marks} chosen={picked?.id} focus={focus} borders={borders} areas={kind === 'county' && !exploring} resetKey={roundNo * 100 + at}
          ghosts={exploring ? undefined : ghosts} fx={exploring ? undefined : fx} shake={exploring ? undefined : shake}
          onProvince={answer} onPlace={exploring ? setChosen : answer} onMiss={offMap} onView={onView}
          onCrowded={() => setSay('چند جا نزدیک هم‌اند. حالا دوباره بزن.')} />
      )}
      </div>
      <p className="pl-note">مرز استان‌ها: geoBoundaries (OpenStreetMap، ODbL). نام و جای شهرها و شهرستان‌ها: ویکی‌داده (CC0). مرز شهرستان‌ها: © مشارکت‌کنندگان OpenStreetMap (ODbL). چند شهرستان تازه که مرزشان هنوز آنجا نیست، فقط با نقطه نشان داده می‌شوند. شهرها و روستاها با نقطه‌اند. روستاها: روستاهای شناخته‌شده با جمعیت بیش از ۱۵۰۰ نفر، از ویکی‌داده.</p>
      <GameLeaderboard game="mapgame" />
    </div>
  )
}
