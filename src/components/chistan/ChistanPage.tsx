import { Link } from '@tanstack/react-router'
import { useEffect, useMemo, useRef, useState } from 'react'
import { dualLabel, parseIso } from '../../lib/daily/calendar'
import { applyGuess, archiveDates, EMPTY_STATE, MAX_GUESSES, puzzleNumber, shareText, squareOf, stats, visibleClues, type ChistanState, type Clue, type Feedback, type Puzzle, type Reveal } from '../../lib/chistan/game'
import { fa } from '../../lib/format'
import { normalize } from '../../lib/search'
import { SITE_URL } from '../../lib/seo'
import { track } from '../../lib/engagement'
import { useProgress } from '../../lib/progress/useProgress'
import { getChistan, judgeChistan, revealChistan } from '../../server/dailyApi'
import { useTehranDay } from '../daily/useTehranDay'
import { isoDate } from '../../lib/daily/calendar'
import './chistan.css'

type Guessable = { id: string; name: string; dynasty: string; start: number }

function untilTehranMidnight(now = Date.now()) {
  const tehran = new Date(now + 3.5 * 3600_000)
  const next = Date.UTC(tehran.getUTCFullYear(), tehran.getUTCMonth(), tehran.getUTCDate() + 1) - 3.5 * 3600_000
  const s = Math.max(0, Math.floor((next - now) / 1000))
  return `${fa(String(Math.floor(s / 3600)).padStart(2, '0'))}:${fa(String(Math.floor((s % 3600) / 60)).padStart(2, '0'))}:${fa(String(s % 60).padStart(2, '0'))}`
}

function Countdown() {
  const [t, setT] = useState(untilTehranMidnight())
  useEffect(() => { const i = window.setInterval(() => setT(untilTehranMidnight()), 1000); return () => window.clearInterval(i) }, [])
  return <span className="ch-count" dir="ltr">{t}</span>
}

function ClueCard({ clue, n, open }: { clue?: Clue; n: number; open: boolean }) {
  if (!open || !clue) {
    return (
      <li className="ch-clue is-locked" aria-label={`سرنخ ${fa(n)}، هنوز بسته`}>
        <span className="ch-clue-n">{fa(n)}</span>
        <span className="ch-lock" aria-hidden="true">🔒</span>
        <span className="ch-clue-locked">با هر حدس نادرست، سرنخ تازه‌ای باز می‌شود</span>
      </li>
    )
  }
  return (
    <li className="ch-clue">
      <span className="ch-clue-n">{fa(n)}</span>
      <div className="ch-clue-body">
        <p className="ch-clue-label">{clue.label}</p>
        <p className="ch-clue-text">{clue.text}</p>
        <details className="ch-src"><summary>منبع</summary>
          <ul>{clue.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} {...(s.url.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>{s.title}</a> : s.title}</li>)}</ul>
        </details>
      </div>
    </li>
  )
}

function GuessRow({ f }: { f: Feedback }) {
  return (
    <li className={`ch-guess ${f.correct ? 'is-right' : f.sameDynasty ? 'is-close' : 'is-wrong'}`}>
      <span className="ch-sq" aria-hidden="true">{squareOf(f)}</span>
      <span className="ch-guess-name">{f.name}</span>
      <span className="ch-guess-hint">
        {f.correct ? 'درست است!' : <>{f.sameDynasty ? 'همان دودمان' : 'دودمانی دیگر'} · {f.direction === 'later' ? 'پاسخ بعدتر است' : f.direction === 'earlier' ? 'پاسخ پیش‌تر است' : 'هم‌زمان'}</>}
      </span>
    </li>
  )
}

function Picker({ list, used, onPick, disabled }: { list: Guessable[]; used: Set<string>; onPick: (g: Guessable) => void; disabled: boolean }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const hits = useMemo(() => {
    const n = normalize(q)
    if (!n) return []
    return list.filter((g) => !used.has(g.id) && normalize(g.name).includes(n)).slice(0, 8)
  }, [q, list, used])
  useEffect(() => setActive(0), [q])
  const pick = (g: Guessable) => { onPick(g); setQ('') }
  return (
    <div className="ch-picker">
      <label htmlFor="ch-q" className="sr-only">نام فرمانروا</label>
      <input
        id="ch-q" value={q} disabled={disabled} autoComplete="off" placeholder="نام یک فرمانروا را بنویسید…"
        role="combobox" aria-expanded={hits.length > 0} aria-controls="ch-hits" aria-activedescendant={hits[active] ? `ch-h-${hits[active].id}` : undefined}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(hits.length - 1, a + 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(0, a - 1)) }
          else if (e.key === 'Enter' && hits[active]) { e.preventDefault(); pick(hits[active]) }
        }}
      />
      {hits.length > 0 && (
        <ul id="ch-hits" role="listbox" className="ch-hits">
          {hits.map((g, i) => (
            <li key={g.id} id={`ch-h-${g.id}`} role="option" aria-selected={i === active}>
              <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(g)}>
                <span>{g.name}</span><small>{g.dynasty}</small>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function StatsPanel({ state, today }: { state: ChistanState; today: string }) {
  const s = stats(state, today)
  const max = Math.max(1, ...s.dist)
  return (
    <section className="ch-stats" aria-labelledby="ch-stats-h">
      <h2 id="ch-stats-h">آمار شما</h2>
      <dl className="ch-stat-grid">
        <div><dt>بازی</dt><dd>{fa(s.played)}</dd></div>
        <div><dt>درصد برد</dt><dd>{fa(s.played ? Math.round((100 * s.won) / s.played) : 0)}</dd></div>
        <div><dt>پیاپی</dt><dd>{fa(s.streak)}</dd></div>
        <div><dt>بیشترین پیاپی</dt><dd>{fa(s.best)}</dd></div>
      </dl>
      <ol className="ch-dist" aria-label="پخش شمار حدس‌ها در بردها">
        {s.dist.map((n, i) => (
          <li key={i}><span>{fa(i + 1)}</span><b style={{ inlineSize: `${Math.max(8, (100 * n) / max)}%` }}>{fa(n)}</b></li>
        ))}
      </ol>
      <p className="ch-note">آمار روی همین دستگاه نگه داشته می‌شود.</p>
    </section>
  )
}

/** «چیستان تاریخ»: one figure a day, six guesses, a new clue after each miss, a shareable emoji grid and an archive. */
export function ChistanPage({ requested }: { requested?: string }) {
  const day = useTehranDay()
  const today = day ? isoDate(day.today) : null
  const date = today && requested && parseIso(requested) && requested <= today && puzzleNumber(requested) >= 1 ? requested : today
  const [data, setData] = useState<{ puzzle: Puzzle; guessable: Guessable[] } | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<Reveal | null>(null)
  const [copied, setCopied] = useState(false)
  const [state, save] = useProgress<ChistanState>('chistan', EMPTY_STATE)
  const started = useRef<string | null>(null)

  useEffect(() => {
    if (!date) return
    let live = true
    setData(null); setFailed(false); setAnswer(null)
    getChistan({ data: { date } }).then((r) => { if (live) { if (r) setData(r); else setFailed(true) } }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [date])

  const result = date && state ? state.days[date] : undefined
  useEffect(() => {
    if (!date || !result?.done || answer) return
    revealChistan({ data: { date } }).then((r) => setAnswer(r)).catch(() => undefined)
  }, [date, result?.done, answer])

  if (!date || !state) return <div className="ch-wrap"><div className="ch-skel" aria-busy="true" /></div>

  const used = new Set(result?.guesses.map((g) => g.id) ?? [])
  const shown = data ? visibleClues(result, data.puzzle.clues.length) : 1
  const label = dualLabel(parseIso(date)!)
  const isToday = date === today

  const guess = async (g: Guessable) => {
    if (busy || result?.done) return
    if (started.current !== date) { started.current = date; track('game_start', { game: 'chistan', puzzle: puzzleNumber(date) }) }
    setBusy(true)
    try {
      const f = await judgeChistan({ data: { date, id: g.id } })
      if (!f) return
      const next = applyGuess(result, f)
      save({ ...state, days: { ...state.days, [date]: next } })
      if (next.done) track('game_finish', { game: 'chistan', puzzle: puzzleNumber(date), won: next.won ? 1 : 0, guesses: next.guesses.length })
    } finally { setBusy(false) }
  }
  const share = async () => {
    if (!result) return
    const text = shareText(date, result, `${SITE_URL}/chistan`)
    track('share', { method: 'copy_text', content_type: 'game_result' })
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return }
      await navigator.clipboard.writeText(text)
      setCopied(true); window.setTimeout(() => setCopied(false), 1800)
    } catch { /* cancelled */ }
  }

  return (
    <div className="ch-wrap">
      <header className="ch-head">
        <p className="ch-kicker">بازی روزانه</p>
        <h1 className="ch-title">چیستان تاریخ</h1>
        <p className="ch-sub">{isToday ? 'چیستان امروز' : 'از بایگانی'} · شمارهٔ {fa(puzzleNumber(date))} · {label.weekday} {label.jalali}</p>
      </header>

      <details className="ch-how">
        <summary>راهنمای بازی</summary>
        <p>هر روز یک فرمانروای ایران پنهان است. با یک سرنخ آغاز می‌کنید؛ نام فرمانروایی را حدس بزنید. با هر حدس نادرست سرنخ تازه‌ای باز می‌شود و تا {fa(MAX_GUESSES)} حدس فرصت دارید.</p>
        <p>🟩 درست · 🟨 همان دودمان · 🟥 دودمانی دیگر · ⬆️ پاسخ بعدتر از حدس شما به قدرت رسید · ⬇️ پاسخ پیش‌تر.</p>
        <p>سرنخ‌ها از رویدادهای مستند پرونده‌های همین سایت برداشته شده‌اند و منبع هر یک زیر آن آمده است.</p>
      </details>

      {failed && <p className="ch-note">چیستان بارگذاری نشد. کمی بعد دوباره سر بزنید.</p>}
      {data && (
        <>
          <ol className="ch-clues">
            {data.puzzle.clues.map((c, i) => <ClueCard key={i} n={i + 1} clue={c} open={i < shown} />)}
          </ol>

          {result && result.guesses.length > 0 && <ol className="ch-guesses" aria-label="حدس‌های شما">{result.guesses.map((f) => <GuessRow key={f.id} f={f} />)}</ol>}

          {!result?.done && (
            <div className="ch-play">
              <Picker list={data.guessable} used={used} onPick={(g) => void guess(g)} disabled={busy} />
              <p className="ch-left">{fa(MAX_GUESSES - (result?.guesses.length ?? 0))} حدس باقی مانده</p>
            </div>
          )}

          {result?.done && (
            <section className={`ch-end ${result.won ? 'is-won' : 'is-lost'}`} aria-live="polite">
              <p className="ch-end-kicker">{result.won ? `آفرین! با ${fa(result.guesses.length)} حدس` : 'این بار نشد'}</p>
              {answer && (
                <p className="ch-answer">
                  پاسخ: <a href={answer.href} onClick={() => track('daily_click', { feature: 'game', to: answer.href })}>{answer.name}</a>
                  <span>{answer.dynasty} · {answer.reign}</span>
                </p>
              )}
              <pre className="ch-grid" aria-label="نتیجه">{result.guesses.map(squareOf).join('\n')}</pre>
              <div className="ch-end-acts">
                <button type="button" className="ch-btn is-primary" onClick={() => void share()}>{copied ? 'رونوشت شد' : 'هم‌رسانی نتیجه'}</button>
                {answer && <a className="ch-btn" href={answer.href}>خواندن پرونده</a>}
              </div>
              {isToday && <p className="ch-next">چیستان بعدی تا <Countdown /> دیگر</p>}
            </section>
          )}
        </>
      )}

      <StatsPanel state={state} today={today!} />

      <section className="ch-archive" aria-labelledby="ch-arch-h">
        <h2 id="ch-arch-h">بایگانی چیستان‌ها</h2>
        <ul>
          {archiveDates(today!).map((d) => {
            const r = state.days[d]
            return (
              <li key={d}>
                <Link to="/chistan" search={d === today ? {} : { d }} aria-current={d === date ? 'page' : undefined} className={r?.done ? (r.won ? 'is-won' : 'is-lost') : r ? 'is-half' : ''}>
                  <b>#{fa(puzzleNumber(d))}</b>
                  <span>{dualLabel(parseIso(d)!).jalali}</span>
                  <i aria-hidden="true">{r?.done ? (r.won ? '🟩' : '🟥') : r ? '…' : ''}</i>
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
