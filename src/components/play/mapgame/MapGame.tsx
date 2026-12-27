import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { provinces } from '../../../data/provinces'
import { PROVINCE_SHAPES } from '../../../data/provinces/map'
import type { MapCity } from '../../../data/mapgame/cities'
import type { MAP_COUNTIES } from '../../../data/mapgame/counties'
import type { MAP_TOWNS } from '../../../data/mapgame/towns'
import type { MAP_VILLAGES } from '../../../data/mapgame/villages'
import { fa } from '../../../lib/format'
import { logStep } from '../../../lib/featureSteps'
import { startGamePlay, type GamePlayHandle } from '../../../lib/games/track'
import { allPlaces, askable, bigPlaces, countyPlaces, townPlaces, villagePlaces, type Place } from '../../../lib/mapgame/places'
import { ROUNDS, makeRound, type Question, type RoundKind } from '../../../lib/mapgame/round'
import { GameLeaderboard } from '../../games/GameLeaderboard'
import { IranMap, type Borders, type Mark } from './IranMap'
import '../play.css'
import './mapgame.css'

type Tab = RoundKind | 'explore'
const TABS: [Tab, string][] = [['mix', 'آمیخته'], ['province', 'استان‌ها'], ['city', 'شهرهای بزرگ'], ['county', 'شهرستان‌ها'], ['town', 'شهرهای کوچک'], ['village', 'روستاها (چالش بیشتر)'], ['explore', 'گشت روی نقشه']]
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

  // each list is its own small chunk, fetched when a game or the zoom first needs it
  const exploringNow = tab === 'explore'
  const wantCounties = tab === 'county' || tab === 'town' || (exploringNow && zoom >= 2.5)
  const wantTowns = tab === 'town' || (exploringNow && zoom >= 4.5)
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
  useEffect(() => { logStep('mapgame', 'open') }, [])
  useEffect(() => () => clearTimeout(timer.current), [])

  const begin = (next: Tab) => {
    clearTimeout(timer.current)
    play.current = null
    tries.current = 0
    locked.current = false
    setTab(next)
    setAt(0); setScore(0); setMarks({}); setSay(''); setChosen(undefined)
    setRoundNo((n) => n + 1)
    setRound([])
    if (next === 'explore') logStep('mapgame', 'explore')
  }
  const slugs = useMemo(() => provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s]), [])
  useEffect(() => {
    if (tab === 'explore') return
    const pool = tab === 'county' ? askable(counties) : tab === 'town' ? askable(towns) : tab === 'village' ? askable(villages) : cities.map((c) => c[0])
    if (pool.length) setRound(makeRound(tab, slugs, pool))
  }, [tab, roundNo, cities, counties, towns, villages, slugs])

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
  const nameOf = (q: Question) => (q.type === 'province' ? provinceName(q.slug) : find(q.slug)?.name ?? q.slug.split(':').pop()!)
  const wantBorders = focus ?? (tab === 'explore' && zoom >= 3 ? inView : '')
  useEffect(() => {
    for (const province of wantBorders ? wantBorders.split(',') : []) {
      const load = BORDERS[`../../../data/mapgame/borders/${province}.json`]
      // a border that fails to load leaves the dots, which answer on their own
      if (load) void load().then((shapes) => setBorders((all) => (all[province] ? all : { ...all, [province]: shapes }))).catch(() => {})
    }
  }, [wantBorders])

  const next = (points: number) => {
    const total = score + points
    setMarks({}); setSay('')
    tries.current = 0
    locked.current = false
    setAt(at + 1)
    if (at + 1 >= round.length) {
      play.current?.finish({ outcome: 'completed', score: total, movesCount: round.length, meta: { kind: tab } })
      play.current = null
      logStep('mapgame', 'finish', { kind: tab, score: total })
    }
  }
  const answer = (slug: string) => {
    if (!target || finished || locked.current) return
    if (!play.current) {
      play.current = startGamePlay({ gameId: 'mapgame', mode: 'solo', meta: { kind: tab } })
      logStep('mapgame', 'start', { kind: tab })
    }
    const wait = (ms: number, points: number) => { locked.current = true; timer.current = setTimeout(() => next(points), ms) }
    if (slug === target.slug) {
      const point = tries.current === 0 ? 1 : 0
      setScore(score + point)
      setMarks({ [slug]: 'right' })
      setSay('درست بود!')
      wait(900, point)
      return
    }
    tries.current += 1
    const wrong = `${target.type === 'county' ? 'شهرستان ' : ''}${nameOf({ type: target.type, slug })}`
    if (tries.current >= 2) {
      setMarks({ [slug]: 'wrong', [target.slug]: 'right' })
      setSay(`آن‌جا «${wrong}» بود. پاسخ درست با رنگ سبز روشن شد.`)
      wait(1800, 0)
    } else {
      setMarks({ [slug]: 'wrong' })
      setSay(`آن‌جا «${wrong}» است. یک بار دیگر بزن.`)
    }
  }

  const exploring = tab === 'explore'
  const mode = exploring ? 'explore' : kind === 'province' ? 'province' : 'quiz'
  const picked = exploring ? free.find((p) => p.id === chosen) : undefined
  const asked = target && target.type !== 'province' ? find(target.slug) : undefined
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
        {TABS.map(([id, label]) => <button key={id} type="button" aria-pressed={tab === id} onClick={() => begin(id)}>{label}</button>)}
      </div>
      <div className="mg-bar">
        {exploring ? (
          <p className="pl-target">روی یک شهر بزن. با بزرگ‌کردن نقشه، نام‌های بیشتری دیده می‌شود.</p>
        ) : finished ? (
          <div className="pl-result" role="status"><b>{fa(score)} از {fa(ROUNDS)}.</b> <button type="button" className="pl-btn" onClick={() => begin(tab)}>دوباره</button></div>
        ) : (
          <>
            <p className="pl-target" role="status" aria-live="polite">{target ? <>{target.type === 'province' ? 'استان' : target.type === 'county' ? 'شهرستان' : target.type === 'village' ? 'روستای' : 'شهر'} «<b>{nameOf(target)}</b>»{asked?.county && <> (مرکز: {asked.centre})</>}{asked?.rural && <> (دهستان {asked.rural})</>}{(target.type === 'county' || target.type === 'town' || target.type === 'village') && asked && <> در استان {provinceName(asked.province)}</>} کجاست؟</> : '…'}</p>
            {target && <p className="mg-count">پرسش {fa(at + 1)} از {fa(ROUNDS)} · امتیاز {fa(score)}</p>}
          </>
        )}
        <p className="mg-say" aria-live="polite">{say}</p>
      </div>
      {picked && (
        <p className="mg-card" role="status">
          <b>{picked.name}</b> <span>{picked.county ? `مرکز شهرستان ${picked.county}، ` : ''}استان {provinceName(picked.province)}</span>
          {picked.slug && <Link to="/city/$slug" params={{ slug: picked.slug }} onClick={() => logStep('mapgame', 'city-open', { city: picked.slug! })}>صفحهٔ شهر ←</Link>}
        </p>
      )}
      </div>
      <IranMap places={exploring ? free : mode === 'province' ? NO_PLACES : dots} mode={mode} marks={marks} chosen={picked?.id} focus={focus} borders={borders} areas={kind === 'county' && !exploring} resetKey={roundNo * 100 + at}
        onProvince={answer} onPlace={exploring ? setChosen : answer} onView={onView}
        onCrowded={() => setSay('چند جا نزدیک هم‌اند. حالا دوباره بزن.')} />
      </div>
      <p className="pl-note">مرز استان‌ها: geoBoundaries (OpenStreetMap، ODbL). نام و جای شهرها و شهرستان‌ها: ویکی‌داده (CC0). مرز شهرستان‌ها: © مشارکت‌کنندگان OpenStreetMap (ODbL). چند شهرستان تازه که مرزشان هنوز آنجا نیست، فقط با نقطه نشان داده می‌شوند. شهرها و روستاها با نقطه‌اند. روستاها: روستاهای شناخته‌شده با جمعیت بیش از ۱۵۰۰ نفر، از ویکی‌داده.</p>
      <GameLeaderboard game="mapgame" />
    </div>
  )
}
