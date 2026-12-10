import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { dualLabel, isoDate, parseIso } from '../../lib/daily/calendar'
import { applyGuess, archiveDates, candlesLeft, dayBefore, EMPTY_STATE, MAX_GUESSES, potentialScore, puzzleNumber, runOn, shareText, streakMultiplier, visibleClues, type ChistanState, type Puzzle, type Reveal } from '../../lib/chistan/game'
import { play, setSoundOn, soundOn } from '../../lib/chistan/sound'
import { fa } from '../../lib/format'
import { trackEvent } from '../../lib/metrics'
import { SITE_URL } from '../../lib/seo'
import { track } from '../../lib/engagement'
import { useProgress } from '../../lib/progress/useProgress'
import { getChistan, judgeChistan, revealChistan } from '../../server/dailyApi'
import { useTehranDay } from '../daily/useTehranDay'
import { Burst } from './Burst'
import { Candles } from './Candles'
import { ClueCard } from './ClueCard'
import { EndCard } from './EndCard'
import { GuessRow } from './GuessRow'
import { Picker, type Guessable } from './Picker'
import { StatsPanel } from './StatsPanel'
import { Veil } from './Veil'
import { WEB_HOST, type ChistanHost } from './host'
import './chistan.css'

function SoundToggle() {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(soundOn()), [])
  return (
    <button type="button" className="ch-sound" aria-pressed={on} onClick={() => { setSoundOn(!on); setOn(!on); if (!on) play('pick') }}>
      <span aria-hidden="true">{on ? '🔊' : '🔇'}</span> {on ? 'صدا روشن' : 'صدا خاموش'}
    </button>
  )
}

/** «چیستان تاریخ»: one hidden figure a day speaking in riddles, six candles for six guesses, a clue for every candle
 * blown out, points that shrink with each miss and grow with a daily run, a shareable grid and an archive. */
export function ChistanPage({ requested, host = WEB_HOST }: { requested?: string; host?: ChistanHost }) {
  const day = useTehranDay()
  const today = day ? isoDate(day.today) : null
  const date = today && requested && parseIso(requested) && requested <= today && puzzleNumber(requested) >= 1 ? requested : today
  const [data, setData] = useState<{ puzzle: Puzzle; guessable: Guessable[] } | null>(null)
  const [failed, setFailed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [answer, setAnswer] = useState<Reveal | null>(null)
  const [copied, setCopied] = useState(false)
  const [shake, setShake] = useState(0)
  const [burst, setBurst] = useState(0)
  const [fresh, setFresh] = useState(-1)
  const [said, setSaid] = useState('')
  const [state, save] = useProgress<ChistanState>('chistan', EMPTY_STATE)
  const started = useRef<string | null>(null)

  useEffect(() => {
    if (!date) return
    let live = true
    setData(null); setFailed(false); setAnswer(null); setFresh(-1)
    getChistan({ data: { date } }).then((r) => { if (live) { if (r) setData(r); else setFailed(true) } }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [date])

  const result = date && state ? state.days[date] : undefined
  useEffect(() => {
    if (!date || !result?.done || answer) return
    revealChistan({ data: { date } }).then((r) => setAnswer(r)).catch(() => undefined)
  }, [date, result?.done, answer])
  useEffect(() => {
    if (!shake) return
    const t = window.setTimeout(() => setShake(0), 650)
    return () => window.clearTimeout(t)
  }, [shake])

  const share = async () => {
    const r = date && state ? state.days[date] : undefined
    if (!date || !state || !r) return
    const streak = runOn(state, date)
    if (host.share && await host.share(date, r, streak)) { track('share', { method: 'telegram', content_type: 'game_result' }); return }
    const text = shareText(date, r, `${SITE_URL}/chistan`, streak)
    track('share', { method: 'copy_text', content_type: 'game_result' })
    try {
      if (navigator.share && matchMedia('(pointer: coarse)').matches) { await navigator.share({ text }); return }
      await navigator.clipboard.writeText(text)
      setCopied(true); window.setTimeout(() => setCopied(false), 1800)
    } catch { /* cancelled */ }
  }
  // the host (the Telegram Mini App) may offer sharing on its own button once the game is over
  const latestShare = useRef(share)
  useEffect(() => { latestShare.current = share })
  const over = !!result?.done
  useEffect(() => {
    const ready = host.onShareReady
    if (!ready) return
    ready(over ? () => void latestShare.current() : null)
    return () => ready(null)
  }, [host, over])

  if (!date || !state) return <div className="ch-wrap"><div className="ch-skel" aria-busy="true" /></div>

  const used = new Set(result?.guesses.map((g) => g.id) ?? [])
  const total = data?.puzzle.clues.length ?? MAX_GUESSES
  const shown = data ? visibleClues(result, total) : 1
  const label = dualLabel(parseIso(date)!)
  const isToday = date === today
  // the run the reader carries into this puzzle, and the one it ends with once won
  const before = runOn(state, dayBefore(date))
  const run = runOn(state, date)
  const prize = potentialScore(result, before)
  const left = candlesLeft(result)

  const guess = async (g: Guessable) => {
    if (busy || result?.done) return
    if (started.current !== date) { started.current = date; track('game_start', { game: 'chistan', puzzle: puzzleNumber(date) }) }
    setBusy(true)
    try {
      const f = await judgeChistan({ data: { date, id: g.id } })
      if (!f) return
      const next = applyGuess(result, f)
      save({ ...state, days: { ...state.days, [date]: next } })
      host.feel?.(f.correct ? 'win' : next.done ? 'lose' : 'wrong')
      if (f.correct) { setBurst((b) => b + 1); play('win'); setSaid(`درست است! پاسخ ${f.name} بود.`) }
      else if (next.done) { setShake((s) => s + 1); play('lose'); setSaid('آخرین شمع هم خاموش شد. بازی تمام شد.') }
      else { setShake((s) => s + 1); setFresh(next.guesses.length); play('wrong'); window.setTimeout(() => play('open'), 380); setSaid(`${f.name} نبود. سرنخ ${fa(next.guesses.length + 1)} گشوده شد.`) }
      if (next.done) track('game_finish', { game: 'chistan', puzzle: puzzleNumber(date), won: next.won ? 1 : 0, guesses: next.guesses.length })
      if (next.done && next.won) trackEvent('chistan_solved', { guesses: next.guesses.length, where: 'game' })
    } finally { setBusy(false) }
  }
  return (
    <div className={`ch-wrap${left === 1 && !result?.done ? ' is-tense' : ''}`}>
      <Burst fire={burst} />
      <p className="sr-only" aria-live="assertive">{said}</p>
      <header className="ch-head">
        <div className="ch-topbar">
          <p className="ch-kicker">بازی روزانه · شمارهٔ {fa(puzzleNumber(date))}</p>
          <SoundToggle />
        </div>
        <h1 className="ch-title">چیستان تاریخ</h1>
        <p className="ch-sub">{isToday ? 'چیستان امروز' : 'از بایگانی'} · {label.weekday} {label.jalali}</p>
      </header>

      <section className={`ch-stage${shake ? ' is-shake' : ''}`} aria-label="صحنهٔ بازی">
        <Veil opened={shown} done={!!result?.done} won={!!result?.won} photo={answer?.photo} name={answer?.name} />
        {result?.done && answer ? (
          <>
            <p className="ch-whoami is-named">{answer.name}</p>
            <p className="ch-tagline">{result.won ? 'رازم گشوده شد. پرونده‌ام در انتظار شماست.' : 'این بار در پرده ماندم. پرونده‌ام را بخوانید تا فردا مرا زودتر بشناسید.'}</p>
          </>
        ) : (
          <>
            <p className="ch-whoami">من کیستم؟</p>
            <p className="ch-tagline">شش شمع، شش سرنخ. هر حدس نادرست شمعی را خاموش می‌کند و پرده‌ای دیگر از رازم برمی‌دارد.</p>
          </>
        )}
        <Candles left={left} />
        {!result?.done && (
          <p className="ch-prize" aria-live="polite">
            <span>جایزهٔ این چیستان</span>
            <b key={prize} className="ch-prize-n">⭐ {fa(prize)}</b>
            {before > 0 && <em>{`×${fa(streakMultiplier(before + 1).toFixed(1).replace('.', '٫'))}`} برای {fa(before)} روز پیاپی</em>}
          </p>
        )}
      </section>

      <details className="ch-how">
        <summary>راهنمای بازی</summary>
        <p>هر روز یکی از فرمانروایان ایران پشت پرده پنهان می‌شود و با زبان خودش، در قالب چیستان، از روزگارش می‌گوید. نخستین سرنخ دشوارترین است و هر سرنخ تازه آسان‌تر از پیشین. نام فرمانروایی را حدس بزنید؛ با هر حدس نادرست یکی از {fa(MAX_GUESSES)} شمع خاموش و سرنخ بعدی گشوده می‌شود.</p>
        <p>🟩 درست · 🟨 همان دودمان · 🟥 دودمانی دیگر · ⬆️ پاسخ پس از حدس شما به قدرت رسید · ⬇️ پاسخ پیش‌تر. دماسنج کنار هر حدس می‌گوید در زمان چقدر نزدیک شده‌اید: سرد، خنک، گرم یا داغ.</p>
        <p>امتیاز: با یک حدس ۶۰۰، و با هر حدس بیشتر صد امتیاز کمتر. هر روز پیاپی که ببرید، امتیازتان یک‌دهم بیشتر می‌شود، تا دو برابر.</p>
        <p>سرنخ‌ها از رویدادهای مستند پرونده‌های همین سایت برداشته شده‌اند و منبع هر یک زیر آن آمده است. تنها جملهٔ آغازین هر سرنخ، که به زبان خود فرمانرواست، از ماست و ادعایی تاریخی در خود ندارد.</p>
      </details>

      {failed && <p className="ch-note">چیستان بارگذاری نشد. کمی بعد دوباره سر بزنید.</p>}
      {data && (
        <>
          <ol className="ch-clues">
            {data.puzzle.clues.map((c, i) => <ClueCard key={i} n={i + 1} clue={c} open={i < shown} fresh={i === fresh} />)}
          </ol>

          {result && result.guesses.length > 0 && <ol className="ch-guesses" aria-label="حدس‌های شما">{result.guesses.map((f, i) => <GuessRow key={f.id} f={f} n={i} />)}</ol>}

          {!result?.done && (
            <div className={`ch-play${shake ? ' is-shake' : ''}`}>
              <Picker list={data.guessable} used={used} onPick={(g) => void guess(g)} disabled={busy} />
              <p className="ch-left">{fa(MAX_GUESSES - (result?.guesses.length ?? 0))} حدس باقی مانده</p>
            </div>
          )}

          {result?.done && <EndCard result={result} answer={answer} streak={run} isToday={isToday} copied={copied} onShare={() => void share()} />}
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
                <Link to={host.route} search={d === today ? {} : { d }} aria-current={d === date ? 'page' : undefined} className={r?.done ? (r.won ? 'is-won' : 'is-lost') : r ? 'is-half' : ''}>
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
