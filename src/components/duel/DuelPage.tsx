/* «دوئل دوستان»: five questions in sixty seconds, then a link for friends, who get the same five. With no code the
 * reader starts a duel; with a code they answer someone's. The questions come from the duel's seed
 * (lib/duel/questions.ts); the server counts the answers and keeps the table (server/duel). No account is needed:
 * the player is a random key kept in this browser. Steps go to the step log as `duel`. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from '@tanstack/react-router'
import { cleanName, NAME_MAX } from '../../lib/birthday/cardName'
import { DUEL_NAME_STORE, DUEL_PLAYER_STORE, DUEL_SIZES, duelFileName, duelImagePath, duelPagePath, duelText, playerLabel, secondsFa, type DuelSize, type DuelView } from '../../lib/duel/model'
import { DUEL_QUESTIONS, DUEL_SECONDS, duelQuestions } from '../../lib/duel/questions'
import { fa } from '../../lib/format'
import { step } from '../../lib/share/steps'
import { getDuel, makeDuel, playDuel } from '../../server/duelApi'
import { csrfHeaders } from '../comments/session'
import { ShareCard } from '../share/ShareCard'
import './duel.css'

const ERRORS: Record<string, string> = {
  not_found: 'این دوئل پیدا نشد. شاید پیوند ناقص است یا دوئل قدیمی شده.',
  duplicate: 'تو این دوئل را پیش‌تر بازی کرده‌ای.',
  game_closed: 'این دوئل پر شده است. یک دوئل تازه بساز.',
  too_many_requests: 'امروز دوئل‌های زیادی ساخته‌ای. فردا دوباره بیا.',
}
const errorText = (code: string) => ERRORS[code] ?? 'کار انجام نشد. اینترنت را نگاه کن و دوباره امتحان کن.'

function playerKey(): string {
  try {
    const kept = localStorage.getItem(DUEL_PLAYER_STORE)
    if (kept && /^[A-Za-z0-9_-]{16,40}$/.test(kept)) return kept
  } catch { /* storage is off */ }
  const bytes = crypto.getRandomValues(new Uint8Array(16))
  const key = Array.from(bytes, (b) => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'[b & 63]).join('') + 'aaaaaa'
  try { localStorage.setItem(DUEL_PLAYER_STORE, key) } catch { /* storage is off */ }
  return key
}

/** The game itself: five questions against one clock. Calls back once, with the picks and the time used. */
function Game({ seed, onDone, onAnswer }: { seed: number; onDone: (picks: number[], ms: number) => void; onAnswer: (q: number, kind: string) => void }) {
  const questions = useMemo(() => duelQuestions(seed), [seed])
  const [at, setAt] = useState(0)
  const [left, setLeft] = useState(DUEL_SECONDS * 1000)
  const picks = useRef<number[]>(questions.map(() => -1))
  const started = useRef(0)
  const done = useRef(false)
  const head = useRef<HTMLHeadingElement>(null)

  const finish = useCallback(() => {
    if (done.current) return
    done.current = true
    onDone(picks.current, Math.min(DUEL_SECONDS * 1000, Math.round(performance.now() - started.current)))
  }, [onDone])

  useEffect(() => {
    started.current = performance.now()
    const t = setInterval(() => {
      const rest = DUEL_SECONDS * 1000 - (performance.now() - started.current)
      setLeft(Math.max(0, rest))
      if (rest <= 0) finish()
    }, 100)
    return () => clearInterval(t)
  }, [finish])
  useEffect(() => { head.current?.focus() }, [at])

  const pick = (oi: number) => {
    if (done.current) return
    picks.current[at] = oi
    onAnswer(at + 1, questions[at].kind)
    if (at + 1 >= questions.length) finish(); else setAt(at + 1)
  }
  const q = questions[at]
  const seconds = Math.ceil(left / 1000)
  return (
    <section className="du-box du-game" aria-label="بازی">
      <div className="du-clock" data-low={seconds <= 10 ? 'true' : undefined}>
        <span className="du-time" role="timer" aria-label={`${fa(seconds)} ثانیه مانده`}>{fa(seconds)}</span>
        <span className="du-track" aria-hidden="true"><i style={{ inlineSize: `${(left / (DUEL_SECONDS * 1000)) * 100}%` }} /></span>
        <span className="du-count">پرسش {fa(at + 1)} از {fa(DUEL_QUESTIONS)}</span>
      </div>
      <h2 ref={head} tabIndex={-1} className="du-q" key={at}>{q.q}</h2>
      <div className="du-opts" key={`o${at}`}>
        {q.options.map((o, oi) => <button key={o} type="button" className="du-opt" onClick={() => pick(oi)}>{o}</button>)}
      </div>
    </section>
  )
}

function Table({ duel }: { duel: DuelView }) {
  return (
    <ol className="du-table">
      {duel.plays.map((p, i) => (
        <li key={`${p.at}-${i}`} className={p.mine ? 'is-mine' : undefined}>
          <span className="du-rank">{fa(i + 1)}</span>
          <span className="du-who">{playerLabel(p, i)}{p.mine && <em> (تو)</em>}{p.host && !p.mine && <em> (سازنده)</em>}</span>
          <span className="du-score">{fa(p.score)} از {fa(DUEL_QUESTIONS)}</span>
          <span className="du-ms">{secondsFa(p.ms)} ثانیه</span>
        </li>
      ))}
    </ol>
  )
}

function Review({ duel }: { duel: DuelView }) {
  const questions = useMemo(() => duelQuestions(duel.seed), [duel.seed])
  if (!duel.picks) return null
  return (
    <details className="du-review" onToggle={(e) => { if ((e.target as HTMLDetailsElement).open) step('duel', 'review-open', {}) }}>
      <summary>پاسخ‌های درست و منبع هر کدام</summary>
      <ol>
        {questions.map((q, i) => {
          const mine = duel.picks![i]
          const right = mine === q.answer
          return (
            <li key={q.q} data-right={right}>
              <p className="du-rq">{q.q}</p>
              <p className="du-ra"><b>{right ? 'درست' : mine < 0 ? 'بی‌پاسخ' : 'نادرست'}</b>{!right && mine >= 0 && <> · پاسخ تو: {q.options[mine]}</>}</p>
              <p className="du-rf">{q.fact} <a href={q.href}>در سایت بخوان</a></p>
            </li>
          )
        })}
      </ol>
    </details>
  )
}

export function DuelPage({ code }: { code?: string }) {
  const navigate = useNavigate()
  const [player, setPlayer] = useState('')
  const [typed, setTyped] = useState('')
  const [duel, setDuel] = useState<DuelView | null>(null)
  const [phase, setPhase] = useState<'loading' | 'intro' | 'play' | 'saving' | 'done' | 'error'>(code ? 'loading' : 'intro')
  const [error, setError] = useState('')
  const [seed, setSeed] = useState(0)
  const pending = useRef<{ picks: number[]; ms: number } | null>(null)

  useEffect(() => {
    const key = playerKey()
    setPlayer(key)
    try { setTyped(localStorage.getItem(DUEL_NAME_STORE) ?? '') } catch { /* storage is off */ }
    if (!code) { step('duel', 'open', { mode: 'new' }); return }
    let live = true
    void getDuel({ data: { code, player: key } }).then((r) => {
      if (!live) return
      if (!r.ok) { setError(errorText(r.error)); setPhase('error'); step('duel', 'open', { mode: 'missing' }); return }
      setDuel(r.duel); setSeed(r.duel.seed); setPhase(r.duel.played ? 'done' : 'intro')
      step('duel', 'open', { mode: r.duel.played ? 'result' : 'invite', players: r.duel.players })
    }).catch(() => { if (live) { setError(errorText('server')); setPhase('error') } })
    return () => { live = false }
  }, [code])

  // while the table is on the screen, look for friends who have played since
  useEffect(() => {
    if (phase !== 'done' || !code || !player) return
    let n = 0
    const t = setInterval(() => {
      if (document.visibilityState !== 'visible' || ++n > 40) return
      void getDuel({ data: { code, player } }).then((r) => { if (r.ok) setDuel((d) => (d && r.duel.players !== d.players ? r.duel : d)) }).catch(() => undefined)
    }, 15_000)
    return () => clearInterval(t)
  }, [phase, code, player])

  const name = cleanName(typed)
  const start = () => {
    try { localStorage.setItem(DUEL_NAME_STORE, name ?? '') } catch { /* storage is off */ }
    if (!code) setSeed(1 + Math.floor(Math.random() * 0x7ffffffe))
    step('duel', 'start', { role: code ? 'guest' : 'host', named: !!name })
    setPhase('play')
  }
  const save = useCallback(async (picks: number[], ms: number) => {
    pending.current = { picks, ms }
    setPhase('saving')
    try {
      const headers = await csrfHeaders()
      const r = code
        ? await playDuel({ data: { code, player, name: name ?? undefined, picks, ms }, headers })
        : await makeDuel({ data: { player, seed, name: name ?? undefined, picks, ms }, headers })
      if (!r.ok) { setError(errorText(r.error)); setPhase('error'); step('duel', 'save-failed', { error: r.error }); return }
      pending.current = null
      const me = r.duel.plays.find((p) => p.mine)
      step('duel', 'finish', { role: code ? 'guest' : 'host', score: me?.score ?? 0, seconds: Math.round(ms / 1000), players: r.duel.players, rank: r.duel.plays.findIndex((p) => p.mine) + 1 })
      setDuel(r.duel); setPhase('done')
      if (!code) void navigate({ to: '/duel/$code', params: { code: r.duel.code }, replace: true })
    } catch { setError(errorText('server')); setPhase('error') }
  }, [code, player, seed, name, navigate])

  const me = duel?.plays.find((p) => p.mine) ?? null
  const rank = duel ? duel.plays.findIndex((p) => p.mine) + 1 : 0
  const shownCode = duel?.code ?? code

  return (
    <div className="du-root">
      <header className="du-hero">
        <p className="du-kicker">دوئل دوستان</p>
        <h1>{code && duel && !duel.played ? `${duel.host ?? 'دوستت'} تو را به دوئل دعوت کرده` : 'دوئل تاریخ ایران'}</h1>
        {phase === 'intro' && <p>پنج پرسش، شصت ثانیه. {code ? 'همان پرسش‌هایی که دوستت جواب داده. هر که درست‌تر و تندتر، برنده است.' : 'بازی کن، بعد پیوند را برای دوستانت بفرست تا همان پنج پرسش را جواب بدهند.'}</p>}
      </header>

      {phase === 'loading' && <p className="du-wait" role="status">در حال آوردن دوئل…</p>}

      {phase === 'intro' && (
        <section className="du-box du-intro">
          {code && duel && <p className="du-meta">{fa(duel.players)} نفر تا حالا بازی کرده‌اند. امتیازها را بعد از بازی خودت می‌بینی.</p>}
          <ul className="du-rules">
            <li>پنج پرسش از تاریخ، استان‌ها و میراث ایران</li>
            <li>شصت ثانیه برای همهٔ پرسش‌ها</li>
            <li>هر پرسش فقط یک بار؛ برگشت ندارد</li>
          </ul>
          <label className="du-name">
            <span>نام تو در جدول <small>(اختیاری)</small></span>
            <input type="text" value={typed} maxLength={NAME_MAX} autoComplete="given-name" placeholder="مثلاً سارا" onChange={(e) => setTyped(e.target.value)} />
          </label>
          <button type="button" className="du-btn is-primary" disabled={!player} onClick={start}>شروع</button>
        </section>
      )}

      {phase === 'play' && seed > 0 && <Game seed={seed} onDone={(p, ms) => void save(p, ms)} onAnswer={(q, kind) => step('duel', 'answer', { q, kind })} />}
      {phase === 'saving' && <p className="du-wait" role="status">در حال شمردن پاسخ‌ها…</p>}

      {phase === 'error' && (
        <section className="du-box du-intro" role="alert">
          <p>{error}</p>
          {pending.current && <button type="button" className="du-btn is-primary" onClick={() => void save(pending.current!.picks, pending.current!.ms)}>دوباره بفرست</button>}
          <a className="du-btn" href="/duel">یک دوئل تازه</a>
        </section>
      )}

      {phase === 'done' && duel && me && shownCode && (
        <>
          <section className="du-box du-result" aria-live="polite">
            <p className="du-big">{fa(me.score)} از {fa(DUEL_QUESTIONS)}</p>
            <p className="du-sub">در {secondsFa(me.ms)} ثانیه{duel.players > 1 ? ` · رتبهٔ ${fa(rank)} از ${fa(duel.players)}` : ''}</p>
            {duel.players === 1 && <p className="du-meta">هنوز کسی جز تو بازی نکرده. پیوند را بفرست؛ هر وقت دوستانت بازی کنند، جدول همین‌جا کامل می‌شود.</p>}
            <Table duel={duel} />
            <Review duel={duel} />
          </section>
          <section className="du-box du-send">
            <h2 className="du-h">{duel.players > 1 ? 'دوستان بیشتری را دعوت کن' : 'حالا دوستانت را دعوت کن'}</h2>
            <ShareCard<DuelSize>
              key={duel.players}
              feature="duel" sizes={DUEL_SIZES} initial="story"
              image={(size) => duelImagePath(shownCode, size, duel.players)} fileName={(size) => duelFileName(shownCode, size)}
              page={duelPagePath(shownCode)} text={duelText(me, duel.host)} title="دوئل تاریخ ایران"
              facts={{ score: me.score, players: duel.players, role: me.host ? 'host' : 'guest' }}
              note="هر کس پیوند را باز کند همین پنج پرسش را می‌گیرد. در جدول فقط نامی می‌آید که خودش بنویسد."
            />
            <a className="du-btn" href="/duel" onClick={() => step('duel', 'new-duel', { from: 'result' })}>یک دوئل تازه با پرسش‌های تازه</a>
          </section>
        </>
      )}
    </div>
  )
}
