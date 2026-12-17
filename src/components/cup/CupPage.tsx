/* «جام جمعه»: the waiting room with its countdown, the ten questions while the doors are open, and the board.
 * `/cup` follows the cup that is next or open; `/cup/<week>` is the board of one week, with practice once it has
 * closed. The clock is the server's (server/cup/service.ts); the browser only shows it. Steps go to the step log
 * as `friday-cup`. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cleanName, NAME_MAX } from '../../lib/birthday/cardName'
import {
  CUP_GRACE_MS, CUP_MINUTES, CUP_NAME_STORE, CUP_QUESTIONS, CUP_SECONDS_PER, CUP_SIZES, cupCalendar, cupDateLabel, cupFileName, cupImagePath, cupText, cupWeekPath,
  MEDAL_NAME, medalOf, rowLabel, secondsFa,
  type CupAnswer, type CupBoard, type CupQuestion, type CupResult, type CupRow, type CupSize, type CupState,
} from '../../lib/cup/model'
import { fa } from '../../lib/format'
import { playerKey } from '../../lib/share/player'
import { step } from '../../lib/share/steps'
import { answerCup, enterCup, getCupBoard, getCupMine, getCupPractice, getCupState } from '../../server/cupApi'
import { csrfHeaders } from '../comments/session'
import { ShareCard } from '../share/ShareCard'
import './cup.css'

const ERRORS: Record<string, string> = {
  game_closed: 'درهای جام بسته شد. جمعهٔ بعد ساعت ۲۱ بیا.',
  duplicate: 'تو این جام را بازی کرده‌ای.',
  not_found: 'این جام پیدا نشد.',
}
const errorText = (code: string) => ERRORS[code] ?? 'کار انجام نشد. اینترنت را نگاه کن و دوباره امتحان کن.'
const RUN_STORE = 'ih.cup.run'
const two = (n: number) => fa(String(n).padStart(2, '0'))
function countdown(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000))
  const d = Math.floor(s / 86_400), h = Math.floor((s % 86_400) / 3600), m = Math.floor((s % 3600) / 60)
  return `${d ? `${fa(d)} روز و ` : ''}${two(h)}:${two(m)}:${two(s % 60)}`
}

/** Ten questions, twenty seconds each. Calls back once with the picks (−1 where time ran out). */
function Game({ questions, start, hardStop, onDone, onAnswer }: { questions: CupQuestion[]; start: number[]; hardStop?: number; onDone: (picks: number[]) => void; onAnswer: (picks: number[], timedOut: boolean) => void }) {
  const [picks, setPicks] = useState<number[]>(start)
  const [left, setLeft] = useState(CUP_SECONDS_PER * 1000)
  const began = useRef(performance.now())
  const done = useRef(false)
  const head = useRef<HTMLHeadingElement>(null)
  const at = picks.length

  const give = useCallback((oi: number, timedOut = false) => {
    if (done.current) return
    setPicks((p) => {
      if (p.length >= questions.length) return p
      const next = [...p, oi]
      onAnswer(next, timedOut)
      if (next.length >= questions.length) { done.current = true; queueMicrotask(() => onDone(next)) }
      return next
    })
    began.current = performance.now()
    setLeft(CUP_SECONDS_PER * 1000)
  }, [questions.length, onAnswer, onDone])

  useEffect(() => {
    const t = setInterval(() => {
      if (done.current) return
      if (hardStop && Date.now() >= hardStop) {
        done.current = true
        setPicks((p) => { const all = [...p, ...Array.from({ length: questions.length - p.length }, () => -1)]; queueMicrotask(() => onDone(all)); return all })
        return
      }
      const rest = CUP_SECONDS_PER * 1000 - (performance.now() - began.current)
      setLeft(Math.max(0, rest))
      if (rest <= 0) give(-1, true)
    }, 100)
    return () => clearInterval(t)
  }, [give, hardStop, onDone, questions.length])
  useEffect(() => { head.current?.focus() }, [at])

  const q = questions[Math.min(at, questions.length - 1)]
  const seconds = Math.ceil(left / 1000)
  if (at >= questions.length) return <p className="cu-wait" role="status">در حال شمردن پاسخ‌ها…</p>
  return (
    <section className="cu-box cu-game" aria-label="پرسش‌های جام">
      <div className="cu-clock" data-low={seconds <= 5 ? 'true' : undefined}>
        <span className="cu-time" role="timer" aria-label={`${fa(seconds)} ثانیه مانده`}>{fa(seconds)}</span>
        <span className="cu-track" aria-hidden="true"><i style={{ inlineSize: `${(left / (CUP_SECONDS_PER * 1000)) * 100}%` }} /></span>
        <span className="cu-count">پرسش {fa(at + 1)} از {fa(questions.length)}</span>
      </div>
      <h2 ref={head} tabIndex={-1} className="cu-q" key={at}>{q.q}</h2>
      <div className="cu-opts" key={`o${at}`}>
        {q.options.map((o, oi) => <button key={o} type="button" className="cu-opt" onClick={() => give(oi)}>{o}</button>)}
      </div>
    </section>
  )
}

function Review({ questions, answers, picks, where }: { questions: CupQuestion[]; answers: CupAnswer[]; picks: number[]; where: string }) {
  return (
    <details className="cu-review" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) step('friday-cup', 'review-open', { where }) }}>
      <summary>پاسخ‌های درست و منبع هر کدام</summary>
      <ol>
        {questions.map((q, i) => {
          const right = picks[i] === answers[i].answer
          return (
            <li key={q.q} data-right={right}>
              <p className="cu-rq">{q.q}</p>
              <p className="cu-ra"><b>{right ? 'درست' : picks[i] < 0 ? 'بی‌پاسخ' : 'نادرست'}</b>{!right && picks[i] >= 0 && <> · پاسخ تو: {q.options[picks[i]]}</>}</p>
              <p className="cu-rf">{answers[i].fact} <a href={answers[i].href}>در سایت بخوان</a></p>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

function Rows({ rows, highlight }: { rows: CupRow[]; highlight?: string }) {
  return (
    <ol className="cu-table">
      {rows.map((r) => (
        <li key={r.pub} className={r.mine ? 'is-mine' : r.pub === highlight ? 'is-shown' : undefined} data-medal={r.rank <= 3 ? medalOf(r.rank) : undefined}>
          <span className="cu-rank">{fa(r.rank)}</span>
          <span className="cu-who">{rowLabel(r)}{r.mine && <em> (تو)</em>}</span>
          <span className="cu-score">{fa(r.score)} از {fa(CUP_QUESTIONS)}</span>
          <span className="cu-ms">{secondsFa(r.ms)} ث</span>
        </li>
      ))}
    </ol>
  )
}

function ResultBox({ result, onShared }: { result: CupResult; onShared?: () => void }) {
  const r = result.row
  return (
    <>
      <section className="cu-box cu-result" aria-live="polite">
        <p className="cu-big">{fa(r.score)} از {fa(CUP_QUESTIONS)}</p>
        <p className="cu-sub">
          {result.final ? (r.rank <= 3 ? `${MEDAL_NAME[medalOf(r.rank)]} · نفر ${fa(r.rank)} از ${fa(result.players)}` : `نفر ${fa(r.rank)} از ${fa(result.players)}`) : `فعلاً نفر ${fa(r.rank)} از ${fa(result.players)}`}
          {' · '}{secondsFa(r.ms)} ثانیه
        </p>
        {!result.final && <p className="cu-meta">جام هنوز باز است و جای تو می‌تواند عوض شود. نتیجهٔ نهایی با بسته شدن درها روشن می‌شود.</p>}
        <Review questions={result.questions} answers={result.answers} picks={result.picks} where="result" />
      </section>
      <section className="cu-box cu-center">
        <h2 className="cu-h">نتیجه‌ات را بفرست</h2>
        <ShareCard<CupSize>
          key={`${r.rank}-${result.final}`}
          feature="friday-cup" sizes={CUP_SIZES} initial="story"
          image={(size) => cupImagePath(result.week, r.pub, size, r.rank)} fileName={(size) => cupFileName(result.week, size)}
          page={cupWeekPath(result.week, r.pub)} text={cupText(result)} title="جام جمعهٔ تاریخ ایران"
          facts={{ score: r.score, rank: r.rank, final: result.final }} onShared={onShared}
          note="روی کارت فقط نامی می‌آید که خودت نوشته‌ای."
        />
      </section>
    </>
  )
}

/** the page's clock, set from the server's: `sync` is called with the server's time the moment an answer arrives */
function useServerClock() {
  const offset = useRef(0)
  const [, tick] = useState(0)
  useEffect(() => { const t = setInterval(() => tick((n) => n + 1), 1000); return () => clearInterval(t) }, [])
  return useMemo(() => ({ now: () => Date.now() + offset.current, sync: (serverNow: number) => { offset.current = serverNow - Date.now() } }), [])
}

/* ------------------------------ /cup ------------------------------ */
export function CupPage() {
  const [player, setPlayer] = useState('')
  const [typed, setTyped] = useState('')
  const [state, setState] = useState<CupState | null>(null)
  const [run, setRun] = useState<{ week: string; questions: CupQuestion[]; start: number[]; hardStop: number } | null>(null)
  const [result, setResult] = useState<CupResult | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const opened = useRef(false)
  const { now, sync } = useServerClock()

  const load = useCallback(async (key: string) => {
    try {
      const r = await getCupState({ data: { player: key } })
      if (!r.ok) { setError(errorText(r.error)); return null }
      sync(r.data.now)
      setState(r.data)
      return r.data
    } catch { setError(errorText('server')); return null }
  }, [sync])

  useEffect(() => {
    const key = playerKey()
    setPlayer(key)
    try { setTyped(localStorage.getItem(CUP_NAME_STORE) ?? '') } catch { /* storage is off */ }
    void load(key).then((s) => {
      if (!s || opened.current) return
      opened.current = true
      step('friday-cup', 'open', { phase: s.clock.live ? (s.mine?.done ? 'done' : s.mine ? 'playing' : 'live') : 'waiting', week: s.clock.live?.week ?? s.clock.next.week })
    })
  }, [load])

  const live = state?.clock.live ?? null
  const t = now()
  const liveOpen = !!live && t < live.end

  // the reader's finished play in the open cup
  useEffect(() => {
    if (!player || !live || !state?.mine?.done || result) return
    void getCupMine({ data: { player, week: live.week } }).then((r) => { if (r.ok && r.data) setResult(r.data) }).catch(() => undefined)
  }, [player, live, state?.mine?.done, result])

  // keep the room fresh: every ten seconds while a cup is open, and at the moments it opens and closes
  useEffect(() => {
    if (!player || !state || run) return
    const edge = live ? live.end : state.clock.next.start
    const wait = Math.max(1500, Math.min(live ? 10_000 : 60_000, edge - now() + 800))
    const id = setTimeout(() => {
      void load(player).then((s) => {
        if (s && result && !result.final) void getCupMine({ data: { player, week: result.week } }).then((r) => { if (r.ok && r.data) setResult(r.data) }).catch(() => undefined)
      })
    }, wait)
    return () => clearTimeout(id)
  }, [player, state, run, live, load, result]) // eslint-disable-line react-hooks/exhaustive-deps

  const name = cleanName(typed)
  const enter = async () => {
    if (busy) return
    setBusy(true); setError('')
    try { localStorage.setItem(CUP_NAME_STORE, name ?? '') } catch { /* storage is off */ }
    try {
      const r = await enterCup({ data: { player, name: name ?? undefined }, headers: await csrfHeaders() })
      if (!r.ok) { setError(errorText(r.error)); step('friday-cup', 'enter-failed', { error: r.error }); void load(player); return }
      let start: number[] = []
      try { const kept = JSON.parse(sessionStorage.getItem(RUN_STORE) ?? 'null') as { week: string; picks: number[] } | null; if (kept?.week === r.data.week && Array.isArray(kept.picks)) start = kept.picks.slice(0, CUP_QUESTIONS - 1) } catch { /* nothing kept */ }
      step('friday-cup', 'enter', { week: r.data.week, named: !!name, late: Math.round((r.data.startedAt - (r.data.end - CUP_MINUTES * 60_000)) / 1000), resumed: start.length > 0 })
      // hand in a little before the server stops taking answers
      setRun({ week: r.data.week, questions: r.data.questions, start, hardStop: Date.now() + (r.data.end + CUP_GRACE_MS - 5000 - r.data.now) })
    } catch { setError(errorText('server')) } finally { setBusy(false) }
  }
  const onAnswer = useCallback((picks: number[], timedOut: boolean) => {
    try { sessionStorage.setItem(RUN_STORE, JSON.stringify({ week: run?.week, picks })) } catch { /* storage is off */ }
    step('friday-cup', 'answer', { q: picks.length, timeout: timedOut })
  }, [run?.week])
  const onDone = useCallback(async (picks: number[]) => {
    if (!run) return
    try {
      const r = await answerCup({ data: { player, week: run.week, picks }, headers: await csrfHeaders() })
      if (!r.ok) { setError(errorText(r.error)); step('friday-cup', 'finish-failed', { error: r.error }) }
      else { setResult(r.data); step('friday-cup', 'finish', { week: run.week, score: r.data.row.score, rank: r.data.row.rank, players: r.data.players, seconds: Math.round(r.data.row.ms / 1000) }) }
    } catch { setError(errorText('server')) }
    try { sessionStorage.removeItem(RUN_STORE) } catch { /* storage is off */ }
    setRun(null)
    void load(player)
  }, [run, player, load])

  const remind = () => {
    if (!state) return
    const url = URL.createObjectURL(new Blob([cupCalendar(state.clock.next.start)], { type: 'text/calendar' }))
    const a = document.createElement('a')
    a.href = url; a.download = 'iiraan-cup.ics'; a.click()
    setTimeout(() => URL.revokeObjectURL(url), 5000)
    step('friday-cup', 'remind', { how: 'calendar' })
  }

  const nameField = (
    <label className="cu-name">
      <span>نام تو در جدول <small>(اختیاری)</small></span>
      <input type="text" value={typed} maxLength={NAME_MAX} autoComplete="given-name" placeholder="مثلاً سارا" onChange={(e) => setTyped(e.target.value)} />
    </label>
  )
  const last = state?.last ?? null

  return (
    <div className="cu-root">
      <header className="cu-hero">
        <p className="cu-kicker">هر جمعه، ساعت ۲۱ به وقت تهران</p>
        <h1>جام جمعه</h1>
        {!run && !result && <p>ده پرسش از تاریخ ایران، همه با هم و هم‌زمان. درها ده دقیقه باز است؛ هر که درست‌تر و تندتر جواب بدهد بالاتر می‌ایستد.</p>}
      </header>

      {!state && !error && <p className="cu-wait" role="status">در حال آوردن جام…</p>}
      {error && <p className="cu-error" role="alert">{error}</p>}

      {run && <Game questions={run.questions} start={run.start} hardStop={run.hardStop} onDone={(p) => void onDone(p)} onAnswer={onAnswer} />}

      {state && !run && result && (
        <>
          <ResultBox result={result} />
          <CupBoardBox week={result.week} player={player} refresh={result.row.rank + result.players + (result.final ? 1000 : 0)} />
        </>
      )}

      {state && !run && !result && liveOpen && live && (
        <section className="cu-box cu-center cu-live">
          <p className="cu-badge">جام باز است</p>
          <p className="cu-count-big" role="timer">{countdown(live.end - t)}</p>
          <p className="cu-meta">تا بسته شدن درها · {fa(state.playing)} نفر تا حالا آمده‌اند</p>
          {state.mine && !state.mine.done ? <p className="cu-meta">بازی تو نیمه‌کاره مانده و زمانت دارد می‌گذرد.</p> : nameField}
          <button type="button" className="cu-btn is-primary" disabled={busy || !player} onClick={() => void enter()}>{state.mine ? 'ادامه بده' : 'بیا تو'}</button>
          <p className="cu-meta">هر پرسش {fa(CUP_SECONDS_PER)} ثانیه وقت دارد و برگشت ندارد. زمان تو از لحظهٔ ورود شمرده می‌شود.</p>
        </section>
      )}

      {state && !run && !result && !liveOpen && (
        <>
          <section className="cu-box cu-center">
            <p className="cu-meta">جام بعدی: {cupDateLabel(state.clock.next.week)}، ساعت ۲۱</p>
            <p className="cu-count-big" role="timer">{countdown(state.clock.next.start - t)}</p>
            <ul className="cu-rules">
              <li>{fa(CUP_QUESTIONS)} پرسش، برای همه یکسان</li>
              <li>درها فقط {fa(CUP_MINUTES)} دقیقه باز است</li>
              <li>سه نفر اول مدال می‌گیرند</li>
              <li>حساب کاربری لازم نیست</li>
            </ul>
            <button type="button" className="cu-btn is-primary" onClick={remind}>در تقویمم بگذار</button>
            <p className="cu-meta">یک فایل تقویم می‌گیری که هر جمعه ده دقیقه پیش از جام یادت می‌اندازد.</p>
          </section>
          {last && last.players > 0 && (
            <section className="cu-box">
              <h2 className="cu-h">جام {cupDateLabel(last.week)}</h2>
              <p className="cu-meta cu-mid">{fa(last.players)} نفر بازی کردند.</p>
              <Rows rows={last.top} />
              {last.mine && last.mine.rank > 3 && <Rows rows={[last.mine]} />}
              <a className="cu-btn" href={cupWeekPath(last.week, last.mine?.pub)} onClick={() => step('friday-cup', 'board-open', { from: 'waiting' })}>{last.mine ? 'نتیجه و کارت من' : 'جدول کامل و تمرین با همان پرسش‌ها'}</a>
            </section>
          )}
        </>
      )}
    </div>
  )
}

function CupBoardBox({ week, player, highlight, refresh }: { week: string; player: string; highlight?: string; refresh?: number }) {
  const [board, setBoard] = useState<CupBoard | null>(null)
  useEffect(() => {
    if (!player) return
    void getCupBoard({ data: { week, player } }).then((r) => { if (r.ok && r.data) setBoard(r.data) }).catch(() => undefined)
  }, [week, player, refresh])
  if (!board || !board.top.length) return null
  return (
    <section className="cu-box">
      <h2 className="cu-h">{board.final ? 'جدول نهایی' : 'جدول تا این لحظه'}</h2>
      <p className="cu-meta cu-mid">{fa(board.players)} نفر{board.final ? '' : ' تا حالا'} بازی را تمام کرده‌اند.</p>
      <Rows rows={board.top} highlight={highlight} />
      {board.mine && !board.top.some((r) => r.mine) && <Rows rows={[board.mine]} />}
    </section>
  )
}

/* ------------------------------ /cup/<week> ------------------------------ */
export function CupWeekPage({ week, shown }: { week: string; shown?: string }) {
  const [player, setPlayer] = useState('')
  const [board, setBoard] = useState<CupBoard | null | undefined>(undefined)
  const [mine, setMine] = useState<CupResult | null>(null)
  const [practice, setPractice] = useState<{ questions: CupQuestion[]; answers: CupAnswer[]; picks: number[] | null } | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const key = playerKey()
    setPlayer(key)
    void getCupBoard({ data: { week, player: key } }).then((r) => {
      const b = r.ok ? r.data : null
      setBoard(b)
      step('friday-cup', 'open', { phase: 'board', week, state: !b ? 'none' : b.final ? 'final' : 'open', shown: !!shown })
    }).catch(() => setBoard(null))
    void getCupMine({ data: { player: key, week } }).then((r) => { if (r.ok && r.data) setMine(r.data) }).catch(() => undefined)
  }, [week, shown])

  const startPractice = async () => {
    setError('')
    try {
      const r = await getCupPractice({ data: { week } })
      if (!r.ok || !r.data) { setError('پرسش‌های این جام در دسترس نیست.'); return }
      setPractice({ questions: r.data.questions, answers: r.data.answers, picks: null })
      step('friday-cup', 'practice-start', { week })
    } catch { setError(errorText('server')) }
  }
  const noop = useCallback(() => undefined, [])
  const score = useMemo(() => (practice?.picks ? practice.picks.filter((p, i) => p === practice.answers[i].answer).length : 0), [practice])

  return (
    <div className="cu-root">
      <header className="cu-hero">
        <p className="cu-kicker">جام جمعه</p>
        <h1>{cupDateLabel(week)}</h1>
      </header>
      {board === undefined && <p className="cu-wait" role="status">در حال آوردن جدول…</p>}
      {error && <p className="cu-error" role="alert">{error}</p>}
      {board === null && (
        <section className="cu-box cu-center"><p>این جام هنوز برگزار نشده است.</p><a className="cu-btn is-primary" href="/cup">صفحهٔ جام</a></section>
      )}

      {practice && !practice.picks && (
        <Game questions={practice.questions} start={[]} onAnswer={noop}
          onDone={(picks) => { setPractice((p) => (p ? { ...p, picks } : p)); step('friday-cup', 'practice-finish', { week, score: picks.filter((x, i) => x === practice.answers[i].answer).length }) }} />
      )}
      {practice?.picks && (
        <section className="cu-box cu-result">
          <p className="cu-meta">تمرین (در جدول نمی‌آید)</p>
          <p className="cu-big">{fa(score)} از {fa(CUP_QUESTIONS)}</p>
          <Review questions={practice.questions} answers={practice.answers} picks={practice.picks} where="practice" />
          <a className="cu-btn" href="/cup">جام بعدی کی است؟</a>
        </section>
      )}

      {board && !practice && (
        <>
          {mine && <ResultBox result={mine} />}
          {!board.final && !mine && (
            <section className="cu-box cu-center"><p>این جام همین حالا باز است. {fa(board.players)} نفر بازی را تمام کرده‌اند.</p><a className="cu-btn is-primary" href="/cup">بیا تو</a></section>
          )}
          {board.top.length > 0 && (
            <section className="cu-box">
              <h2 className="cu-h">{board.final ? 'جدول نهایی' : 'جدول تا این لحظه'}</h2>
              <p className="cu-meta cu-mid">{fa(board.players)} نفر بازی کردند.</p>
              <Rows rows={board.top} highlight={shown} />
              {board.mine && !board.top.some((r) => r.mine) && <Rows rows={[board.mine]} />}
            </section>
          )}
          {board.final && board.players === 0 && <section className="cu-box cu-center"><p>در این جام کسی بازی نکرد.</p></section>}
          {board.final && board.players > 0 && (
            <section className="cu-box cu-center">
              <h2 className="cu-h">{mine ? 'دوباره با همین پرسش‌ها' : 'نبودی؟ با همین پرسش‌ها تمرین کن'}</h2>
              <p className="cu-meta">تمرین در جدول نمی‌آید. جام واقعی جمعهٔ بعد ساعت ۲۱ است.</p>
              <button type="button" className="cu-btn is-primary" onClick={() => void startPractice()}>تمرین</button>
              <a className="cu-btn" href="/cup">صفحهٔ جام</a>
            </section>
          )}
        </>
      )}
      {player === '' && null}
    </div>
  )
}
