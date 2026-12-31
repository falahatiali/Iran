/* Everything «آرش کمانگیر» puts on the canvas. The simulation (src/lib/arash/sim.ts) owns the truth; this file only
 * looks at it. What is drawn beyond the state (sparks, floating numbers, the shake, fallen soldiers fading) lives in
 * `View`, is fed from the simulation's `fx` list, and is never read back by the simulation, so it may use the clock
 * and Math.random freely.
 *
 * The fortress and the two figure sheets are paintings (public/games/arash); the last stage's mountain is drawn here. */
import { ARROW, ARROW_NAMES, FLIGHT, KINDS, type KindKey, type SiegeStage } from '../../lib/arash/content'
import { fa } from '../../lib/format'
import { H, PEAK_X, W, beatGap, drawOf, inTrueWindow, terrain, type Arrow, type Ent, type Sim } from '../../lib/arash/sim'

const FONT = 'Vazirmatn, Tahoma, sans-serif'
const GOLD = '#e3c06a', CRIM = '#b3263b'
const BASE = '/games/arash/'

interface Sheet { img: CanvasImageSource; cw: number; ch: number; ax: number; ay: number; fh: number }
export interface Assets { wall: HTMLImageElement; arash: Sheet; spear: Sheet; tints: Partial<Record<KindKey, Sheet>> }

const load = (name: string) => new Promise<HTMLImageElement>((ok, fail) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => fail(new Error(name)); i.src = `${BASE}${name}.webp` })
/** the paintings, loaded once and only when a stage is about to be played */
let assets: Promise<Assets> | null = null
export function loadAssets(): Promise<Assets> {
  assets ??= Promise.all([load('bg-wall'), load('arash'), load('spearman')]).then(([wall, a, s]) => ({
    wall, arash: { img: a, cw: 396, ch: 271, ax: 195, ay: 268, fh: 250 }, spear: { img: s, cw: 389, ch: 217, ax: 203, ay: 214, fh: 208 }, tints: {},
  }))
  assets.catch(() => { assets = null })
  return assets
}
/** the one painted soldier in the colour of its kind, until each kind has a sheet of its own */
function sheetOf(A: Assets, k: KindKey): Sheet {
  const tint = KINDS[k].tint
  if (!tint) return A.spear
  const got = A.tints[k]
  if (got) return got
  const im = A.spear.img as HTMLImageElement, cv = document.createElement('canvas')
  cv.width = im.naturalWidth; cv.height = im.naturalHeight
  const x = cv.getContext('2d')!
  x.drawImage(im, 0, 0); x.globalCompositeOperation = 'multiply'; x.fillStyle = tint; x.fillRect(0, 0, cv.width, cv.height)
  x.globalCompositeOperation = 'destination-in'; x.drawImage(im, 0, 0)
  return (A.tints[k] = { ...A.spear, img: cv })
}

interface Part { x: number; y: number; vx: number; vy: number; life: number; r: number; col: string; g: number; ring?: boolean }
interface Pop { x: number; y: number; txt: string; col: string; life: number; big?: boolean }
interface Corpse { x: number; y: number; k: KindKey; s: number; life: number }
export interface Aim { ang: number; pow: number; sx: number; sy: number; cx: number; cy: number }
export interface View {
  t: number
  parts: Part[]
  pops: Pop[]
  corpses: Corpse[]
  shake: number
  banner: { txt: string; life: number } | null
  say: { txt: string; life: number } | null
  flash: number
  camX: number
  camY: number
  aim: Aim | null
  arrowType: number
  /** names of the sounds this frame asked for; the page plays and empties it */
  sounds: string[]
}
export const newView = (): View => ({ t: 0, parts: [], pops: [], corpses: [], shake: 0, banner: null, say: null, flash: 0, camX: 0, camY: 0, aim: null, arrowType: 0, sounds: [] })

const R = (a: number, b: number) => a + Math.random() * (b - a)
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
function burst(v: View, x: number, y: number, n: number, col: string, sp = 220, g = 500) {
  for (let i = 0; i < n && v.parts.length < 260; i++) { const a = R(0, 6.28), s = R(0.3, 1) * sp; v.parts.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: R(0.3, 0.7), r: R(1.5, 4), col, g }) }
}
const ring = (v: View, x: number, y: number, col: string) => v.parts.push({ x, y, vx: 0, vy: 0, life: 0.35, r: 8, col, g: 0, ring: true })
const pop = (v: View, x: number, y: number, txt: string, col: string, big = false) => { if (v.pops.length < 40) v.pops.push({ x, y, txt, col, life: big ? 1.4 : 1, big }) }

/** Takes what happened in the step just made and turns it into things to see and hear. */
export function feed(v: View, s: Sim): void {
  for (const f of s.fx) {
    const x = f.x ?? 0, y = f.y ?? 0
    switch (f.t) {
      case 'kill': {
        const k = f.k as KindKey, sc = KINDS[k].s
        v.corpses.push({ x, y: y + 48 * sc, k, s: sc, life: 1.2 })
        pop(v, x, y - 40, `${f.flag ? 'سر! ' : ''}+${fa(f.n ?? 0)}`, f.flag ? '#ffe08a' : '#fff3c4', f.flag)
        burst(v, x, y, 10, '#c9432f'); v.sounds.push(f.flag ? 'head' : 'kill'); break
      }
      case 'hit': burst(v, x, y + 80, 6, f.flag ? '#ffe08a' : '#e8d5b0', 160); v.sounds.push('hit'); break
      case 'shield': burst(v, x, y, 12, '#c9c9d6', 260); pop(v, x, y - 60, 'سپر شکست', '#d8d8e6'); v.sounds.push('clang'); break
      case 'boom': ring(v, x, y, '#ffb050'); burst(v, x, y, 26, '#ff8a2a', 320, 200); burst(v, x, y, 12, '#ffe9a8', 200, 100); v.shake = Math.max(v.shake, 7); v.sounds.push('boom'); break
      case 'parry': ring(v, x, y, '#7ee6d9'); pop(v, x, y - 70, 'پاتک!', '#7ee6d9', true); v.sounds.push('parry'); break
      case 'block': burst(v, x + 30, y, 6, '#d8d8e6', 180); v.sounds.push('clang'); break
      case 'hurt': v.flash = 0.35; v.shake = Math.max(v.shake, 8); if (f.n) pop(v, x, y, `−${fa(f.n)}`, '#ff6a5a'); v.sounds.push('hurt'); break
      case 'wall': burst(v, x + 60, y, 8, '#c9a36a', 200); v.shake = Math.max(v.shake, 3); v.sounds.push('thump'); break
      case 'torchwall': ring(v, x + 60, y, '#ff8a2a'); burst(v, x + 60, y, 24, '#ff8a2a', 300, 150); v.shake = Math.max(v.shake, 9); v.sounds.push('boom'); break
      case 'soul': pop(v, x, y, 'تیرِ جان', '#7ee6d9', true); v.sounds.push('soul'); break
      case 'shoot': v.sounds.push(f.flag ? 'true' : 'shoot'); if (f.flag) pop(v, s.a.x + 40, s.a.gy - 200 * (s.a.s / 2.28), 'تیرِ راست!', '#ffe08a'); break
      case 'slash': v.sounds.push('slash'); break
      case 'riposte': pop(v, x, y, 'دو برابر!', '#7ee6d9'); break
      case 'cut': burst(v, x, y + 60, 8, '#fff3c4', 240); if (f.flag) v.shake = Math.max(v.shake, 5); break
      case 'slam': ring(v, x, y, '#fff3c4'); burst(v, x, y, 18, '#c9a36a', 300); v.shake = Math.max(v.shake, 9); v.sounds.push('boom'); break
      case 'eshoot': v.sounds.push('eshoot'); break
      case 'wave': {
        const w = (s.stage as SiegeStage).waves[f.n ?? 0]
        if (w) { v.banner = { txt: w.title, life: 3 }; if (w.say) v.say = { txt: w.say, life: 7 } }
        v.sounds.push('horn'); break
      }
      case 'big': v.banner = { txt: `${KINDS[f.k as KindKey].name} آمد`, life: 2.4 }; v.sounds.push('horn'); break
      case 'clear': pop(v, W / 2, 250, `موج شکست  +${fa(f.n ?? 0)}`, '#8dff9a', true); v.sounds.push('clear'); break
      case 'land': burst(v, x, y, 8, '#c9a36a', 160); v.sounds.push('thump'); break
      case 'hop': case 'jump': case 'dash': v.sounds.push('hop'); break
      case 'thud': v.sounds.push('thud'); break
      case 'breath': ring(v, x, y, '#7ee6d9'); burst(v, x, y, 14, '#bff5ee', 200, 0); v.sounds.push('breath'); break
      case 'landed': ring(v, x, y, '#ffe08a'); burst(v, x, y, 30, '#ffe9a8', 300, 300); v.shake = 10; v.sounds.push('landed'); break
      case 'win': v.banner = { txt: s.stage.mode === 'flight' ? 'مرز همین‌جاست' : 'ایستادی', life: 3 }; v.sounds.push('win'); break
      case 'lose': v.banner = { txt: s.stage.mode === 'flight' ? 'تیر رها نشد' : s.a.hp <= 0 ? 'آرش افتاد' : `${s.stage.guard} از دست رفت`, life: 3 }; v.sounds.push('lose'); break
    }
  }
}

/** Moves the things only the eye sees. `dt` is real seconds. */
export function animate(v: View, s: Sim, dt: number): void {
  v.t += dt; v.shake *= Math.pow(0.002, dt); v.flash -= dt
  for (const p of v.parts) { p.life -= dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.ring) p.r += 260 * dt }
  v.parts = v.parts.filter((p) => p.life > 0)
  for (const p of v.pops) { p.life -= dt; p.y -= 34 * dt }
  v.pops = v.pops.filter((p) => p.life > 0)
  for (const k of v.corpses) k.life -= dt
  v.corpses = v.corpses.filter((k) => k.life > 0)
  if (v.banner && (v.banner.life -= dt) <= 0) v.banner = null
  if (v.say && (v.say.life -= dt) <= 0) v.say = null
  if (s.stage.mode === 'flight') {
    const tx = s.dart ? clamp(s.dart.x - W * 0.42, 0, 1e9) : 0, ty = s.dart ? Math.min(0, s.dart.y - H * 0.42) : 0
    const k = 1 - Math.pow(0.001, dt)
    v.camX += (tx - v.camX) * k; v.camY += (ty - v.camY) * k
  }
}

function spr(c: CanvasRenderingContext2D, S: Sheet, f: number, x: number, y: number, h: number, rot = 0) {
  const k = h / S.fh
  c.save(); c.translate(x, y)
  if (rot) { c.translate(0, -h * 0.45); c.rotate(rot); c.translate(0, h * 0.45) }
  c.drawImage(S.img, (f % 4) * S.cw, (f >> 2) * S.ch, S.cw, S.ch, -S.ax * k, -S.ay * k, S.cw * k, S.ch * k)
  c.restore()
}
function arashFrame(s: Sim): number {
  const a = s.a
  if (a.hp <= 0) return s.end > 0.8 ? 14 : 15
  if (a.inv > 0.55) return a.inv > 0.75 ? 12 : 13
  if (a.block) return 11
  if (a.slash > 0) return 1 - a.slash / a.sdur < 0.3 ? 9 : a.ci === 2 ? 10 : 8
  if (a.aimAt >= 0) { const d = drawOf(s); return d < 0.2 ? 4 : d < 0.65 ? 5 : 6 }
  if (a.rec > 0) return 7
  if (a.mv && a.jy >= 0) return [1, 2, 3, 2][Math.floor(Math.abs(a.walk) * 4) % 4]!
  return 0
}
function entFrame(e: Ent): number {
  if (e.stun > 0) return e.stun > 0.18 ? 10 : 9
  if (e.lunge > 0) return 6
  if (e.hold) return 5
  if (e.atW || e.duel) return e.atk < 0.35 ? 5 : 4
  return Math.floor((e.ph / 6.283) * 6) % 4
}
function drawArrow(c: CanvasRenderingContext2D, x: number, y: number, rot: number, type: number, glow: boolean) {
  c.save(); c.translate(x, y); c.rotate(rot)
  if (glow || type === ARROW.soul) { c.shadowColor = type === ARROW.soul ? '#7ee6d9' : '#ffd97a'; c.shadowBlur = 18 }
  c.strokeStyle = type === ARROW.soul ? '#c9fff8' : glow ? '#ffe9a8' : '#1a0e08'; c.lineWidth = type === ARROW.heavy ? 3.6 : 2.2
  c.beginPath(); c.moveTo(-58, 0); c.lineTo(-4, 0); c.stroke()
  c.fillStyle = type === ARROW.fire ? '#ff8a2a' : type === ARROW.heavy ? '#d9d4cc' : GOLD
  c.beginPath(); c.moveTo(0, 0); c.lineTo(-11, -4); c.lineTo(-8, 0); c.lineTo(-11, 4); c.fill()
  c.fillStyle = glow ? '#fff' : CRIM
  c.beginPath(); c.moveTo(-58, 0); c.lineTo(-64, -5); c.lineTo(-50, -5); c.lineTo(-44, 0); c.lineTo(-50, 5); c.lineTo(-64, 5); c.fill()
  if (type === ARROW.fire) { c.fillStyle = 'rgba(255,170,50,.8)'; c.beginPath(); c.arc(-4, 0, 6 + Math.random() * 3, 0, 7); c.fill() }
  c.restore()
}
function text(c: CanvasRenderingContext2D, txt: string, x: number, y: number, size: number, col: string, weight = 800) {
  c.font = `${weight} ${size}px ${FONT}`; c.lineWidth = Math.max(3, size / 6); c.lineJoin = 'round'; c.strokeStyle = 'rgba(10,8,20,.85)'
  c.strokeText(txt, x, y); c.fillStyle = col; c.fillText(txt, x, y)
}
function bar(c: CanvasRenderingContext2D, x: number, y: number, w: number, v: number, col: string, label: string) {
  c.fillStyle = 'rgba(10,8,20,.62)'; c.beginPath(); c.roundRect(x, y, w, 20, 10); c.fill()
  c.fillStyle = col; c.beginPath(); c.roundRect(x + 3, y + 3, Math.max(0, (w - 6) * clamp(v, 0, 100) / 100), 14, 7); c.fill()
  c.textAlign = 'right'; text(c, label, x + w, y - 8, 17, '#f4ecd8', 700)
}
function vignette(c: CanvasRenderingContext2D) {
  const g = c.createRadialGradient(W / 2, H / 2, H * 0.45, W / 2, H / 2, H * 0.95)
  g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.5)'); c.fillStyle = g; c.fillRect(0, 0, W, H)
}

const LIGHT: Record<SiegeStage['light'], [string, GlobalCompositeOperation] | null> = {
  sunset: null, dusk: ['rgba(60,48,120,.5)', 'multiply'], noon: ['rgba(210,230,255,.16)', 'screen'], storm: ['rgba(40,48,78,.62)', 'multiply'],
}

function drawSiege(c: CanvasRenderingContext2D, s: Sim, v: View, A: Assets) {
  const stage = s.stage as SiegeStage, a = s.a, t = v.t
  c.fillStyle = '#2a1a10'; c.fillRect(0, 0, W, H)
  c.drawImage(A.wall, 0, 0, W, H)
  for (const k of v.corpses) { c.globalAlpha = clamp(k.life * 2, 0, 1); spr(c, sheetOf(A, k.k), 12 + Math.min(3, Math.floor((1 - k.life / 1.2) * 9)), k.x, k.y, 135 * k.s) }
  c.globalAlpha = 1
  const ents = s.ents.slice().sort((p, q) => p.y - q.y)
  for (const e of ents) {
    if (e.hp <= 0) continue
    c.fillStyle = 'rgba(0,0,0,.28)'; c.beginPath(); c.ellipse(e.x, e.y + 2, 40 * e.s, 6 * e.s, 0, 0, 7); c.fill()
    const S = sheetOf(A, e.k), f = entFrame(e)
    spr(c, S, f, e.x, e.y, 135 * e.s)
    if (e.flash > 0) { c.globalCompositeOperation = 'lighter'; c.globalAlpha = 0.6; spr(c, S, f, e.x, e.y, 135 * e.s); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over' }
    if (e.shield) {
      c.fillStyle = '#6f6a78'; c.strokeStyle = '#e3c06a'; c.lineWidth = 3
      c.beginPath(); c.ellipse(e.x - 30 * e.s, e.y - 62 * e.s, 15 * e.s, 34 * e.s, 0, 0, 7); c.fill(); c.stroke()
      c.fillStyle = '#e3c06a'; c.beginPath(); c.arc(e.x - 30 * e.s, e.y - 62 * e.s, 5 * e.s, 0, 7); c.fill()
    }
    if (e.k === 'drummer') {
      c.fillStyle = '#7a4a22'; c.strokeStyle = '#ffe08a'; c.lineWidth = 3
      c.beginPath(); c.ellipse(e.x - 26 * e.s, e.y - 54 * e.s, 20 * e.s, 24 * e.s, 0, 0, 7); c.fill(); c.stroke()
    }
  }
  const light = LIGHT[stage.light]
  if (light) { c.globalCompositeOperation = light[1]; c.fillStyle = light[0]; c.fillRect(0, 0, W, H); c.globalCompositeOperation = 'source-over' }
  if (stage.light === 'storm') { const p = (t * 0.23) % 1; if (p < 0.03 || (p > 0.06 && p < 0.075)) { c.fillStyle = 'rgba(220,230,255,.28)'; c.fillRect(0, 0, W, H) } }
  // what glows is drawn after the light of the hour, so it stays bright at dusk
  c.globalCompositeOperation = 'lighter'
  for (const e of ents) {
    if (e.hp <= 0) continue
    if (e.k === 'torch') {
      const fx = e.x - 62 * e.s, fy = e.y - 96 * e.s, g = c.createRadialGradient(fx, fy, 0, fx, fy, 26 + Math.sin(t * 17 + e.ph) * 5)
      g.addColorStop(0, 'rgba(255,230,150,.95)'); g.addColorStop(0.4, 'rgba(255,120,40,.6)'); g.addColorStop(1, 'rgba(255,60,0,0)')
      c.fillStyle = g; c.beginPath(); c.arc(fx, fy, 32, 0, 7); c.fill()
    } else if (e.k === 'drummer' && e.x < W) {
      const p = (t * 1.6) % 1
      c.strokeStyle = `rgba(255,224,138,${0.5 * (1 - p)})`; c.lineWidth = 3; c.beginPath(); c.arc(e.x - 26 * e.s, e.y - 54 * e.s, 24 + p * 70, 0, 7); c.stroke()
    }
  }
  c.globalCompositeOperation = 'source-over'
  c.textAlign = 'center'
  for (const e of ents) {
    if (e.hp <= 0) continue
    if (KINDS[e.k].bar) {
      const bw = (70 * e.s) / 1.5, by = e.y - 150 * e.s
      c.fillStyle = 'rgba(0,0,0,.6)'; c.fillRect(e.x - bw / 2 - 2, by, bw + 4, 9)
      c.fillStyle = e.k === 'chief' ? '#ffd76a' : '#e0503a'; c.fillRect(e.x - bw / 2, by + 2, (bw * Math.max(0, e.hp)) / e.hp0, 5)
    }
    if (e.hold || (e.duel && e.atk < 0.35 && e.stun <= 0)) text(c, '!', e.x, e.y - 156 * e.s, 34, '#ff4433')
  }

  // Arash stands behind the battlement while on the wall, and in front of the wall when he is down in the field
  const low = a.onField || !!a.hop
  const merlon = () => c.drawImage(A.wall, 0, 669.17, 895, 230.83, 0, 535.3, 716, 184.7)
  if (low) { merlon(); c.fillStyle = 'rgba(0,0,0,.3)'; c.beginPath(); c.ellipse(a.x, a.gy + 2, (46 * a.s) / 1.42, 7, 0, 0, 7); c.fill() }
  if (a.inv > 0 && a.hp > 0 && Math.sin(t * 40) > 0) c.globalAlpha = 0.5
  const ang = v.aim ? v.aim.ang : 0
  spr(c, A.arash, arashFrame(s), a.x, a.gy + a.jy + (a.mv ? 0 : Math.sin(t * 2.4) * 1.2), 118.4 * a.s, a.aimAt >= 0 ? clamp(ang * 0.5, -0.4, 0.15) : 0)
  c.globalAlpha = 1
  if (!low) merlon()
  if (a.block) { c.strokeStyle = a.blockT < 0.24 ? '#7ee6d9' : 'rgba(216,216,230,.7)'; c.lineWidth = 4; c.beginPath(); c.arc(a.x + 20 * a.s, a.gy + a.jy - 70 * a.s, 44 * a.s, -1.2, 1.2); c.stroke() }

  drawArrows(c, s.arrows)
  for (const p of s.shots) {
    c.globalAlpha = p.stuck ? clamp(p.life, 0, 1) : 1
    const rot = Math.atan2(p.vy, p.vx)
    if (!p.stuck) { c.strokeStyle = 'rgba(255,90,70,.55)'; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07); c.stroke() }
    if (p.spear) {
      c.save(); c.translate(p.x, p.y); c.rotate(rot); c.strokeStyle = '#3a2414'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(-86, 0); c.lineTo(-6, 0); c.stroke()
      c.fillStyle = '#d9d4cc'; c.beginPath(); c.moveTo(4, 0); c.lineTo(-14, -5); c.lineTo(-10, 0); c.lineTo(-14, 5); c.fill(); c.restore()
    } else drawArrow(c, p.x, p.y, rot, ARROW.plain, false)
  }
  c.globalAlpha = 1
  drawParts(c, v)

  // the bow: how far it is drawn, the window of the true shot, and where the arrow would go
  if (a.aimAt >= 0) {
    const d = drawOf(s), hot = inTrueWindow(s), cx = a.x + 4 * a.s, cy = a.gy + a.jy - 96 * a.s
    c.lineWidth = hot ? 7 : 4; c.strokeStyle = 'rgba(10,8,20,.5)'; c.beginPath(); c.arc(cx, cy, 58 * (a.s / 2.28) + 22, 0, 7); c.stroke()
    c.strokeStyle = hot ? '#7ee6d9' : d >= 1 ? '#ffb050' : '#ffe08a'; if (hot) { c.shadowColor = '#7ee6d9'; c.shadowBlur = 18 }
    c.beginPath(); c.arc(cx, cy, 58 * (a.s / 2.28) + 22, -1.57, -1.57 + 6.283 * d); c.stroke(); c.shadowBlur = 0
    if (v.aim && v.aim.pow > 0.05) {
      const pow = Math.min(v.aim.pow, d), sp = (430 + pow * 800) * s.L.speed * (v.arrowType === ARROW.heavy ? 0.85 : 1)
      let x = a.x + (4 + Math.cos(v.aim.ang) * 60) * a.s, y = a.gy + a.jy + (-96 + Math.sin(v.aim.ang) * 60) * a.s, vx = Math.cos(v.aim.ang) * sp, vy = Math.sin(v.aim.ang) * sp
      for (let i = 0; i < 13; i++) {
        for (let k = 0; k < 3; k++) { vx += stage.wind * 0.012; vy += 620 * 0.012; x += vx * 0.012; y += vy * 0.012 }
        c.globalAlpha = (1 - i / 13) * 0.9; c.fillStyle = v.arrowType === ARROW.fire ? '#ffb050' : v.arrowType === ARROW.soul ? '#7ee6d9' : '#fff3c4'
        c.beginPath(); c.arc(x, y, 4 - i * 0.2, 0, 7); c.fill()
      }
      c.globalAlpha = 1
    }
  }
  drawPull(c, v)
  drawPops(c, v)
}

function drawArrows(c: CanvasRenderingContext2D, arrows: readonly Arrow[]) {
  for (const ar of arrows) {
    const fire = ar.type === ARROW.fire
    if (!ar.stuck) {
      const g = c.createLinearGradient(ar.x, ar.y, ar.x - ar.vx * 0.09, ar.y - ar.vy * 0.09)
      g.addColorStop(0, fire ? 'rgba(255,160,60,.8)' : ar.type === ARROW.soul ? 'rgba(126,230,217,.8)' : 'rgba(255,245,210,.6)'); g.addColorStop(1, 'rgba(255,245,210,0)')
      c.strokeStyle = g; c.lineWidth = fire ? 5 : 3; c.beginPath(); c.moveTo(ar.x, ar.y); c.lineTo(ar.x - ar.vx * 0.09, ar.y - ar.vy * 0.09); c.stroke()
    }
    c.globalAlpha = ar.stuck ? clamp(ar.life, 0, 1) : 1
    drawArrow(c, ar.x, ar.y, Math.atan2(ar.vy, ar.vx), ar.type, ar.crit)
    c.globalAlpha = 1
  }
}
function drawParts(c: CanvasRenderingContext2D, v: View) {
  for (const p of v.parts) {
    c.globalAlpha = clamp(p.life * 2, 0, 1)
    if (p.ring) { c.strokeStyle = p.col; c.lineWidth = (4 * p.life) / 0.35; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.stroke() }
    else { c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill() }
  }
  c.globalAlpha = 1
}
function drawPops(c: CanvasRenderingContext2D, v: View) {
  c.textAlign = 'center'
  for (const p of v.pops) { c.globalAlpha = clamp(p.life * 2, 0, 1); text(c, p.txt, p.x, p.y, p.big ? 34 : 24, p.col) }
  c.globalAlpha = 1
}
/** the line of the finger or mouse pulling the string */
function drawPull(c: CanvasRenderingContext2D, v: View) {
  const a = v.aim
  if (!a) return
  c.strokeStyle = 'rgba(255,243,196,.35)'; c.lineWidth = 2; c.setLineDash([6, 8]); c.beginPath(); c.moveTo(a.sx, a.sy); c.lineTo(a.cx, a.cy); c.stroke(); c.setLineDash([])
  c.fillStyle = 'rgba(255,243,196,.5)'; c.beginPath(); c.arc(a.sx, a.sy, 7, 0, 7); c.fill()
  c.strokeStyle = 'rgba(255,243,196,.8)'; c.beginPath(); c.arc(a.cx, a.cy, 16, 0, 7); c.stroke()
}

const STARS = Array.from({ length: 90 }, (_, i) => { const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x) }; return [r(1) * W, r(2) * 440, 0.6 + r(3) * 1.4, r(4) * 6] as const })
const ridgeY = (x: number, seed: number, amp: number, f: number) => amp * (0.5 * Math.sin(x * f + seed) + 0.3 * Math.sin(x * f * 2.3 + seed * 1.7) + 0.2 * Math.sin(x * f * 5.1 + seed * 2.9))
const hash = (i: number, n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x) }

function drawFlight(c: CanvasRenderingContext2D, s: Sim, v: View, A: Assets) {
  const t = v.t, camX = v.camX, camY = v.camY, a = s.a
  const sky = c.createLinearGradient(0, 0, 0, H)
  for (const [p, col] of [[0, '#060a22'], [0.35, '#231f58'], [0.6, '#70397a'], [0.78, '#e07c5a'], [0.9, '#ffc27a'], [1, '#ffc27a']] as const) sky.addColorStop(p, col)
  c.fillStyle = sky; c.fillRect(0, 0, W, H)
  c.fillStyle = '#fff'
  for (const [x, y, r, p] of STARS) { c.globalAlpha = (0.45 + 0.45 * Math.sin(t * 1.5 + p)) * (1 - y / 440); c.beginPath(); c.arc((x - camX * 0.01 + W * 9) % W, y, r, 0, 7); c.fill() }
  c.globalAlpha = 1
  const gy = 600 - camY * 0.1, sun = c.createRadialGradient(1000, gy, 10, 1000, gy, 460)
  sun.addColorStop(0, 'rgba(255,230,170,.95)'); sun.addColorStop(0.25, 'rgba(255,170,100,.4)'); sun.addColorStop(1, 'rgba(255,150,90,0)'); c.fillStyle = sun; c.fillRect(0, 0, W, H)
  for (const [p, b, amp, f, seed, col] of [[0.04, 520, 80, 0.004, 1, '#4a3279'], [0.1, 560, 60, 0.006, 4, '#33245f'], [0.22, 600, 50, 0.009, 8, '#1f1845']] as const) {
    const base = b - camY * p * 2.2
    c.fillStyle = col; c.beginPath(); c.moveTo(0, H)
    for (let x = 0; x <= W + 12; x += 12) c.lineTo(x, base + ridgeY(x + camX * p, seed, amp, f))
    c.lineTo(W, H); c.fill()
  }
  c.save(); c.translate(0, -camY)
  c.beginPath(); c.moveTo(0, H + 900)
  for (let x = 0; x <= W; x += 8) c.lineTo(x, terrain(x + camX))
  c.lineTo(W, H + 900); c.fillStyle = '#0a0919'; c.fill()
  if (camX < 620) {
    c.beginPath(); c.moveTo(-camX, terrain(0))
    for (let x = 0; x <= 620; x += 10) c.lineTo(x - camX, terrain(x) - 1)
    for (let x = 620; x >= 0; x -= 20) c.lineTo(x - camX, terrain(x) + (40 * (1 - x / 620) + 4) * (0.75 + 0.35 * Math.sin(x * 0.09) + 0.2 * Math.sin(x * 0.23)))
    c.fillStyle = 'rgba(214,220,250,.9)'; c.fill()
  }
  c.textAlign = 'center'
  const r0 = PEAK_X + FLIGHT.river - 150, r1 = PEAK_X + FLIGHT.river + 150
  if (camX + W > r0 - 50 && camX < r1 + 50) {
    const rg = c.createLinearGradient(r0 - camX, 0, r1 - camX, 0)
    rg.addColorStop(0, 'rgba(255,190,120,0)'); rg.addColorStop(0.5, 'rgba(255,200,130,.95)'); rg.addColorStop(1, 'rgba(255,190,120,0)')
    c.fillStyle = rg; c.beginPath()
    for (let x = r0; x <= r1; x += 10) c.lineTo(x - camX, terrain(x) - 1)
    for (let x = r1; x >= r0; x -= 10) c.lineTo(x - camX, terrain(x) + 9 + 3 * Math.sin(x * 0.05 + t * 2))
    c.fill()
    text(c, 'رود', (r0 + r1) / 2 - camX, terrain(r0) - 70, 22, 'rgba(255,225,170,.95)', 600)
  }
  // a stone every ten farsangs, and the homes and trees of the plain
  const step = FLIGHT.pxPerFarsang * 10
  for (let i = Math.max(1, Math.floor(camX / step)); i * step < camX + W + PEAK_X; i++) {
    const x = PEAK_X + i * step, sx = x - camX, y = terrain(x)
    c.fillStyle = 'rgba(255,225,170,.5)'; c.fillRect(sx - 2, y - 34, 4, 34)
    text(c, `${fa(i * 10)} فرسنگ`, sx, y - 44, 16, 'rgba(255,225,170,.8)', 600)
  }
  for (let i = Math.floor(camX / 230) - 1; i < (camX + W) / 230 + 1; i++) {
    const x = i * 230 + hash(i, 1) * 180, k = hash(i, 2)
    if (x < 1350 || (x > r0 - 40 && x < r1 + 40)) continue
    const sx = x - camX, y = terrain(x) + 3, h = 50 + hash(i, 3) * 60
    c.fillStyle = '#0a0919'
    if (k < 0.45) { c.beginPath(); c.ellipse(sx, y - h / 2, h * 0.16, h / 2, 0, 0, 7); c.fill() }
    else if (k < 0.7) { c.fillRect(sx - 3, y - h * 0.5, 6, h * 0.5); c.beginPath(); c.arc(sx, y - h * 0.65, h * 0.32, 0, 7); c.arc(sx - h * 0.2, y - h * 0.5, h * 0.24, 0, 7); c.arc(sx + h * 0.22, y - h * 0.52, h * 0.24, 0, 7); c.fill() }
    else if (k < 0.85) { c.fillRect(sx - 26, y - 22, 52, 24); c.beginPath(); c.arc(sx, y - 22, 17, Math.PI, 0); c.fill(); c.fillStyle = 'rgba(255,200,120,.8)'; c.fillRect(sx - 12, y - 14, 5, 7) }
  }
  c.translate(-camX, 0)
  // Arash on the peak
  if (camX < 700) {
    const ang = v.aim ? v.aim.ang : -0.55
    c.globalAlpha = 0.96
    spr(c, A.arash, s.phase === 'aim' ? arashFrame(s) : 7, a.x, a.gy, 118.4 * a.s, s.phase === 'aim' && a.aimAt >= 0 ? clamp(ang * 0.5, -0.5, 0.15) : -0.2)
    c.globalAlpha = 1
    if (s.phase === 'aim') {
      // the heart: the ring swells with each beat; the quiet between two beats is the moment
      const quiet = beatGap(s.tick), d = drawOf(s), cx = a.x + 4, cy = a.gy - 100
      c.strokeStyle = 'rgba(255,225,150,.35)'; c.lineWidth = 2; c.beginPath(); c.arc(cx, cy, 120, 0, 7); c.stroke()
      c.strokeStyle = quiet && d >= 1 ? '#7ee6d9' : '#ffe08a'; c.lineWidth = quiet ? 6 : 3; c.shadowColor = c.strokeStyle; c.shadowBlur = 20
      c.beginPath(); c.arc(cx, cy, 40 + 80 * d * (quiet ? 1 : 0.86 + 0.14 * Math.sin(t * 20)), 0, 7); c.stroke(); c.shadowBlur = 0
    }
  }
  if (s.dart) {
    const d = s.dart, rot = s.phase === 'landed' ? 0.9 : Math.atan2(d.vy, d.vx)
    if (s.phase === 'fly') {
      const g = c.createLinearGradient(d.x, d.y, d.x - d.vx * 0.16, d.y - d.vy * 0.16)
      g.addColorStop(0, 'rgba(255,233,168,.85)'); g.addColorStop(1, 'rgba(255,233,168,0)')
      c.strokeStyle = g; c.lineWidth = 5; c.beginPath(); c.moveTo(d.x, d.y); c.lineTo(d.x - d.vx * 0.16, d.y - d.vy * 0.16); c.stroke()
    }
    drawArrow(c, d.x, d.y, rot, ARROW.plain, true)
  }
  drawParts(c, v)
  c.restore()
  drawPull(c, v)
  drawPops(c, v)
}

function hud(c: CanvasRenderingContext2D, s: Sim, v: View) {
  c.direction = 'rtl'
  if (s.stage.mode === 'siege') {
    const stage = s.stage
    bar(c, W - 300, 44, 276, s.a.hp, s.a.hp > 35 ? '#3fbf7f' : '#e0503a', 'جانِ آرش')
    bar(c, W - 300, 98, 276, s.objective, s.objective > 40 ? '#e3c06a' : '#e0503a', stage.guard)
    c.textAlign = 'left'
    text(c, fa(Math.max(0, Math.round(s.score))), 26, 50, 34, '#f2d68b')
    text(c, `موج ${fa(Math.max(1, s.wave + 1))} از ${fa(stage.waves.length)}`, 26, 82, 18, '#f4ecd8', 700)
    if (s.combo > 1) text(c, `پیاپی ×${fa(s.combo)}`, 26, 112, 20, '#7ee6d9')
    if (stage.wind) {
      c.textAlign = 'center'
      const x = W / 2, dir = stage.wind > 0 ? 1 : -1, n = Math.min(3, Math.ceil(Math.abs(stage.wind) / 14))
      text(c, 'باد', x, 34, 16, '#f4ecd8', 700)
      c.strokeStyle = '#bff5ee'; c.lineWidth = 3; c.lineCap = 'round'
      for (let i = 0; i < n; i++) { const ax = x + dir * (i * 16 - 8); c.beginPath(); c.moveTo(ax - dir * 7, 44); c.lineTo(ax + dir * 3, 52); c.lineTo(ax - dir * 7, 60); c.stroke() }
    }
    // the quiver
    c.textAlign = 'center'
    const have = [-1, s.quiver.fire, s.quiver.heavy, s.a.hp > 20 ? -2 : 0]
    for (let i = 0; i < 4; i++) {
      const x = W / 2 - 165 + i * 110, y = H - 58, on = v.arrowType === i, n = have[i]!
      c.fillStyle = on ? 'rgba(227,192,106,.92)' : 'rgba(10,8,20,.6)'; c.beginPath(); c.roundRect(x - 50, y, 100, 40, 12); c.fill()
      c.font = `800 15px ${FONT}`; c.fillStyle = on ? '#1d1208' : n === 0 ? 'rgba(244,236,216,.4)' : '#f4ecd8'
      c.fillText(`${ARROW_NAMES[i]!.replace('تیرِ ', '').replace('تیر ', '')}${n > 0 ? ` ${fa(n)}` : n === -2 ? ' −۲۰' : ''}`, x, y + 26)
    }
  } else {
    c.textAlign = 'left'
    const far = s.dart ? Math.max(0, s.dart.x - PEAK_X) : 0
    text(c, `${fa(Math.floor(far / FLIGHT.pxPerFarsang))} فرسنگ`, 26, 54, 36, '#f2d68b')
    c.textAlign = 'right'
    text(c, `دَم: ${fa(s.breaths)}`, W - 26, 50, 22, '#7ee6d9')
    text(c, `نشستن بر باد: ${fa(Math.ceil(s.glide / 6) / 10)} ث`, W - 26, 82, 18, '#f4ecd8', 700)
    if (s.phase === 'aim') { c.textAlign = 'center'; text(c, 'بکش، و میان دو تپشِ دل رها کن', W / 2, H - 40, 22, '#ffe9a8', 700) }
  }
  c.textAlign = 'center'
  if (v.banner) { c.globalAlpha = clamp(v.banner.life * 2, 0, 1); text(c, v.banner.txt, W / 2, 190, 44, '#f2d68b', 900); c.globalAlpha = 1 }
  if (v.say) {
    c.globalAlpha = clamp(v.say.life, 0, 1)
    c.font = `700 19px ${FONT}`
    const w = Math.min(W - 80, c.measureText(v.say.txt).width + 44)
    c.fillStyle = 'rgba(10,8,20,.7)'; c.beginPath(); c.roundRect(W / 2 - w / 2, 214, w, 40, 14); c.fill()
    c.fillStyle = '#f4ecd8'; c.fillText(v.say.txt, W / 2, 241, w - 24); c.globalAlpha = 1
  }
}

export function draw(c: CanvasRenderingContext2D, s: Sim, v: View, A: Assets): void {
  c.save()
  c.direction = 'rtl'
  if (v.shake > 0.3) c.translate(R(-1, 1) * v.shake, R(-1, 1) * v.shake)
  if (s.stage.mode === 'siege') drawSiege(c, s, v, A); else drawFlight(c, s, v, A)
  c.restore()
  vignette(c)
  if (v.flash > 0) { c.fillStyle = `rgba(190,20,40,${v.flash * 0.9})`; c.fillRect(0, 0, W, H) }
  hud(c, s, v)
}
