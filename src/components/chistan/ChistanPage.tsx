import { Link } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import { dualLabel, isoDate, parseIso } from '../../lib/daily/calendar'
import { applyGuess, archiveDates, candlesLeft, dayBefore, EMPTY_STATE, MAX_GUESSES, potentialScore, puzzleNumber, runOn, shareText, streakMultiplier, visibleClues, type ChistanState, type Puzzle, type Reveal } from '../../lib/chistan/game'
import { play, setSoundOn, soundOn } from '../../lib/chistan/sound'
import { fa } from '../../lib/format'
import { offerJoin } from '../join/offer'
import { trackEvent } from '../../lib/metrics'
import { SITE_URL } from '../../lib/seo'
import { track } from '../../lib/engagement'
import { startGamePlay, type GamePlayHandle } from '../../lib/games/track'
import { useProgress } from '../../lib/progress/useProgress'
import { getChistan, judgeChistan, revealChistan } from '../../server/dailyApi'
import { useTehranDay } from '../daily/useTehranDay'
import { markOf, nextUnplayed, timeWindow, type DayMark } from '../../lib/chistan/journey'
import { useSession } from '../comments/session'
import { Arch } from './Arch'
import { Burst } from './Burst'
import { Candles } from './Candles'
import { ClueCard } from './ClueCard'
import { EndCard } from './EndCard'
import { GuessRow } from './GuessRow'
import { FlameIcon, SoundOffIcon, SoundOnIcon, StarIcon } from './icons'
import { Picker, type Guessable } from './Picker'
import { Rail } from './Rail'
import { Hall } from './Hall'
import { GameLeaderboard } from '../games/GameLeaderboard'
import { StatsPanel } from './StatsPanel'
import { TimeStrip } from './TimeStrip'
import { Veil } from './Veil'
import { WEB_HOST, type ChistanHost } from './host'
import './chistan.css'

const ARCHIVE_MARK: Record<DayMark, string> = { won: 'گشوده', lost: 'ناگشوده ماند', open: 'نیمه‌کاره', none: 'بازی نشده' }

function SoundToggle() {
  const [on, setOn] = useState(false)
  useEffect(() => setOn(soundOn()), [])
  return (
    <button type="button" className="ch-sound" aria-pressed={on} onClick={() => { setSoundOn(!on); setOn(!on); if (!on) play('pick') }}>
      {on ? <SoundOnIcon /> : <SoundOffIcon />}<span>{on ? 'صدا روشن' : 'صدا خاموش'}</span>
    </button>
  )
}

/** «چیستان تاریخ»: one hidden figure a day speaking in riddles, six candles for six guesses, a clue for every candle
 * blown out, points that shrink with each miss and grow with a daily run, a shareable grid and an archive. */
export function ChistanPage({ requested, host = WEB_HOST }: { requested?: string; host?: ChistanHost }) {
  const day = useTehranDay()
  const today = day ? isoDate(day.today) : null
  const date = today && requested && parseIso(requested) && requested <= today && puzzleNumber(requested) >= 1 ? requested : today
  const [data, setData] = useState<{ puzzle: Puzzle; guessable: Guessable[]; pool: number } | null>(null)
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
  const playHandle = useRef<GamePlayHandle | null>(null)
  const signedIn = !!useSession().me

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
  const card = async () => {
    const r = date && state ? state.days[date] : undefined
    if (!date || !state || !r) return
    track('share', { method: 'image', content_type: 'game_result' })
    const { shareCard } = await import('./shareCard')
    await shareCard(date, r, runOn(state, date))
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
    if (started.current !== date) {
      started.current = date
      playHandle.current = startGamePlay({ gameId: 'chistan', mode: 'daily' })
      track('game_start', { game: 'chistan', puzzle: puzzleNumber(date) })
    }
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
      if (next.done) {
        playHandle.current?.finish({ outcome: next.won ? 'win' : 'loss', score: next.guesses.length, movesCount: next.guesses.length })
        playHandle.current = null
        track('game_finish', { game: 'chistan', puzzle: puzzleNumber(date), won: next.won ? 1 : 0, guesses: next.guesses.length })
      }
      if (next.done && next.won) { trackEvent('chistan_solved', { guesses: next.guesses.length, where: 'game' }); offerJoin('riddle') }
    } finally { setBusy(false) }
  }
  const list = data?.guessable ?? []
  const win = timeWindow(result?.guesses ?? [], list)
  const clues = data ? data.puzzle.clues.slice(0, shown).map((c, i) => ({ c, n: i + 1 })) : []
  // while the riddle is open the newest clue leads, so it is always the first thing under the stage
  if (!over) clues.reverse()
  return (
    <div className={`ch-wrap${left === 1 && !over ? ' is-tense' : ''}${over ? ' is-over' : ''}`}>
      <Burst fire={burst} />
      <p className="sr-only" aria-live="assertive">{said}</p>
      <header className="ch-head">
        <div className="ch-topbar">
          <p className="ch-kicker">بازی روزانه · شمارهٔ {fa(puzzleNumber(date))}</p>
          <div className="ch-tools">
            {before + run > 0 && <span className="ch-streak" title="روزهای پیاپی"><FlameIcon /><b>{fa(Math.max(before, run))}</b><span className="sr-only">روز پیاپی</span></span>}
            <SoundToggle />
          </div>
        </div>
        <h1 className="ch-title">چیستان تاریخ</h1>
        <p className="ch-sub">{isToday ? 'چیستان امروز' : 'از بایگانی'} · {label.weekday} {label.jalali}</p>
      </header>

      <div className="ch-board">
        <section className={`ch-stage${shake ? ' is-shake' : ''}`} aria-label="صحنهٔ بازی">
          <div className="ch-niche">
            <Arch />
            <Veil opened={shown} done={over} won={!!result?.won} photo={answer?.photo} name={answer?.name} />
          </div>
          <div className="ch-say">
          {over && answer ? (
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
          {!over && (
            <p className="ch-prize" aria-live="polite">
              <span>جایزهٔ این چیستان</span>
              <b key={prize} className="ch-prize-n"><StarIcon size={18} /> {fa(prize)}</b>
              {before > 0 && <em>{`×${fa(streakMultiplier(before + 1).toFixed(1).replace('.', '٫'))}`} برای {fa(before)} روز پیاپی</em>}
            </p>
          )}
          </div>
        </section>

        <div className="ch-col">
          {failed && <p className="ch-note">چیستان بارگذاری نشد. کمی بعد دوباره سر بزنید.</p>}
          {!data && !failed && <div className="ch-skel is-col" aria-busy="true" />}
          {data && (
            <>
              {over && <EndCard result={result} answer={answer} streak={run} isToday={isToday} copied={copied} onShare={() => void share()} onCard={host.share ? undefined : () => void card()} route={host.route} older={nextUnplayed(state, today!, date)} />}
              {!over && <Rail shown={shown} />}
              {over && <h2 className="ch-h2">سرنخ‌های این چیستان</h2>}
              <ol className="ch-clues">
                {(over ? clues : clues.slice(0, 1)).map(({ c, n }) => <ClueCard key={n} n={n} clue={c} fresh={n - 1 === fresh} now={!over && n === shown} />)}
              </ol>

              {!over && <TimeStrip w={win} guesses={result?.guesses ?? []} first={list[0]?.start ?? 0} last={list[list.length - 1]?.start ?? 0} />}
              {result && result.guesses.length > 0 && (
                <>
                  {over && <h2 className="ch-h2">حدس‌های شما</h2>}
                  <ol className="ch-guesses" aria-label="حدس‌های شما">{result.guesses.map((f, i) => <GuessRow key={f.id} f={f} n={i} />)}</ol>
                </>
              )}
              {!over && clues.length > 1 && (
                <>
                  <h2 className="ch-h2">سرنخ‌های پیشین</h2>
                  <ol className="ch-clues is-older">
                    {clues.slice(1).map(({ c, n }) => <ClueCard key={n} n={n} clue={c} fresh={false} now={false} />)}
                  </ol>
                </>
              )}

              {!over && (
                <div className={`ch-play${shake ? ' is-shake' : ''}`}>
                  <Picker list={data.guessable} used={used} onPick={(g) => void guess(g)} disabled={busy} after={win.after?.start} before={win.before?.start} />
                  <p className="ch-left">{fa(MAX_GUESSES - (result?.guesses.length ?? 0))} حدس باقی مانده</p>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <details className="ch-how">
        <summary>راهنمای بازی</summary>
        <p>هر روز یکی از فرمانروایان ایران پشت پرده پنهان می‌شود و با زبان خودش، در قالب چیستان، از روزگارش می‌گوید. نخستین سرنخ دشوارترین است و هر سرنخ تازه آسان‌تر از پیشین. نام فرمانروایی را حدس بزنید؛ با هر حدس نادرست یکی از {fa(MAX_GUESSES)} شمع خاموش و سرنخ بعدی گشوده می‌شود.</p>
        <p>کاشی کنار هر حدس سه رنگ دارد: سبز یعنی درست، زرین یعنی از همان دودمان، و سرخ یعنی از دودمانی دیگر. پیکان روی کاشی می‌گوید پاسخ پس از حدس شما به قدرت رسید یا پیش از آن، و «نوار زمان» بازه‌ای را که پاسخ در آن است روشن نگه می‌دارد. دماسنج کنار هر حدس می‌گوید در زمان چقدر نزدیک شده‌اید: سرد، خنک، گرم یا داغ.</p>
        <p>امتیاز: با یک حدس ۶۰۰، و با هر حدس بیشتر صد امتیاز کمتر. هر روز پیاپی که ببرید، امتیازتان یک‌دهم بیشتر می‌شود، تا دو برابر. امتیازها در گنجینهٔ شما جمع می‌شوند و پایگاهتان را بالا می‌برند.</p>
        <p>سرنخ‌ها از رویدادهای مستند پرونده‌های همین سایت برداشته شده‌اند و منبع هر یک زیر آن آمده است. تنها جملهٔ آغازین هر سرنخ، که به زبان خود فرمانرواست، از ماست و ادعایی تاریخی در خود ندارد.</p>
      </details>

      <StatsPanel state={state} today={today!} signedIn={signedIn} />
      <Hall state={state} pool={data?.pool ?? null} />
      <GameLeaderboard game="chistan" />

      <section className="ch-archive" aria-labelledby="ch-arch-h">
        <h2 id="ch-arch-h">بایگانی چیستان‌ها</h2>
        <ul>
          {archiveDates(today!).map((d) => {
            const r = state.days[d]
            const mark = markOf(r)
            return (
              <li key={d}>
                <Link to={host.route} search={d === today ? {} : { d }} aria-current={d === date ? 'page' : undefined} className={r?.done ? (r.won ? 'is-won' : 'is-lost') : r ? 'is-half' : ''}>
                  <b>#{fa(puzzleNumber(d))}</b>
                  <span>{dualLabel(parseIso(d)!).jalali}</span>
                  <i className={`ch-dot is-${mark}`} role="img" aria-label={ARCHIVE_MARK[mark]} />
                </Link>
              </li>
            )
          })}
        </ul>
      </section>
    </div>
  )
}
