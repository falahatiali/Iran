/* One run of a stage, full screen: the canvas, the keys and the touch pad, the pause, and the server's verdict at
 * the end. The page only records what the player did (src/lib/arash/replay.ts); the server plays it again. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { ARROW, CHALLENGES, FEATHER, FLIGHT, STAGE_BY_KEY, bitCount, gateOf, PLAYABLE, type FlightStage, type SiegeStage } from '../../lib/arash/content'
import type { ArashHome, ArashResult, ArashStart } from '../../lib/arash/model'
import { recorder } from '../../lib/arash/replay'
import { BEAT, CMD, H, HELD, W, createSim, resultOf, step, type RunResult, type Sim } from '../../lib/arash/sim'
import { logStep } from '../../lib/featureSteps'
import { fa } from '../../lib/format'
import { startGamePlay } from '../../lib/games/track'
import { arashSubmit } from '../../server/arashApi'
import { mutate } from '../comments/call'
import { animate, draw, feed, loadAssets, newView, type Assets } from './draw'
import { isMuted, play, setMuted, wake } from './sound'

const KEYS: Record<string, number> = { KeyA: HELD.left, ArrowLeft: HELD.left, KeyD: HELD.right, ArrowRight: HELD.right, KeyW: HELD.jump, ArrowUp: HELD.jump, Space: HELD.jump, KeyS: HELD.block, ArrowDown: HELD.block }
const ERRORS: Record<string, string> = {
  network: 'اینترنت قطع شد. دوباره بفرست؛ بازی‌ات نگه داشته شده است.', expired: 'این دور دیر فرستاده شد و دیگر شمرده نمی‌شود.', duplicate: 'این دور پیش‌تر شمرده شده است.',
  unauthorized: 'برای ثبت امتیاز باید وارد شده باشی.', invalid_input: 'سرور این دور را نپذیرفت.', too_many_requests: 'کمی صبر کن و دوباره بفرست.',
}
const say = (e: string) => ERRORS[e] ?? 'ثبت این دور نشد. دوباره بفرست.'

export function Feathers({ bits, size = 22 }: { bits: number; size?: number }) {
  return (
    <span className="ar-feathers" aria-label={`${fa(bitCount(bits))} پر از ۳`}>
      {[FEATHER.done, FEATHER.guard, FEATHER.extra].map((b) => (
        <svg key={b} viewBox="0 0 24 24" width={size} height={size} className={bits & b ? 'is-on' : ''} aria-hidden="true"><path d="M20 3c-7 0-13 4-14 11l-3 7 2 0 2-4c7 1 12-4 13-14zM9 15c2-4 5-7 9-9" fill="currentColor" stroke="#1d1208" strokeWidth="1.2" strokeLinejoin="round" /></svg>
      ))}
    </span>
  )
}

type Phase = 'loading' | 'play' | 'paused' | 'judging' | 'done' | 'failed'

export function ArashGame({ run, onHome, onExit, onPlay }: { run: ArashStart; onHome: (h: ArashHome) => void; onExit: () => void; onPlay: (stage: string) => void }) {
  const stage = STAGE_BY_KEY[run.stage] as SiegeStage | FlightStage
  const canvas = useRef<HTMLCanvasElement>(null)
  const game = useRef<{ sim: Sim; rec: ReturnType<typeof recorder>; held: number; paused: boolean; local: RunResult | null } | null>(null)
  const view = useRef(newView())
  const [phase, setPhase] = useState<Phase>('loading')
  const [verdict, setVerdict] = useState<ArashResult | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [mute, setMute] = useState(isMuted())
  const [type, setType] = useState(0)

  const send = useCallback(async () => {
    const g = game.current
    if (!g?.local) return
    setPhase('judging'); setError(null)
    const r = await mutate(arashSubmit, { code: run.code, log: g.rec.flat, claimed: g.local.score })
    if (r.ok) { setVerdict(r.done); onHome(r.done.home); setPhase('done'); logStep('arash', 'finish', { stage: run.stage, win: r.done.result.win, feathers: bitCount(r.done.result.feathers), score: r.done.result.score }) }
    else { setError(say(r.error)); setPhase('failed') }
  }, [run, onHome])

  const pause = useCallback((on: boolean) => {
    const g = game.current
    if (!g || g.sim.over) return
    g.paused = on
    setPhase(on ? 'paused' : 'play')
  }, [])

  useEffect(() => {
    let raf = 0, dead = false
    const cv = canvas.current!
    const v = view.current
    const scale = Math.min(1.5, window.devicePixelRatio || 1)
    cv.width = W * scale; cv.height = H * scale
    const ctx = cv.getContext('2d')!
    const tracked = startGamePlay({ gameId: 'arash', mode: 'solo', level: stage.no })
    logStep('arash', 'start', { stage: run.stage })
    let assets: Assets | null = null
    const sim = createSim(stage, { seed: run.seed, levels: run.levels, soul: run.soul, people: run.people })
    const rec = recorder()
    const g = { sim, rec, held: 0, paused: false, local: null as RunResult | null }
    game.current = g
    if (stage.mode === 'flight') v.say = { txt: `جانِ نگه‌داشته: ${fa(run.soul)} از ۱۰۰ · مردمِ نجات‌یافته: ${fa(run.people)}`, life: 8 }

    const setHeld = (bit: number, on: boolean) => {
      const next = on ? g.held | bit : g.held & ~bit
      if (next !== g.held) { g.held = next; rec.push(CMD.held, next) }
    }
    const pick = (t: number) => { v.arrowType = v.arrowType === t ? 0 : t; setType(v.arrowType) }
    const point = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H } }
    const limits = stage.mode === 'flight' ? [-1.3, 0.1] as const : [-1.45, 0.4] as const

    const down = (e: PointerEvent) => {
      wake()
      if (g.paused || sim.over || v.aim) return
      const p = point(e)
      if (stage.mode === 'siege' && p.y > H - 62) {
        const i = Math.round((p.x - (W / 2 - 165)) / 110)
        if (i >= 0 && i < 4 && Math.abs(p.x - (W / 2 - 165 + i * 110)) < 52) { v.arrowType = i; setType(i); return }
      }
      if (sim.phase !== 'siege' && sim.phase !== 'aim') return
      cv.setPointerCapture(e.pointerId)
      v.aim = { ang: stage.mode === 'flight' ? -0.55 : -0.15, pow: 0, sx: p.x, sy: p.y, cx: p.x, cy: p.y }
      rec.push(CMD.aim)
    }
    const move = (e: PointerEvent) => {
      const a = v.aim
      if (!a) return
      const p = point(e), dx = a.sx - p.x, dy = a.sy - p.y, d = Math.hypot(dx, dy)
      a.cx = p.x; a.cy = p.y
      if (d > 8) { a.ang = Math.max(limits[0], Math.min(limits[1], Math.atan2(dy, Math.max(1, dx)))); a.pow = Math.min(1, d / 170) }
    }
    const up = () => {
      const a = v.aim
      if (!a) return
      v.aim = null
      if (a.pow < 0.1) { rec.push(CMD.cancel); return }
      rec.push(CMD.fire, Math.round(a.ang * 1000), Math.round(a.pow * 100) + 1000 * v.arrowType)
      if (v.arrowType === ARROW.soul) { v.arrowType = 0; setType(0) }
    }
    const key = (e: KeyboardEvent) => {
      const on = e.type === 'keydown'
      if (e.code === 'Escape' && on) { g.paused = !g.paused; setPhase(g.paused ? 'paused' : 'play'); return }
      if (g.paused || sim.over) return
      const bit = KEYS[e.code]
      if (bit) { e.preventDefault(); wake(); setHeld(bit, on); return }
      if (!on || e.repeat) return
      if (e.code === 'KeyF' || e.code === 'KeyJ') rec.push(CMD.slash)
      else if (e.code === 'ShiftLeft' || e.code === 'ShiftRight' || e.code === 'KeyK') rec.push(CMD.dash)
      else if (e.code === 'KeyE') rec.push(CMD.breath)
      else if (e.code === 'Digit1') pick(ARROW.fire)
      else if (e.code === 'Digit2') pick(ARROW.heavy)
      else if (e.code === 'Digit3') pick(ARROW.soul)
    }
    const pad = (e: Event) => {
      const el = (e.target as HTMLElement).closest<HTMLElement>('[data-pad]')
      if (!el || g.paused || sim.over) return
      e.preventDefault(); wake()
      const on = e.type === 'pointerdown', k = el.dataset.pad!
      if (k in HELD) setHeld(HELD[k as keyof typeof HELD], on)
      else if (on) rec.push(k === 'slash' ? CMD.slash : k === 'dash' ? CMD.dash : CMD.breath)
    }
    const hidden = () => { if (document.hidden && !sim.over && !g.paused) { g.paused = true; setPhase('paused') } }
    const root = cv.parentElement!
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up)
    for (const t of ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave']) root.addEventListener(t, pad, true)
    window.addEventListener('keydown', key); window.addEventListener('keyup', key); document.addEventListener('visibilitychange', hidden)

    let last = performance.now(), acc = 0
    const frame = (now: number) => {
      if (dead) return
      raf = requestAnimationFrame(frame)
      const dt = Math.min(0.1, (now - last) / 1000)
      last = now
      if (!assets) return
      if (!g.paused) {
        if (!sim.over) {
          acc += dt
          let n = 0
          for (; acc >= 1 / 60 && n < 4 && !sim.over; n++, acc -= 1 / 60) {
            step(sim, rec.take(sim.tick + 1)); feed(v, sim)
            if (sim.phase === 'aim' && sim.tick % BEAT === 0) v.sounds.push('beat')
          }
          if (n === 4) acc = 0
          if (sim.end > 0) v.aim = null
        }
        animate(v, sim, dt)
      }
      draw(ctx, sim, v, assets)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      play(v.sounds)
      if (sim.over && !g.local) {
        g.local = resultOf(sim)
        tracked.finish({ outcome: g.local.win ? 'win' : 'loss', score: g.local.score })
        void send()
      }
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0)
    loadAssets().then((a) => { if (dead) return; assets = a; last = performance.now(); setPhase('play') }, () => { if (!dead) { setError('نقاشی‌های بازی بار نشد. اینترنت را ببین و دوباره بیا.'); setPhase('failed') } })
    raf = requestAnimationFrame(frame)
    return () => {
      dead = true; cancelAnimationFrame(raf)
      cv.removeEventListener('pointerdown', down); cv.removeEventListener('pointermove', move); cv.removeEventListener('pointerup', up); cv.removeEventListener('pointercancel', up)
      for (const t of ['pointerdown', 'pointerup', 'pointercancel', 'pointerleave']) root.removeEventListener(t, pad, true)
      window.removeEventListener('keydown', key); window.removeEventListener('keyup', key); document.removeEventListener('visibilitychange', hidden)
    }
    // one run per mount: the parent gives a new key for a new run
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const res = verdict?.result
  const next = res?.win ? PLAYABLE.find((s) => gateOf(s.key) === run.stage) : undefined
  const siege = stage.mode === 'siege'
  return (
    <div className="ar-stage" data-type={type}>
      <canvas ref={canvas} className="ar-canvas" aria-label={`مرحلهٔ ${stage.name}`} />
      <div className="ar-top">
        <button type="button" className="ar-ico" onClick={() => pause(phase !== 'paused')} aria-label="ایست">{phase === 'paused' ? '▶' : 'Ⅱ'}</button>
        <button type="button" className="ar-ico" onClick={() => { setMuted(!mute); setMute(!mute); wake() }} aria-label={mute ? 'صدا روشن' : 'صدا خاموش'}>{mute ? '🔇' : '🔊'}</button>
      </div>
      {(phase === 'play' || phase === 'paused') && (
        <div className="ar-pad" aria-hidden="true">
          {siege ? (
            <>
              <div className="ar-pad-side">
                <button type="button" data-pad="left">◀</button>
                <button type="button" data-pad="right">▶</button>
              </div>
              <div className="ar-pad-side">
                <button type="button" data-pad="block">سپر</button>
                <button type="button" data-pad="slash">شمشیر</button>
                <button type="button" data-pad="jump">پرش</button>
                <button type="button" data-pad="dash">خیز</button>
              </div>
            </>
          ) : (
            <>
              <div className="ar-pad-side"><button type="button" data-pad="jump">باد</button></div>
              <div className="ar-pad-side"><button type="button" data-pad="breath">دَم</button></div>
            </>
          )}
        </div>
      )}
      {phase === 'loading' && <div className="ar-veil"><p className="ar-wait">نقاشی‌ها بار می‌شوند…</p></div>}
      {phase === 'paused' && (
        <div className="ar-veil">
          <div className="ar-card">
            <h2>ایست</h2>
            <p>{stage.how}</p>
            {siege && <p className="ar-dim">پرِ سوم: {CHALLENGES[stage.challenge]}</p>}
            <div className="ar-row">
              <button type="button" className="ar-btn" onClick={() => pause(false)}>ادامه</button>
              <button type="button" className="ar-btn is-ghost" onClick={onExit}>بیرون رفتن</button>
            </div>
            <p className="ar-dim">اگر بیرون بروی این دور شمرده نمی‌شود.</p>
          </div>
        </div>
      )}
      {phase === 'judging' && <div className="ar-veil"><p className="ar-wait">سرور دارد این دور را بازبینی می‌کند…</p></div>}
      {phase === 'failed' && (
        <div className="ar-veil">
          <div className="ar-card">
            <h2>ثبت نشد</h2>
            <p>{error}</p>
            <div className="ar-row">
              {game.current?.local && <button type="button" className="ar-btn" onClick={() => void send()}>دوباره بفرست</button>}
              <button type="button" className="ar-btn is-ghost" onClick={onExit}>بازگشت</button>
            </div>
          </div>
        </div>
      )}
      {phase === 'done' && res && verdict && (
        <div className="ar-veil">
          <div className="ar-card">
            <h2>{res.win ? (siege ? 'ایستادی' : 'مرز همین‌جاست') : 'این بار نشد'}</h2>
            <Feathers bits={res.feathers} size={40} />
            {verdict.fresh > 0 && <p className="ar-new">{fa(bitCount(verdict.fresh))} پرِ تازه</p>}
            <p className="ar-score">{siege ? fa(res.score) : `${fa(Math.floor(res.range / FLIGHT.pxPerFarsang))} فرسنگ`}</p>
            {res.score > verdict.before && verdict.before > 0 && <p className="ar-new">رکورد تازهٔ تو</p>}
            {siege ? (
              <ul className="ar-stats">
                <li><b>{fa(res.kills)}</b> دشمن</li>
                <li><b>{fa(res.shots ? Math.round((Math.min(res.hits, res.shots) / res.shots) * 100) : 0)}٪</b> دقت</li>
                <li><b>{fa(res.trues)}</b> تیرِ راست</li>
                <li><b>{fa(res.people)}</b> نفر در پناه</li>
              </ul>
            ) : (
              <p className="ar-dim">{res.range >= FLIGHT.river ? 'تیر از رود گذشت.' : res.range >= FLIGHT.far ? 'تیر تا نزدیکی رود رفت.' : 'تیر هنوز به رود نرسیده است. جان و مردمِ بیشتری از راه بیاور.'}</p>
            )}
            {siege && !(res.feathers & FEATHER.extra) && res.win && <p className="ar-dim">پرِ سوم: {CHALLENGES[stage.challenge]}</p>}
            <div className="ar-row">
              {next && <button type="button" className="ar-btn" onClick={() => onPlay(next.key)}>مرحلهٔ بعد: {next.name}</button>}
              <button type="button" className={`ar-btn${next ? ' is-ghost' : ''}`} onClick={() => onPlay(run.stage)}>دوباره</button>
              <button type="button" className="ar-btn is-ghost" onClick={onExit}>نقشه</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
