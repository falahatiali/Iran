/* «کجای ایران؟»: the outline of one province a day and five guesses. Each miss says how far and which way, and
 * opens one more hint; at the end the map shows where it was. The rules are lib/where/model.ts; the guesses of each
 * day stay in this browser. Steps go to the step log as `where-iran`. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { provinces } from '../../data/provinces'
import { PROVINCE_MAP, PROVINCE_SHAPES } from '../../data/provinces/map'
import { dayNumber, fromDayNumber, isoDate, tehranToday } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import {
  cleanStore, codeTones, codeWon, DIRECTIONS, guessesOf, hintsFor, isOver, isWon, outlineBox, resultCode, scoreLabel, statsOf, TONE_NAME,
  whereAnswer, whereDateLabel, WHERE_FIRST, whereDay, whereFileName, whereImagePath, wherePagePath, whereProvince, WHERE_SIZES, WHERE_STORE, whereText, WHERE_TRIES,
  type Guess, type WhereSize, type WhereStore,
} from '../../lib/where/model'
import { ShareCard } from '../share/ShareCard'
import './where.css'

const SORTED = [...provinces].sort((a, b) => a.name.localeCompare(b.name, 'fa'))
const plain = (s: string) => s.replace(/[‌\s]/g, '').replace(/ي/g, 'ی').replace(/ك/g, 'ک')

function readStore(): WhereStore {
  try { return cleanStore(JSON.parse(localStorage.getItem(WHERE_STORE) ?? '{}')) } catch { return {} }
}
function writeStore(s: WhereStore) {
  try { localStorage.setItem(WHERE_STORE, JSON.stringify(s)) } catch { /* storage is off */ }
}
/** milliseconds to the next midnight in Tehran (UTC+3:30) */
const untilNext = (now: number) => { const off = 3.5 * 3600_000, day = 86_400_000; return Math.ceil((now + off) / day) * day - off - now }
const clock = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); const p = (n: number) => fa(String(n).padStart(2, '0')); return `${p(Math.floor(s / 3600))}:${p(Math.floor((s % 3600) / 60))}:${p(s % 60)}` }

function Squares({ tones }: { tones: readonly string[] }) {
  return (
    <span className="wh-squares" aria-hidden="true">
      {Array.from({ length: WHERE_TRIES }, (_, i) => <i key={i} data-tone={tones[i] ?? ''} />)}
    </span>
  )
}

function Row({ g, n }: { g: Guess | undefined; n: number }) {
  if (!g) return <li className="wh-row is-empty" aria-label={`حدس ${fa(n)}: هنوز نزده‌ای`}><span className="wh-n">{fa(n)}</span></li>
  const name = whereProvince(g.slug).name
  return (
    <li className="wh-row" data-tone={g.tone}>
      <span className="wh-n">{fa(n)}</span>
      <span className="wh-name">{name}</span>
      {g.tone === 'g'
        ? <span className="wh-right">درست بود</span>
        : <>
            <span className="wh-km">{fa(g.km)} کیلومتر</span>
            <span className="wh-dir" title={`به سمت ${DIRECTIONS[g.dir]}`}><b style={{ transform: `rotate(${g.dir * 45}deg)` }} aria-hidden="true">↑</b><span className="wh-sr">به سمت {DIRECTIONS[g.dir]}، {TONE_NAME[g.tone]}</span></span>
          </>}
    </li>
  )
}

/** The whole map at the end: the answer in gold, each miss in the colour of its square. */
function Reveal({ answer, guesses }: { answer: string; guesses: readonly Guess[] }) {
  const tone = new Map(guesses.map((g) => [g.slug, g.tone]))
  return (
    <svg className="wh-map" viewBox={`0 0 ${PROVINCE_MAP.width} ${PROVINCE_MAP.height}`} role="img" aria-label={`نقشهٔ ایران؛ ${whereProvince(answer).name} پررنگ شده است`}>
      {provinces.map((p) => <path key={p.slug} d={PROVINCE_SHAPES[p.slug].d} data-tone={p.slug === answer ? 'answer' : tone.get(p.slug) ?? ''} />)}
    </svg>
  )
}

export function WherePage({ day: fixed, invited }: { day?: string; invited?: string }) {
  const [today, setToday] = useState('')
  const [store, setStore] = useState<WhereStore | null>(null)
  const [filter, setFilter] = useState('')
  const [left, setLeft] = useState(0)
  const opened = useRef(false)
  const status = useRef<HTMLParagraphElement>(null)

  // (a clock before the first puzzle gets the first puzzle)
  useEffect(() => { const now = isoDate(tehranToday()); setToday(now < WHERE_FIRST ? WHERE_FIRST : now); setStore(readStore()) }, [])
  const iso = fixed ?? today
  const day = iso ? whereDay(iso) : null
  const future = !!day && !!today && iso > today
  const answer = day ? whereAnswer(day.n) : ''
  const guesses = useMemo(() => (day && store ? guessesOf(day.iso, store[day.iso] ?? []) : []), [day?.iso, store]) // eslint-disable-line react-hooks/exhaustive-deps
  const over = isOver(guesses), won = isWon(guesses)
  const isToday = iso === today
  const friend = invited ? codeTones(invited) : null

  useEffect(() => {
    if (!day || !store || !today || opened.current) return
    opened.current = true
    step('where-iran', 'open', { n: day.n, day: isToday ? 'today' : future ? 'future' : 'past', state: over ? 'done' : guesses.length ? 'resumed' : 'new', invited: !!friend })
  }, [day, store, today]) // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!over || !isToday) return
    const tick = () => setLeft(untilNext(Date.now()))
    tick()
    const t = setInterval(tick, 1000)
    return () => clearInterval(t)
  }, [over, isToday])

  const guess = (slug: string) => {
    if (!day || !store || over || future || guesses.some((g) => g.slug === slug)) return
    const next = { ...store, [day.iso]: [...guesses.map((g) => g.slug), slug] }
    const now = guessesOf(day.iso, next[day.iso])
    const g = now[now.length - 1]
    setStore(next); writeStore(next); setFilter('')
    step('where-iran', 'guess', { n: day.n, try: now.length, tone: g.tone, km: g.km })
    if (isOver(now)) step('where-iran', 'finish', { n: day.n, won: isWon(now), tries: now.length, day: isToday ? 'today' : 'past' })
    requestAnimationFrame(() => status.current?.focus())
  }

  if (fixed && !whereDay(fixed)) return null
  if (!day || !store) return <div className="wh-root"><header className="wh-hero"><p className="wh-kicker">بازی روزانه</p><h1>کجای ایران؟</h1></header><p className="wh-wait" role="status">در حال آوردن معمای امروز…</p></div>

  const code = resultCode(guesses)
  const hints = hintsFor(answer, over ? 4 : guesses.length)
  const p = whereProvince(answer)
  const q = plain(filter)
  const shown = SORTED.filter((x) => !q || plain(x.name).includes(q) || plain(x.capital).includes(q))
  const stats = statsOf(store, today)
  const todayN = whereDay(today)?.n ?? day.n
  const recent = Array.from({ length: Math.min(7, todayN) }, (_, i) => isoDate(fromDayNumber(dayNumber(whereDay(today)!.ymd) - i))).filter((d) => d !== day.iso)

  return (
    <div className="wh-root">
      <header className="wh-hero">
        <p className="wh-kicker">بازی روزانه</p>
        <h1>کجای ایران؟</h1>
        <p className="wh-date">{whereDateLabel(day.ymd)} · شمارهٔ {fa(day.n)}{!isToday && !future && <em> (معمای روزهای پیش)</em>}</p>
      </header>

      {future ? (
        <section className="wh-box wh-center">
          <p>این معما هنوز نیامده است.</p>
          <a className="wh-btn is-primary" href="/where">معمای امروز</a>
        </section>
      ) : (
        <>
          {friend && !over && (
            <p className="wh-invite"><Squares tones={friend} /> دوستت {codeWon(invited!) ? `این استان را در ${fa(friend.length)} حدس پیدا کرد` : 'نتوانست این استان را پیدا کند'}. نوبت توست.</p>
          )}
          <section className="wh-box wh-play">
            <svg className="wh-outline" viewBox={outlineBox(answer)} role="img" aria-label="شکل یک استان ایران، بدون نام">
              <path d={PROVINCE_SHAPES[answer].d} />
            </svg>
            <p className="wh-ask">{over ? '' : 'این شکل کدام استان است؟'}</p>
            <ol className="wh-rows">
              {Array.from({ length: WHERE_TRIES }, (_, i) => <Row key={i} g={guesses[i]} n={i + 1} />)}
            </ol>
            <p ref={status} tabIndex={-1} className="wh-status" role="status" aria-live="polite">
              {over ? (won ? `آفرین! ${p.name} بود. ${scoreLabel(code)}` : `این بار نشد. ${p.name} بود.`)
                : guesses.length ? `${TONE_NAME[guesses[guesses.length - 1].tone]}؛ ${fa(guesses[guesses.length - 1].km)} کیلومتر به سمت ${DIRECTIONS[guesses[guesses.length - 1].dir]}. ${fa(WHERE_TRIES - guesses.length)} حدس مانده.`
                : `${fa(WHERE_TRIES)} حدس داری. بعد از هر حدس، فاصله و جهت را می‌بینی.`}
            </p>
            {hints.length > 0 && (
              <dl className="wh-hints" aria-label="سرنخ‌ها">
                {hints.map((h) => <div key={h.label}><dt>{h.label}</dt><dd>{h.value}</dd></div>)}
              </dl>
            )}
          </section>

          {!over && (
            <section className="wh-box wh-pick" aria-label="حدس تو">
              <label className="wh-filter">
                <span className="wh-sr">جست‌وجوی استان</span>
                <input type="search" value={filter} placeholder="نام استان یا مرکز آن را بنویس…" autoComplete="off" enterKeyHint="search" onChange={(e) => setFilter(e.target.value)}
                  onKeyDown={(e) => { if (e.key === 'Enter' && shown.length === 1) guess(shown[0].slug) }} />
              </label>
              <div className="wh-chips">
                {shown.map((x) => {
                  const used = guesses.some((g) => g.slug === x.slug)
                  return <button key={x.slug} type="button" className="wh-chip" disabled={used} onClick={() => guess(x.slug)}>{x.name}</button>
                })}
                {shown.length === 0 && <p className="wh-none">استانی با این نام نیست.</p>}
              </div>
              <p className="wh-note">فاصله میان مرکز دو استان روی نقشه است و تقریبی است. سبز یعنی درست، زرد نزدیک (کمتر از ۳۰۰ کیلومتر)، نارنجی میانه، سرخ دور (۷۰۰ کیلومتر و بیشتر).</p>
            </section>
          )}

          {over && (
            <>
              <section className="wh-box wh-after">
                <h2 className="wh-h">{p.name}</h2>
                <Reveal answer={answer} guesses={guesses} />
                <p className="wh-fact">مرکز استان {p.name}، {p.capital} است. مساحت آن {p.area.toLocaleString('fa-IR')} کیلومتر مربع است و در سرشماری ۱۳۹۵، {p.population.toLocaleString('fa-IR')} نفر جمعیت داشت.</p>
                <a className="wh-btn" href={`/province/${p.slug}`} onClick={() => step('where-iran', 'province-link', { n: day.n })}>صفحهٔ استان {p.name}</a>
                {isToday && <p className="wh-next">معمای بعدی تا <b>{clock(left)}</b> دیگر</p>}
              </section>

              <section className="wh-box wh-center">
                <h2 className="wh-h">نتیجه‌ات را بفرست</h2>
                <p className="wh-meta">در کارت و متن فقط مربع‌ها می‌آید، نه نام استان. دوستانت همین معما را باز می‌کنند.</p>
                <ShareCard<WhereSize>
                  feature="where-iran" sizes={WHERE_SIZES} initial="story"
                  image={(size) => whereImagePath(day.iso, code, size)} fileName={(size) => whereFileName(day.iso, size)}
                  page={wherePagePath(day.iso, code)} text={whereText(day, guesses)} title="کجای ایران؟"
                  facts={{ n: day.n, won, tries: guesses.length }}
                />
              </section>

              <section className="wh-box">
                <h2 className="wh-h">کارنامهٔ تو</h2>
                <dl className="wh-stats">
                  <div><dd>{fa(stats.played)}</dd><dt>بازی</dt></div>
                  <div><dd>{fa(stats.played ? Math.round((stats.won / stats.played) * 100) : 0)}٪</dd><dt>پیدا شد</dt></div>
                  <div><dd>{fa(stats.streak)}</dd><dt>روز پیاپی</dt></div>
                  <div><dd>{fa(stats.best)}</dd><dt>بهترین رشته</dt></div>
                </dl>
                <ol className="wh-spread" aria-label="در چند حدس پیدا کرده‌ای">
                  {stats.spread.map((n, i) => (
                    <li key={i} className={won && guesses.length === i + 1 ? 'is-now' : undefined}>
                      <span>{fa(i + 1)}</span>
                      <i style={{ inlineSize: `${Math.max(8, (n / Math.max(1, ...stats.spread)) * 100)}%` }}>{fa(n)}</i>
                    </li>
                  ))}
                </ol>
                <p className="wh-meta">کارنامه فقط در همین مرورگر می‌ماند.</p>
              </section>
            </>
          )}

          {recent.length > 0 && (
            <nav className="wh-box wh-recent" aria-label="معماهای دیگر">
              <h2 className="wh-h">{isToday ? 'معماهای روزهای پیش' : 'معماهای دیگر'}</h2>
              <ul>
                {recent.map((d) => {
                  const dd = whereDay(d)!
                  const g = guessesOf(d, store[d] ?? [])
                  return (
                    <li key={d}>
                      <a href={d === today ? '/where' : wherePagePath(d)} onClick={() => step('where-iran', 'archive-pick', { n: dd.n })}>
                        <span>{d === today ? 'امروز' : whereDateLabel(dd.ymd)}</span>
                        {isOver(g) ? <Squares tones={g.map((x) => x.tone)} /> : <em>{g.length ? 'نیمه‌کاره' : 'بازی نشده'}</em>}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
        </>
      )}
      <p className="wh-credit">شکل استان‌ها از مرزهای geoBoundaries ساخته شده است (OpenStreetMap، ODbL). عددها از صفحهٔ هر استان در «ایران من» است.</p>
    </div>
  )
}
