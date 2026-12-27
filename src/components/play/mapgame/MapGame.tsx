import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { provinces } from '../../../data/provinces'
import { PROVINCE_SHAPES } from '../../../data/provinces/map'
import type { MapCity } from '../../../data/mapgame/cities'
import { fa } from '../../../lib/format'
import { logStep } from '../../../lib/featureSteps'
import { startGamePlay, type GamePlayHandle } from '../../../lib/games/track'
import { ROUNDS, makeRound, type Question, type RoundKind } from '../../../lib/mapgame/round'
import { GameLeaderboard } from '../../games/GameLeaderboard'
import { IranMap, type Mark } from './IranMap'
import '../play.css'
import './mapgame.css'

type Tab = RoundKind | 'explore'
const TABS: [Tab, string][] = [['mix', 'آمیخته'], ['province', 'استان‌ها'], ['city', 'شهرها'], ['explore', 'گشت روی نقشه']]
const NO_CITIES: readonly MapCity[] = []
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

  // the city list is its own small chunk
  useEffect(() => { void import('../../../data/mapgame/cities').then((m) => setCities(m.MAP_CITIES)).catch(() => setSay('فهرست شهرها بار نشد. صفحه را دوباره باز کن.')) }, [])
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
    if (next === 'explore') { setRound([]); logStep('mapgame', 'explore') }
  }
  const slugs = useMemo(() => provinces.map((p) => p.slug).filter((s) => PROVINCE_SHAPES[s]), [])
  useEffect(() => {
    if (tab !== 'explore' && cities.length) setRound(makeRound(tab, slugs, cities.map((c) => c[0])))
  }, [tab, roundNo, cities, slugs])

  const target = round[at]
  const finished = round.length > 0 && at >= round.length
  const city = (slug?: string) => cities.find((c) => c[0] === slug)
  const nameOf = (q: Question) => (q.type === 'city' ? city(q.slug)?.[1] ?? q.slug : provinceName(q.slug))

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
    const wrong = nameOf({ type: target.type, slug })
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
  const mode = exploring ? 'explore' : (target ?? round[round.length - 1])?.type ?? 'province'
  const picked = exploring ? city(chosen) : undefined
  return (
    <div className="pl mg mx-auto max-w-6xl px-4 py-10">
      <header>
        <p className="pl-kicker">نقشه‌بازی</p>
        <h1 className="pl-h1">استان و شهر را پیدا کن</h1>
        <p className="pl-lede">{fa(ROUNDS)} پرسش: نام یک استان یا شهر را می‌بینی و باید آن را روی نقشه بزنی. دو بار اشتباه، پاسخ را نشان می‌دهیم.</p>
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
            <p className="pl-target" role="status" aria-live="polite">{target ? <>{target.type === 'city' ? 'شهر' : 'استان'} «<b>{nameOf(target)}</b>» کجاست؟</> : '…'}</p>
            {target && <p className="mg-count">پرسش {fa(at + 1)} از {fa(ROUNDS)} · امتیاز {fa(score)}</p>}
          </>
        )}
        <p className="mg-say" aria-live="polite">{say}</p>
      </div>
      {picked && (
        <p className="mg-card" role="status">
          <b>{picked[1]}</b> <span>استان {provinceName(picked[2])}</span>
          <Link to="/city/$slug" params={{ slug: picked[0] }} onClick={() => logStep('mapgame', 'city-open', { city: picked[0] })}>صفحهٔ شهر ←</Link>
        </p>
      )}
      </div>
      <IranMap cities={mode === 'province' ? NO_CITIES : cities} mode={mode} marks={marks} chosen={picked?.[0]} resetKey={roundNo * 100 + at}
        onProvince={answer} onCity={exploring ? (s) => setChosen(s) : answer}
        onCrowded={() => setSay('چند شهر نزدیک هم‌اند. حالا دوباره بزن.')} />
      </div>
      <p className="pl-note">مرز استان‌ها: geoBoundaries (OpenStreetMap، ODbL). نام و جای شهرها: ویکی‌داده (CC0). {cities.length > 0 && `${fa(cities.length)} شهر: مرکز همهٔ استان‌ها و شهرهای پرجمعیت.`}</p>
      <GameLeaderboard game="mapgame" />
    </div>
  )
}
