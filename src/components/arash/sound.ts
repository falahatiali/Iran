/* The game's sounds, made in the browser: a few tones and bursts of noise, no audio files. The context is created
 * on the player's first touch, as browsers require. */
const KEY = 'ih-arash-mute'
let ctx: AudioContext | null = null
let muted = false
try { muted = typeof localStorage !== 'undefined' && localStorage.getItem(KEY) === '1' } catch { /* private mode */ }

export const isMuted = () => muted
export function setMuted(m: boolean) { muted = m; try { localStorage.setItem(KEY, m ? '1' : '0') } catch { /* private mode */ } }
/** call from a tap or a key press */
export function wake() {
  try { ctx ??= new AudioContext(); if (ctx.state === 'suspended') void ctx.resume() } catch { ctx = null }
}

function tone(f0: number, f1: number, dur: number, type: OscillatorType = 'sine', vol = 0.06, at = 0) {
  if (!ctx || muted) return
  const t = ctx.currentTime + at, o = ctx.createOscillator(), g = ctx.createGain()
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur)
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + dur + 0.02)
}
let noiseBuf: AudioBuffer | null = null
function noise(dur: number, freq: number, vol = 0.08) {
  if (!ctx || muted) return
  if (!noiseBuf) { noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1 }
  const t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain()
  src.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur)
  src.connect(f).connect(g).connect(ctx.destination); src.start(t); src.stop(t + dur + 0.02)
}

const SOUNDS: Record<string, () => void> = {
  shoot: () => { noise(0.14, 2400, 0.07); tone(520, 180, 0.12, 'triangle', 0.05) },
  true: () => { noise(0.16, 3200, 0.08); tone(880, 440, 0.2, 'triangle', 0.07); tone(1320, 880, 0.25, 'sine', 0.04, 0.03) },
  hit: () => noise(0.07, 900, 0.07),
  kill: () => { noise(0.1, 600, 0.08); tone(220, 90, 0.16, 'square', 0.03) },
  head: () => { noise(0.1, 1400, 0.09); tone(990, 660, 0.18, 'triangle', 0.06) },
  clang: () => { tone(1500, 900, 0.12, 'square', 0.035); noise(0.06, 4000, 0.05) },
  parry: () => { tone(1800, 1200, 0.2, 'triangle', 0.07); tone(2400, 1800, 0.25, 'sine', 0.04, 0.04) },
  boom: () => { noise(0.5, 180, 0.16); tone(120, 40, 0.45, 'sawtooth', 0.07) },
  hurt: () => { tone(260, 90, 0.25, 'sawtooth', 0.07); noise(0.12, 400, 0.08) },
  thump: () => tone(110, 50, 0.18, 'sine', 0.1),
  thud: () => noise(0.05, 500, 0.035),
  slash: () => noise(0.12, 3000, 0.06),
  eshoot: () => noise(0.1, 1600, 0.035),
  hop: () => tone(300, 520, 0.14, 'sine', 0.04),
  horn: () => { tone(196, 185, 0.7, 'sawtooth', 0.045); tone(294, 277, 0.7, 'sawtooth', 0.03, 0.05) },
  clear: () => { tone(523, 523, 0.14, 'triangle', 0.06); tone(659, 659, 0.14, 'triangle', 0.06, 0.12); tone(784, 784, 0.25, 'triangle', 0.06, 0.24) },
  soul: () => { tone(330, 990, 0.5, 'sine', 0.07); tone(495, 1485, 0.5, 'sine', 0.035) },
  breath: () => noise(0.4, 1200, 0.07),
  landed: () => { noise(0.3, 300, 0.12); tone(392, 392, 0.6, 'triangle', 0.06, 0.1); tone(587, 587, 0.9, 'triangle', 0.06, 0.3) },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, f, 0.3, 'triangle', 0.06, i * 0.14)),
  lose: () => [392, 330, 262].forEach((f, i) => tone(f, f * 0.97, 0.4, 'sawtooth', 0.04, i * 0.2)),
  beat: () => tone(70, 45, 0.12, 'sine', 0.12),
}
/** plays the sounds a frame asked for, each name once */
export function play(names: string[]) {
  if (!names.length) return
  if (ctx && !muted) for (const n of new Set(names)) SOUNDS[n]?.()
  names.length = 0
}
