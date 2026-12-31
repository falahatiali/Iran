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
import { startGamePlay, type GamePlayHandle } from '../../../lib/games/track'
import { allPlaces, askable, bigPlaces, countyPlaces, townPlaces, villagePlaces, type Place } from '../../../lib/mapgame/places'
import { ROUNDS, makeRound, withFakes, type Question, type RoundKind } from '../../../lib/mapgame/round'
import { playTone, setSound, soundOn } from '../../../lib/mapgame/sound'
import { isStreak, judgeMiss, tease, type TeaseKind } from '../../../lib/mapgame/tease'
import { terrainAt } from '../../../lib/mapgame/where'
import { GameLeaderboard } from '../../games/GameLeaderboard'
import { IranMap, type Borders, type Fx, type Mark, type Pt } from './IranMap'
import '../play.css'
import './mapgame.css'

type Tab = RoundKind | 'endless' | 'explore'
const TABS: [Tab, string][] = [['mix', 'آمیخته'], ['province', 'استان‌ها'], ['city', 'شهرهای بزرگ'], ['county', 'شهرستان‌ها'], ['town', 'شهرهای کوچک'], ['village', 'روستاها (چالش بیشتر)'], ['endless', 'ایرانِ بی‌پایان'], ['explore', 'گشت روی نقشه']]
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
  const wantCounties = tab === 'county' || tab === 'town' || tab === 'endless' || (exploringNow && zoom >= 2.5)
  const wantTowns = tab === 'town' || tab === 'endless' || (exploringNow && zoom >= 4.5)
  const failed = () => setSay(LOAD_FAILED)
  useEffect(() => { void import('../../../data/mapgame/cities').then((m) => setCities(m.MAP_CITIES)).catch(failed) }, [])
  useEffect(() => { if (wantCounties) void import('../../../data/mapgame/counties').then((m) => setCountyData(m.MAP_COUNTIES)).catch(failed) }, [wantCounties])
  useEffect(() => { if (wantTowns) void import('../../../data/mapgame/towns').then((m) => setTownData(m.MAP_TOWNS)).catch(failed) }, [wantTowns])
  // only for the reader who asks for the villages
  const wantVillages = tab === 'village'
  useEffect(() => { if (wantVillages) void import('../../../data/mapgame/villages').then((m) => setVillageData(m.MAP_VILLAGES)).catch(failed) }, [wantVillages])
  const villages = useMemo(() => (villageData ? villagePlaces(villageData) : NO_PLACES), [villageData])
  const big = useMemo(() => bigPlaces(cities), [cities])
  const counties = useMemo(() => (countyData ? countyPlaces(countyData) : NO_PLACES), [countyData])
  const towns = useMemo(() => (townData ? townPlaces(townData) : NO_PLACES), [townData])
  const free = useMemo(() => allPlaces(big, counties, towns), [big, counties, towns])
  useEffect(() => {
    logStep('mapgame', 'open')
    setSoundState(soundOn())
    // a shared result of the endless game opens on it
    if (new URLSearchParams(location.search).get('m') === 'endless') setTab('endless')
  }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const begin = (next: Tab) => {
    clearTimeout(timer.current)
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
    if (tab === 'explore' || tab === 'endless') return
    const pool = tab === 'county' ? askable(counties) : tab === 'town' ? askable(towns) : tab === 'village' ? askable(villages) : cities.map((c) => c[0])
    if (!pool.length) return
    const made = makeRound(tab, slugs, pool)
    setRound(fakes ? withFakes(made, FAKE_PLACES, FAKES_IN_ROUND) : made)
  }, [tab, roundNo, cities, counties, towns, villages, slugs, fakes])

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

  const next = (points: number) => {
    const total = score + points
    setMarks({}); setSay(''); setHint(''); setQuip(''); setFx(undefined)
    tries.current = 0
    locked.current = false
    setAt(at + 1)
    if (at + 1 >= round.length) {
      // a round with invented names is practice: it is reported without a score, so the public table never counts it
      if (fakes) play.current?.finish({ outcome: 'completed', movesCount: round.length, meta: { kind: tab, practice: 'fakes', right: total } })
      else play.current?.finish({ outcome: 'completed', score: total, movesCount: round.length, meta: { kind: tab } })
      play.current = null
      logStep('mapgame', 'finish', { kind: tab, score: total, ...(fakes ? { practice: 'fakes' } : {}) })
    }
  }
  const started = () => {
    if (play.current) return
    play.current = startGamePlay({ gameId: 'mapgame', mode: 'solo', meta: { kind: tab, ...(fakes ? { practice: 'fakes' } : {}) } })
    logStep('mapgame', 'start', { kind: tab, ...(fakes ? { practice: 'fakes' } : {}) })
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

  const exploring = tab === 'explore'
  const endless = tab === 'endless'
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
        {TABS.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} data-new={id === 'endless' || undefined} onClick={() => begin(id)}>{label}</button>)}
      </div>
      <div className="mg-opts">
        <button type="button" className="mg-opt" aria-pressed={sound} onClick={toggleSound}>{sound ? 'صدا روشن است' : 'صدا خاموش است'}</button>
        {!exploring && !endless && <button type="button" className="mg-opt" aria-pressed={fakes} onClick={toggleFakes}>مگه داریم؟</button>}
      </div>
      {fakes && !exploring && !endless && <p className="mg-optnote">چند نام ساختگی هم می‌آید. اگر نامی ساختگی بود، دکمهٔ «همچین جایی نداریم!» را بزن. این دور تمرینی است و در تالار حساب نمی‌شود.</p>}
      {endless ? (
        <Suspense fallback={<p className="pl-target">…</p>}>
          <EndlessGame big={big} counties={counties} towns={towns} borders={borders} loadBorders={loadBorders} slot={slot} />
        </Suspense>
      ) : (<>
      <div className="mg-bar">
        {exploring ? (
          <p className="pl-target">روی یک شهر بزن. با بزرگ‌کردن نقشه، نام‌های بیشتری دیده می‌شود.</p>
        ) : finished ? (
          <div className="pl-result" role="status"><b>{fa(score)} از {fa(ROUNDS)}.</b> {fakes && <span>دور تمرینی بود. </span>}<button type="button" className="pl-btn" onClick={() => begin(tab)}>دوباره</button></div>
        ) : (
          <>
            <p className="pl-target" role="status" aria-live="polite">{target ? <>{target.type === 'province' ? 'استان' : target.type === 'county' ? 'شهرستان' : target.type === 'village' ? 'روستای' : 'شهر'} «<b>{nameOf(target)}</b>»{detail?.county && <> (مرکز: {detail.centre})</>}{detail?.rural && <> (دهستان {detail.rural})</>}{(target.type === 'county' || target.type === 'town' || target.type === 'village') && asked && <> در استان {provinceName(asked.province)}</>} کجاست؟</> : '…'}</p>
            {target && <p className="mg-count">پرسش {fa(at + 1)} از {fa(ROUNDS)} · امتیاز {fa(score)}</p>}
            {fakes && target && <button type="button" className="pl-btn mg-none" onClick={deny}>همچین جایی نداریم!</button>}
          </>
        )}
        <p className="mg-say" aria-live="polite">{say}</p>
        {!exploring && <p className="mg-hint" data-testid="mg-hint">{hint}</p>}
        {quip && !exploring && <p className="mg-tease" data-testid="mg-tease"><small>نقشهٔ بی‌رحم</small>{quip}</p>}
      </div>
      {picked && (
        <p className="mg-card" role="status">
          <b>{picked.name}</b> <span>{picked.county ? `مرکز شهرستان ${picked.county}، ` : ''}استان {provinceName(picked.province)}</span>
          {picked.slug && <Link to="/city/$slug" params={{ slug: picked.slug }} onClick={() => logStep('mapgame', 'city-open', { city: picked.slug! })}>صفحهٔ شهر ←</Link>}
        </p>
      )}
      </>)}
      </div>
      {endless && <div ref={setSlot} />}
      {!endless && (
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
