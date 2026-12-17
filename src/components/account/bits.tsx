/* Small shared pieces of the panel, the profile and the admin's reader page: the rank ring, the calendar of days
 * on the road, durations in Persian, and a list that loads its next page when its end comes into view. */
import { useCallback, useEffect, useRef, useState } from 'react'
import type { Standing } from '../../lib/standing'
import type { DayTally } from '../../lib/journeyTypes'
import { num } from '../comments/strings'
import './journey.css'

const n = (x: number) => num(x, 'fa')

/** «۴۰ ثانیه», «۱۲ دقیقه», «۳ ساعت و ۵ دقیقه» */
export function dur(ms: number): string {
  const s = Math.round(ms / 1000)
  if (s < 60) return `${n(s)} ثانیه`
  const m = Math.round(s / 60)
  if (m < 60) return `${n(m)} دقیقه`
  const h = Math.floor(m / 60), r = m % 60
  return r ? `${n(h)} ساعت و ${n(r)} دقیقه` : `${n(h)} ساعت`
}
/** short form for tables: «۴۰ث», «۱۲د», «۳س ۵د» */
export function durShort(ms: number): string {
  const s = Math.round(ms / 1000)
  if (s < 60) return `${n(s)} ث`
  const m = Math.round(s / 60)
  if (m < 60) return `${n(m)} د`
  return `${n(Math.floor(m / 60))} س ${n(m % 60)} د`
}

export function RankRing({ level, title, progress, points, size = 132 }: { level: number; title: string; progress: number; points: number; size?: number }) {
  const r = 52, c = 2 * Math.PI * r
  return (
    <div className="ih-j-ring" style={{ inlineSize: size, blockSize: size }} role="img" aria-label={`پایهٔ ${n(level)}: ${title}، ${n(points)} امتیاز`}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><linearGradient id="ih-j-gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#f2d68b" /><stop offset="1" stopColor="#2ec4b6" /></linearGradient></defs>
        <circle cx="60" cy="60" r={r} className="ih-j-ring-track" />
        <circle cx="60" cy="60" r={r} className="ih-j-ring-fill" strokeDasharray={c} strokeDashoffset={c * (1 - Math.min(100, Math.max(2, progress)) / 100)} transform="rotate(-90 60 60)" />
      </svg>
      <span className="ih-j-ring-in"><b>{n(points)}</b><span>امتیاز</span><i>{title}</i></span>
    </div>
  )
}

export function StandingLines({ standing }: { standing: Standing }) {
  const shown = standing.lines.filter((l) => l.count > 0)
  return (
    <table className="ih-j-lines">
      <caption className="sr-only">امتیازها از کجا آمده‌اند</caption>
      <thead><tr><th scope="col">کار</th><th scope="col">شمار</th><th scope="col">هر یک</th><th scope="col">امتیاز</th></tr></thead>
      <tbody>
        {(shown.length ? shown : standing.lines.slice(0, 4)).map((l) => (
          <tr key={l.key}><th scope="row"><span>{l.label}</span><small>{l.hint}</small></th><td>{n(l.count)}</td><td>×{n(l.each)}</td><td><b>{n(l.points)}</b></td></tr>
        ))}
      </tbody>
      <tfoot><tr><th scope="row" colSpan={3}>جمع</th><td><b>{n(standing.points)}</b></td></tr></tfoot>
    </table>
  )
}

const DAY = 86_400_000
const tehranToday = () => new Date(Date.now() + 12_600_000).toISOString().slice(0, 10)
const faDay = (day: string) => new Intl.DateTimeFormat('fa-IR', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${day}T12:00:00Z`))

/** Seventeen weeks of days, oldest on the right-hand start (RTL), today last. A darker cell is a busier day. */
export function Heatmap({ days, weeks = 17 }: { days: DayTally[]; weeks?: number }) {
  const by = new Map(days.map((d) => [d.day, d]))
  const today = tehranToday()
  const end = Date.parse(`${today}T00:00:00Z`)
  // weeks begin on Saturday: getUTCDay() 6 is Saturday
  const dow = (new Date(end).getUTCDay() + 1) % 7
  const total = (weeks - 1) * 7 + dow + 1
  const cells = Array.from({ length: total }, (_, i) => {
    const day = new Date(end - (total - 1 - i) * DAY).toISOString().slice(0, 10)
    const d = by.get(day)
    const level = !d ? 0 : d.views >= 12 ? 4 : d.views >= 6 ? 3 : d.views >= 3 ? 2 : 1
    return { day, level, label: d ? `${faDay(day)}: ${n(d.views)} صفحه، ${dur(d.ms)}` : `${faDay(day)}: بدون بازدید` }
  })
  return (
    <div className="ih-j-heat-wrap">
      <ol className="ih-j-heat" aria-label="روزهای همراهی در هفده هفتهٔ گذشته">
        {cells.map((c) => <li key={c.day} data-l={c.level} title={c.label}><span className="sr-only">{c.label}</span></li>)}
      </ol>
      <p className="ih-j-heat-key" aria-hidden="true"><span>کمتر</span><i data-l="0" /><i data-l="1" /><i data-l="2" /><i data-l="3" /><i data-l="4" /><span>بیشتر</span></p>
    </div>
  )
}

/** A list that grows: `load(cursor)` returns one page and the cursor of the next (null at the end). */
export function useInfinite<T, C>(load: (cursor: C | undefined) => Promise<{ items: T[]; next: C | null } | null>, key: string) {
  const [items, setItems] = useState<T[]>([])
  const [next, setNext] = useState<C | null>(null)
  const [state, setState] = useState<'loading' | 'ready' | 'more' | 'error'>('loading')
  const gen = useRef(0)
  const sentinel = useRef<HTMLDivElement>(null)
  const fn = useRef(load)
  fn.current = load
  const run = useCallback(async (cursor?: C) => {
    const mine = ++gen.current
    setState(cursor === undefined ? 'loading' : 'more')
    const r = await fn.current(cursor).catch(() => null)
    if (mine !== gen.current) return
    if (!r) { setState('error'); return }
    setItems((old) => (cursor === undefined ? r.items : [...old, ...r.items]))
    setNext(r.next); setState('ready')
  }, [])
  useEffect(() => { setItems([]); setNext(null); void run() }, [key, run])
  useEffect(() => {
    const el = sentinel.current
    if (!el || next == null || state !== 'ready' || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver((e) => { if (e[0]?.isIntersecting) void run(next) }, { rootMargin: '500px' })
    io.observe(el)
    return () => io.disconnect()
  }, [next, state, run])
  return { items, setItems, next, state, more: () => { if (next != null) void run(next) }, reload: () => void run(), sentinel }
}

export function More({ list }: { list: { next: unknown; state: string; more: () => void; sentinel: React.RefObject<HTMLDivElement | null> } }) {
  if (list.next == null) return null
  return <div ref={list.sentinel} className="ih-j-more"><button type="button" className="ih-c-btn" disabled={list.state === 'more'} onClick={list.more}>{list.state === 'more' ? 'در حال آوردن…' : 'بیشتر'}</button></div>
}
