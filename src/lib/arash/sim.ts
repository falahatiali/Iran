/* The simulation of «آرش کمانگیر». One fixed step of 1/60 s, a seeded generator, and inputs that are whole numbers:
 * the same seed, loadout and input log give the same result in every browser and on the server, which is how the
 * server judges a run (src/server/arash/service.ts replays the log; it never trusts a score).
 *
 * No clock, no Math.random, no DOM, and none of the Math functions whose last bit differs between engines
 * (see ./math.ts). What the page draws beyond the state (sparks, floating numbers, sounds) comes from `fx`,
 * a list of things that happened in the step; nothing reads it back. */
import { ARROW, FEATHER, FLIGHT, KINDS, SOUL_COST, loadoutOf, type ArrowType, type FlightStage, type KindKey, type Levels, type Loadout, type SiegeStage } from './content'
import { clamp, dcos, dsin, lerp, rnd, rndIn, rngOf, shuffle, type Rng } from './math'

export const HZ = 60
const DT = 1 / HZ
export const W = 1280
export const H = 720

/** held buttons, as bits */
export const HELD = { left: 1, right: 2, jump: 4, block: 8 } as const
/** commands of the input log: [tick, command, a, b] */
export const CMD = { held: 0, aim: 1, fire: 2, slash: 3, dash: 4, cancel: 5, breath: 6 } as const
export type InputEvent = readonly [tick: number, cmd: number, a: number, b: number]

/** what a run is played with; the server makes it and keeps it with the run */
export interface RunConfig {
  seed: number
  levels: Levels
  /** flight only: the life kept on the way (0..100) and the people saved */
  soul: number
  people: number
}

export interface Fx { t: string; x?: number; y?: number; n?: number; k?: string; flag?: boolean }

export interface Ent {
  id: number; k: KindKey; x: number; y: number; s: number; hp: number; hp0: number; speed: number
  stopX: number; range: number; ph: number; stun: number; kbv: number; lunge: number; atk: number; aimT: number
  thrown: boolean; hold: boolean; atW: boolean; duel: boolean; shield: boolean; flash: number
}
export interface Arrow { x: number; y: number; vx: number; vy: number; type: ArrowType; crit: boolean; pierce: number; stuck: boolean; life: number; last: number }
export interface Shot { x: number; y: number; vx: number; vy: number; spear: boolean; stuck: boolean; life: number }
export interface Hop { t: number; to: 0 | 1; x0: number; y0: number; s0: number }

export interface Arash {
  x: number; gy: number; s: number; jy: number; vy: number; hp: number; inv: number; kb: number; onField: boolean; hop: Hop | null
  mv: number; walk: number; slash: number; sdur: number; scd: number; ci: number; lastSlash: number; hitDone: boolean; buf: boolean
  block: boolean; blockT: number; parry: number; dash: number; dcd: number; ddir: number; slam: boolean
  /** the tick the bow began to be drawn, or -1 */
  aimAt: number; cool: number; rec: number
}

export interface Stats { shots: number; hits: number; heads: number; trues: number; kills: number; comboMax: number; special: number; wentDown: boolean }

export interface RunResult {
  win: boolean; score: number; feathers: number; life: number; objective: number; people: number
  /** flight: how far the arrow went, px */
  range: number; waves: number; ticks: number
  shots: number; hits: number; heads: number; trues: number; kills: number; comboMax: number
}

export interface Sim {
  stage: SiegeStage | FlightStage
  cfg: RunConfig
  L: Loadout
  rng: Rng
  tick: number
  held: number
  a: Arash
  ents: Ent[]
  arrows: Arrow[]
  shots: Shot[]
  nextId: number
  wave: number
  queue: KindKey[]
  spawnT: number
  fight: boolean
  rest: number
  objective: number
  score: number
  combo: number
  quiver: { fire: number; heavy: number }
  stats: Stats
  /** seconds left of the closing beat; 0 while the run is live */
  end: number
  won: boolean
  over: boolean
  /** flight */
  phase: 'siege' | 'aim' | 'fly' | 'landed'
  dart: { x: number; y: number; vx: number; vy: number; crit: boolean } | null
  breaths: number
  breathCd: number
  glide: number
  range: number
  fx: Fx[]
}

/* ---- the fortress stage: where things stand on the 1280 x 720 painting ---- */
const WALL = { x0: 170, x1: 470, gy: 602, s: 2.28, landX: 440 }
const FIELD = { x0: 790, x1: 1235, gy: 650, s: 1.42, landX: 850 }
const WALL_EDGE = 716
const GRAVITY = 620
/** per-step decay of a knock-back (0.002 and 0.01 per second in the first sketch) */
const KB_ARASH = 0.9016, KB_ENT = 0.9261
/** hit circles of a foot soldier: x, y, radius, and 1 for the head */
const HITS: readonly (readonly [number, number, number, number])[] = [[0, -68, 17, 0], [0, -30, 13, 0], [0, -110, 12, 1]]
const BASE_DMG = [1, 3, 3, 6] as const

/** the mountain and plain the last arrow flies over */
const ridge = (x: number, seed: number, amp: number, f: number) => amp * (0.5 * dsin(x * f + seed) + 0.3 * dsin(x * f * 2.3 + seed * 1.7) + 0.2 * dsin(x * f * 5.1 + seed * 2.9))
export function terrain(x: number): number {
  const s = clamp((x - 330) / 1100, 0, 1), sm = s * s * (3 - 2 * s)
  return 300 + 345 * sm + ridge(x, 3, 14 * sm, 0.006) + (x < 330 ? ridge(x, 5, 3, 0.05) : 0)
}
export const PEAK_X = 230

export function createSim(stage: SiegeStage | FlightStage, cfg: RunConfig): Sim {
  const L = loadoutOf(cfg.levels)
  const siege = stage.mode === 'siege'
  const a: Arash = {
    x: siege ? 290 : PEAK_X, gy: siege ? WALL.gy : terrain(PEAK_X), s: siege ? WALL.s : 1.05, jy: 0, vy: 0, hp: 100, inv: 0, kb: 0, onField: false, hop: null,
    mv: 0, walk: 0, slash: 0, sdur: 0.24, scd: 0, ci: 0, lastSlash: -9, hitDone: true, buf: false,
    block: false, blockT: 9, parry: 0, dash: 0, dcd: 0, ddir: 1, slam: false, aimAt: -1, cool: 0, rec: 0,
  }
  return {
    stage, cfg, L, rng: rngOf(cfg.seed), tick: 0, held: 0, a, ents: [], arrows: [], shots: [], nextId: 1,
    wave: -1, queue: [], spawnT: 0, fight: false, rest: 1.5, objective: 100, score: 0, combo: 0,
    quiver: siege ? { fire: stage.quiver.fire + L.extra, heavy: stage.quiver.heavy + L.extra } : { fire: 0, heavy: 0 },
    stats: { shots: 0, hits: 0, heads: 0, trues: 0, kills: 0, comboMax: 0, special: 0, wentDown: false },
    end: 0, won: false, over: false, phase: siege ? 'siege' : 'aim', dart: null,
    breaths: siege ? 0 : Math.min(12, 2 + Math.floor(clamp(cfg.people, 0, 400) / 8)), breathCd: 0,
    glide: siege ? 0 : 60 + Math.floor(clamp(cfg.soul, 0, 100)), range: 0, fx: [],
  }
}

/** how far the bow is drawn right now, 0..1 */
export const drawOf = (s: Sim): number => (s.a.aimAt < 0 ? 0 : Math.min(1, (s.tick - s.a.aimAt) / s.L.drawTicks))
/** true while a release would be a «تیرِ راست» (siege), or falls between two heartbeats (flight) */
export function inTrueWindow(s: Sim): boolean {
  if (s.a.aimAt < 0) return false
  const full = s.tick - s.a.aimAt - s.L.drawTicks
  if (s.phase === 'aim') return full >= 0 && beatGap(s.tick)
  return full >= 5 && full <= 5 + s.L.trueTicks
}
/** the heart beats every 54 ticks; the quiet third between two beats is the moment to release */
export const BEAT = 54
export const beatGap = (tick: number): boolean => { const p = tick % BEAT; return p >= 30 && p < 48 }

function finish(s: Sim, win: boolean) {
  if (s.end > 0 || s.over) return
  s.end = 1.4; s.won = win; s.a.aimAt = -1
  s.fx.push({ t: win ? 'win' : 'lose' })
}

function addKill(s: Sim, e: Ent, zone: boolean) {
  const K = KINDS[e.k]
  s.stats.kills++; s.combo++
  if (s.combo > s.stats.comboMax) s.stats.comboMax = s.combo
  const mult = Math.min(2.5, 1 + 0.25 * (s.combo - 1))
  const pts = Math.round((K.pts * (zone ? 1.5 : 1) * mult) / 10) * 10
  s.score += pts
  e.hp = 0
  s.fx.push({ t: 'kill', x: e.x, y: e.y - 48 * e.s, n: pts, k: e.k, flag: zone })
  if (e.k === 'torch') explode(s, e.x, e.y - 50)
}

/** returns true when the soldier fell */
function damage(s: Sim, e: Ent, dmg: number, zone: boolean, breaksShield: boolean): boolean {
  if (e.hp <= 0) return true
  s.stats.hits++
  if (zone) s.stats.heads++
  if (e.shield && !zone && !breaksShield) {
    e.shield = false; e.stun = 0.3; e.kbv = 150
    s.fx.push({ t: 'shield', x: e.x, y: e.y - 66 * e.s })
    return false
  }
  e.hp -= dmg
  if (e.hp <= 0) { addKill(s, e, zone); return true }
  e.flash = 0.15; e.stun = 0.35; e.kbv = 200
  s.fx.push({ t: 'hit', x: e.x, y: e.y - 150 * e.s, flag: zone })
  return false
}

function explode(s: Sim, x: number, y: number) {
  s.fx.push({ t: 'boom', x, y })
  for (const e of s.ents) {
    if (e.hp <= 0) continue
    const dx = e.x - x, dy = e.y - 48 * e.s - y
    if (dx * dx + dy * dy < 125 * 125) damage(s, e, 3, false, true)
  }
}

/** a blow or a missile reaches Arash; the answer says what the shield did */
function hurt(s: Sim, d: number, kind: 'melee' | 'heavy' | 'arrow'): 'parry' | 'block' | 'hit' | 'none' {
  const a = s.a
  if (a.inv > 0 || s.end > 0) return 'none'
  if (a.block) {
    if (a.blockT < 0.24) { a.parry = 1; s.fx.push({ t: 'parry', x: a.x, y: a.gy - 84 * a.s }); return 'parry' }
    a.kb = -150
    d *= kind === 'heavy' ? 0.3 : 0
    s.fx.push({ t: 'block', x: a.x, y: a.gy - 84 * a.s })
    if (d <= 0) return 'block'
  }
  a.hp -= d; a.inv = 0.9; a.kb = -300; a.aimAt = -1
  s.combo = 0
  const lose = Math.min(50, s.score)
  s.score -= lose
  s.fx.push({ t: 'hurt', x: a.x, y: a.gy - 170, n: lose })
  if (a.hp <= 0) { a.hp = 0; finish(s, false) }
  return 'hit'
}

function strikeGuard(s: Sim, e: Ent, d: number, torch: boolean) {
  s.objective -= d
  s.fx.push({ t: torch ? 'torchwall' : 'wall', x: e.x - 80, y: e.y - 60 })
  if (s.objective <= 0) { s.objective = 0; finish(s, false) }
}

function fire(s: Sim, angleMrad: number, powerPct: number, wanted: number) {
  const a = s.a, L = s.L
  if (a.aimAt < 0) return
  const held = s.tick - a.aimAt
  a.aimAt = -1
  const pow = Math.min(clamp(powerPct, 0, 100) / 100, Math.min(1, held / L.drawTicks))
  if (pow < 0.12) return
  const full = held - L.drawTicks
  if (s.phase === 'aim') {
    const ang = clamp(angleMrad, -1300, 100) / 1000
    const crit = pow >= 0.97 && full >= 0 && beatGap(s.tick)
    const v = 900 * (0.75 + 0.25 * pow) * (0.8 + 0.5 * clamp(s.cfg.soul, 0, 100) / 100) * L.speed * (crit ? 1.1 : 1)
    s.dart = { x: a.x + (4 + dcos(ang) * 60) * a.s, y: a.gy + (-96 + dsin(ang) * 60) * a.s, vx: dcos(ang) * v, vy: dsin(ang) * v, crit }
    s.phase = 'fly'; s.stats.shots = 1; a.rec = 0.18
    if (crit) s.stats.trues = 1
    s.fx.push({ t: 'shoot', flag: crit })
    return
  }
  const ang = clamp(angleMrad, -1450, 400) / 1000
  let type: ArrowType = ARROW.plain
  if (wanted === ARROW.fire && s.quiver.fire > 0 && !(s.stage.mode === 'siege' && s.stage.rain)) { type = ARROW.fire; s.quiver.fire-- }
  else if (wanted === ARROW.heavy && s.quiver.heavy > 0) { type = ARROW.heavy; s.quiver.heavy-- }
  else if (wanted === ARROW.soul && a.hp > SOUL_COST) { type = ARROW.soul; a.hp -= SOUL_COST; s.fx.push({ t: 'soul', x: a.x, y: a.gy - 170 }) }
  if (type !== ARROW.plain) s.stats.special++
  const crit = pow >= 0.97 && full >= 5 && full <= 5 + L.trueTicks
  const v = (430 + pow * 800) * L.speed * (crit ? 1.25 : 1) * (type === ARROW.heavy ? 0.85 : 1)
  const y0 = a.gy + a.jy
  s.arrows.push({
    x: a.x + (4 + dcos(ang) * 60) * a.s, y: y0 + (-96 + dsin(ang) * 60) * a.s, vx: dcos(ang) * v, vy: dsin(ang) * v,
    type, crit, pierce: (type === ARROW.soul ? 99 : type === ARROW.heavy ? 1 : 0) + (crit ? 1 : 0), stuck: false, life: 0, last: 0,
  })
  s.stats.shots++
  if (crit) s.stats.trues++
  a.cool = L.coolTicks * DT; a.rec = 0.18
  s.fx.push({ t: 'shoot', flag: crit, n: type })
}

function slash(s: Sim) {
  const a = s.a
  if (s.end > 0 || a.hop) return
  if (a.scd > 0) { a.buf = true; return }
  if (a.jy < -40) { a.slam = true; a.vy = 950; return }
  const now = s.tick * DT
  a.ci = now - a.lastSlash < 0.6 ? (a.ci + 1) % 3 : 0
  a.lastSlash = now
  a.sdur = a.slash = a.ci === 2 ? 0.34 : 0.24
  a.scd = a.sdur * 0.8; a.hitDone = false; a.kb += a.ci === 2 ? 380 : 110; a.aimAt = -1
  s.fx.push({ t: 'slash', n: a.ci })
}

function swordHit(s: Sim) {
  const a = s.a, heavy = a.ci === 2
  a.hitDone = true
  const dmg = (heavy ? 4 : 2) * (a.parry > 0 ? 2 : 1)
  if (a.parry > 0) { a.parry = 0; s.fx.push({ t: 'riposte', x: a.x + 60, y: a.gy - 190 }) }
  const ay = a.gy + a.jy
  let n = 0
  for (const e of s.ents) {
    if (e.hp <= 0) continue
    const dx = e.x - a.x, cy = e.y - 48 * e.s
    if (dx > -40 && dx < (heavy ? 170 : 125) + 30 * e.s && Math.abs(cy - (ay - 60)) < 115) { damage(s, e, dmg, false, true); e.kbv = heavy ? 520 : 240; n++ }
  }
  if (n) s.fx.push({ t: 'cut', x: a.x + 90, y: ay - 150, flag: heavy })
}

function slamHit(s: Sim) {
  const a = s.a
  a.slash = a.sdur = 0.26; a.ci = 0; a.hitDone = true; a.scd = 0.3
  s.fx.push({ t: 'slam', x: a.x, y: a.gy })
  for (const e of s.ents) {
    if (e.hp > 0 && Math.abs(e.x - a.x) < 175) { damage(s, e, 3, false, true); if (e.x > a.x) e.kbv = 360; if (e.stun < 0.6) e.stun = 0.6 }
  }
}

function enemyShoot(s: Sim, e: Ent, spear: boolean) {
  const a = s.a
  const sx = e.x - 34 * e.s, sy = e.y - 100 * e.s
  const dx = a.x + rndIn(s.rng, -26, 26) - sx
  const T = clamp(Math.abs(dx) / 560, 0.55, 1.3)
  s.shots.push({ x: sx, y: sy, vx: dx / T, vy: (a.gy - 70 * a.s - sy - 0.5 * GRAVITY * T * T) / T, spear, stuck: false, life: 0 })
  s.fx.push({ t: 'eshoot', x: sx, y: sy })
}

function startWave(s: Sim, stage: SiegeStage) {
  s.wave++
  const w = stage.waves[s.wave]!
  const q: KindKey[] = []
  for (const k of Object.keys(w.q) as KindKey[]) for (let i = 0; i < (w.q[k] ?? 0); i++) q.push(k)
  shuffle(s.rng, q)
  // the leader never opens a wave, and the drum starts early so that silencing it matters
  for (const [k, at] of [['chief', 6], ['drummer', 2]] as const) {
    const i = q.indexOf(k)
    if (i >= 0) { q.splice(i, 1); q.splice(Math.min(at, q.length), 0, k) }
  }
  s.queue = q; s.fight = true; s.spawnT = 2
  s.fx.push({ t: 'wave', n: s.wave })
}

function spawn(s: Sim, k: KindKey) {
  const K = KINDS[k], r = s.rng
  s.ents.push({
    id: s.nextId++, k, x: W + 90, y: rndIn(r, 612, 668), s: K.s * rndIn(r, 0.97, 1.04), hp: K.hp, hp0: K.hp, speed: K.sp * rndIn(r, 0.9, 1.12),
    stopX: k === 'drummer' ? rndIn(r, 1120, 1200) : rndIn(r, 790, 890), range: k === 'archer' ? rndIn(r, 560, 820) : rndIn(r, 520, 760), ph: rndIn(r, 0, 6),
    stun: 0, kbv: 0, lunge: 0, atk: -1, aimT: 0, thrown: false, hold: false, atW: false, duel: false, shield: k === 'shield', flash: 0,
  })
  if (K.bar) s.fx.push({ t: 'big', k })
}

function stepArash(s: Sim) {
  const a = s.a, held = s.end > 0 ? 0 : s.held
  a.inv -= DT; a.scd -= DT; a.slash -= DT; a.dcd -= DT; a.dash -= DT; a.rec -= DT; a.cool -= DT; a.parry -= DT
  if (a.slash > 0 && !a.hitDone && a.slash < a.sdur * 0.55) swordHit(s)
  if (a.buf && a.scd <= 0) { a.buf = false; slash(s) }
  if (a.dash > 0 && !a.hop) a.x += a.ddir * 760 * DT
  const wasBlock = a.block
  a.block = (held & HELD.block) !== 0 && a.jy >= 0 && a.slash <= 0 && a.dash <= 0 && !a.hop
  a.blockT = a.block ? (wasBlock ? a.blockT + DT : 0) : 9
  if (a.block) a.aimAt = -1
  a.mv = ((held & HELD.right) !== 0 ? 1 : 0) - ((held & HELD.left) !== 0 ? 1 : 0)
  a.x += (a.mv * (a.block ? 95 : 240) + a.kb) * DT
  a.kb *= KB_ARASH
  a.walk += (a.mv * 240 * DT) / 125
  if (a.hop) {
    const h = a.hop, to = h.to ? FIELD : WALL
    h.t += DT / 0.55
    const u = Math.min(1, h.t)
    a.x = lerp(h.x0, to.landX, u); a.gy = lerp(h.y0, to.gy, u); a.s = lerp(h.s0, to.s, u)
    a.jy = -(h.to ? 70 : 150) * 4 * u * (1 - u); a.vy = 0; a.block = false; a.aimAt = -1
    if (u >= 1) { a.hop = null; a.onField = h.to === 1; a.jy = 0; if (a.inv < 0.25) a.inv = 0.25; s.fx.push({ t: 'land', x: a.x, y: a.gy }) }
    return
  }
  const zone = a.onField ? FIELD : WALL
  if (!a.onField && a.x > WALL.x1 - 2 && a.mv > 0 && a.jy >= 0) { startHop(s, 1); return }
  if (a.onField && a.x < FIELD.x0 + 2 && a.mv < 0 && a.jy >= 0) { startHop(s, 0); return }
  a.x = clamp(a.x, zone.x0, zone.x1)
  if ((held & HELD.jump) !== 0 && a.jy >= 0) { a.vy = -620; s.fx.push({ t: 'jump' }) }
  a.vy += 1700 * DT
  a.jy = Math.min(0, a.jy + a.vy * DT)
  if (a.jy >= 0) { a.vy = 0; if (a.slam) { a.slam = false; slamHit(s) } }
}

function startHop(s: Sim, to: 0 | 1) {
  const a = s.a
  a.hop = { t: 0, to, x0: a.x, y0: a.gy, s0: a.s }
  a.aimAt = -1; a.block = false
  if (to) s.stats.wentDown = true
  s.fx.push({ t: 'hop', n: to })
}

function stepArrows(s: Sim, wind: number) {
  const a = s.a
  const next: Arrow[] = []
  outer: for (const ar of s.arrows) {
    if (ar.stuck) { ar.life -= DT; if (ar.life > 0) next.push(ar); continue }
    for (let k = 0; k < 3; k++) {
      const h = DT / 3
      if (ar.type !== ARROW.soul) ar.vx += wind * h
      ar.vy += GRAVITY * h; ar.x += ar.vx * h; ar.y += ar.vy * h
      for (const e of s.ents) {
        if (e.hp <= 0 || ar.last === e.id) continue
        let zone = -1
        for (const [cx, cy, r, z] of HITS) {
          const dx = ar.x - (e.x - cx * e.s), dy = ar.y - (e.y + cy * e.s), rr = r * e.s + 3
          if (dx * dx + dy * dy < rr * rr) { zone = z; break }
        }
        if (zone < 0) continue
        if (ar.type === ARROW.fire) { explode(s, ar.x, ar.y); continue outer }
        const head = zone === 1
        const dead = damage(s, e, (BASE_DMG[ar.type] + (head ? 1 : 0)) * (ar.crit ? 2 : 1) + s.L.dmg, head, ar.type !== ARROW.plain)
        if (ar.crit) a.hp = Math.min(100, a.hp + 2)
        if (!dead && e.kbv < 160) e.kbv = 160
        if (ar.pierce > 0 && (dead || ar.type === ARROW.soul)) { ar.pierce--; ar.last = e.id; continue }
        continue outer
      }
      const gy = ar.x < WALL_EDGE ? 560 : 640 + ((Math.floor(ar.x) * 7) % 30)
      if (ar.y >= gy) {
        ar.y = gy
        if (ar.type === ARROW.fire) { explode(s, ar.x, gy - 10); continue outer }
        ar.stuck = true; ar.life = 5; s.combo = 0
        s.fx.push({ t: 'thud', x: ar.x, y: gy })
        break
      }
    }
    if (!ar.stuck && (ar.x > W + 120 || ar.x < -120)) { s.combo = 0; continue }
    next.push(ar)
  }
  s.arrows = next
}

function stepEnts(s: Sim) {
  const a = s.a
  let drum = false
  for (const e of s.ents) if (e.k === 'drummer' && e.hp > 0 && e.x < W) drum = true
  const pace = drum ? 1.35 : 1
  const alive: Ent[] = []
  for (const e of s.ents) {
    if (e.hp <= 0) continue
    const K = KINDS[e.k]
    e.flash -= DT; e.stun -= DT; e.lunge -= DT
    if (e.kbv) { e.x += e.kbv * DT; e.kbv *= KB_ENT; if (e.kbv < 8) e.kbv = 0 }
    const gap = e.x - a.x
    e.duel = a.onField && !a.hop && a.hp > 0 && e.k !== 'torch' && e.k !== 'drummer' && gap < 62 * e.s + 26 && gap > -30
    e.atW = e.x < e.stopX && !e.duel
    e.hold = false
    if (e.stun <= 0) {
      if (e.duel) {
        if (e.atk < 0) e.atk = 0.7
        e.atk -= DT
        if (e.atk <= 0) {
          e.atk = e.k === 'runner' ? 0.9 : 1.35; e.lunge = 0.22
          if (hurt(s, 6 + K.dmg, K.bar ? 'heavy' : 'melee') === 'parry') { e.stun = 1.2; e.kbv = 260 }
        }
      } else if (e.k === 'drummer') {
        e.hold = e.atW
      } else if (e.k === 'archer' && !e.atW) {
        e.hold = gap < e.range && e.x < W - 30
        if (e.hold) { e.aimT += DT; if (e.aimT > 2 && gap > 110) { enemyShoot(s, e, false); e.aimT = 0 } } else e.aimT = 0
      } else if (e.k === 'thrower' && !e.thrown && !e.atW) {
        e.hold = gap < e.range && e.x < W - 40
        if (e.hold) { e.aimT += DT; if (e.aimT > 0.95) { enemyShoot(s, e, true); e.thrown = true; e.hold = false; e.lunge = 0.28 } }
      }
      if (e.atW && e.k === 'torch') { e.hp = 0; strikeGuard(s, e, 14, true); continue }
      if (e.atW && e.k !== 'drummer') {
        if (e.atk < 0) e.atk = 0.8
        e.atk -= DT
        if (e.atk <= 0) { e.atk = 1.3; e.lunge = 0.22; strikeGuard(s, e, K.dmg, false) }
      }
      if (!e.hold && !e.atW && !e.duel) { e.x -= e.speed * pace * DT; e.ph += (e.speed * pace * DT * 0.075) / e.s }
    }
    if (e.hp > 0 && e.x < W + 260) alive.push(e)
  }
  s.ents = alive
}

function stepShots(s: Sim) {
  const a = s.a, ay = a.gy + a.jy
  const next: Shot[] = []
  for (const p of s.shots) {
    if (p.stuck) { p.life -= DT; if (p.life > 0) next.push(p); continue }
    p.vy += GRAVITY * DT; p.x += p.vx * DT; p.y += p.vy * DT
    if (a.dash <= 0 && Math.abs(p.x - a.x) < 22 * a.s && p.y > ay - 125 * a.s && p.y < ay - 4) { hurt(s, p.spear ? 16 : 12, 'arrow'); continue }
    if ((p.x < WALL_EDGE && p.y > 548) || p.y >= 640) { if (p.y > 640) p.y = 640; p.stuck = true; p.life = 3 }
    next.push(p)
  }
  s.shots = next
}

function stepSiege(s: Sim, stage: SiegeStage) {
  stepArash(s)
  stepArrows(s, stage.wind)
  stepEnts(s)
  stepShots(s)
  if (s.end > 0) return
  if (!s.fight) {
    s.rest -= DT
    if (s.rest <= 0) startWave(s, stage)
    return
  }
  s.spawnT -= DT
  if (s.spawnT <= 0 && s.queue.length) {
    const k = s.queue.shift()!
    s.spawnT = stage.waves[s.wave]!.gap * rndIn(s.rng, 0.6, 1.3) * (KINDS[k].bar ? 1.6 : 1)
    spawn(s, k)
    if (k === 'runner' && s.queue[0] === 'runner' && rnd(s.rng) < 0.6) s.spawnT = 0.35
  }
  if (!s.queue.length && !s.ents.length) {
    s.fight = false
    const bonus = 150 * (s.wave + 1)
    s.score += bonus
    s.a.hp = Math.min(100, s.a.hp + 10)
    s.fx.push({ t: 'clear', n: bonus })
    if (s.wave < stage.waves.length - 1) { s.rest = 3; return }
    const acc = s.stats.shots ? Math.min(1, s.stats.hits / s.stats.shots) : 0
    s.score += Math.round(s.objective) * 12 + Math.round(s.a.hp) * 6 + Math.round(acc * 500)
    finish(s, true)
  }
}

function stepFlight(s: Sim) {
  const a = s.a
  a.rec -= DT
  if (s.end > 0 || s.phase !== 'fly' || !s.dart) return
  const d = s.dart, t = s.tick * DT
  s.breathCd--
  const gliding = (s.held & HELD.jump) !== 0 && s.glide > 0 && d.vy > 0
  if (gliding) s.glide--
  const wind = 30 * dsin(t * 0.55 + (s.cfg.seed % 628) / 100) + 16 * dsin(t * 1.37 + 1)
  for (let k = 0; k < 3; k++) {
    const h = DT / 3
    d.vx += wind * h; d.vy += 300 * (gliding ? 0.45 : 1) * h
    d.x += d.vx * h; d.y += d.vy * h
    if (d.y >= terrain(d.x)) {
      d.y = terrain(d.x)
      s.range = Math.max(0, d.x - PEAK_X); s.score = Math.round(s.range); s.phase = 'landed'
      s.fx.push({ t: 'landed', x: d.x, y: d.y, n: s.range })
      finish(s, true)
      return
    }
  }
}

/** One step. `cmds` are this tick's commands (the events of the input log whose tick is the one being made). */
export function step(s: Sim, cmds: readonly InputEvent[]): void {
  if (s.over) return
  s.fx.length = 0
  s.tick++
  for (const c of cmds) {
    const k = c[1]
    if (k === CMD.held) s.held = c[2] & 15
    else if (s.end > 0) continue
    else if (k === CMD.aim) { const a = s.a; if (a.aimAt < 0 && a.cool <= 0 && a.slash <= 0 && !a.block && !a.hop && (s.phase === 'siege' || s.phase === 'aim')) a.aimAt = s.tick }
    else if (k === CMD.cancel) s.a.aimAt = -1
    else if (k === CMD.fire) fire(s, c[2], c[3] % 1000, Math.floor(c[3] / 1000))
    else if (s.phase === 'siege') {
      if (k === CMD.slash) slash(s)
      else if (k === CMD.dash) { const a = s.a; if (a.dcd <= 0 && !a.hop) { a.dash = 0.2; a.dcd = 0.7; a.ddir = a.mv || (a.onField ? -1 : 1); if (a.inv < 0.3) a.inv = 0.3; a.aimAt = -1; s.fx.push({ t: 'dash' }) } }
    } else if (k === CMD.breath && s.phase === 'fly' && s.dart && s.breaths > 0 && s.breathCd <= 0) {
      s.breaths--; s.breathCd = 24; s.dart.vy -= 140; s.dart.vx += 25
      s.fx.push({ t: 'breath', x: s.dart.x, y: s.dart.y })
    }
  }
  if (s.stage.mode === 'siege') stepSiege(s, s.stage); else stepFlight(s)
  if (s.end > 0) { s.end -= DT; if (s.end <= 0) { s.end = 0; s.over = true } }
  else if (s.tick >= s.stage.maxTicks) finish(s, s.stage.mode === 'flight' && s.phase === 'landed')
}

/** the feathers a finished run earned */
function feathersOf(s: Sim): number {
  if (!s.won) return 0
  let f = FEATHER.done
  if (s.stage.mode === 'flight') return f | (s.range >= FLIGHT.far ? FEATHER.guard : 0) | (s.range >= FLIGHT.river ? FEATHER.extra : 0)
  if (s.objective >= 70) f |= FEATHER.guard
  const st = s.stats, c = s.stage.challenge
  const ok = c === 'plain_only' ? st.special === 0 : c === 'life70' ? s.a.hp >= 70 : c === 'acc60' ? st.shots > 0 && st.hits / st.shots >= 0.6 : c === 'on_wall' ? !st.wentDown : st.trues >= 5
  return ok ? f | FEATHER.extra : f
}

export function resultOf(s: Sim): RunResult {
  const st = s.stats, siege = s.stage.mode === 'siege'
  return {
    win: s.won, score: Math.max(0, Math.round(s.score)), feathers: feathersOf(s), life: Math.round(s.a.hp), objective: siege ? Math.round(s.objective) : 0,
    people: siege && s.won ? Math.floor(((s.stage as SiegeStage).people * Math.round(s.objective)) / 100) : 0,
    range: Math.round(s.range), waves: siege ? (s.won ? s.wave + 1 : Math.max(0, s.wave)) : 0, ticks: s.tick,
    shots: st.shots, hits: st.hits, heads: st.heads, trues: st.trues, kills: st.kills, comboMax: st.comboMax,
  }
}
