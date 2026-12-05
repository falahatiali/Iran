/* The game's sounds: short tones made on the spot with the Web Audio API (no recordings, nothing to license).
 * Silent until the reader turns them on; the choice is kept on this device. */
export type Cue = 'open' | 'wrong' | 'win' | 'lose' | 'pick'

const KEY = 'iiraan-chistan-sound'
type Note = { f: number; at: number; len: number; type?: OscillatorType; gain?: number }

/** Each cue as notes: frequency (Hz), start and length (s). */
export const CUES: Record<Cue, Note[]> = {
  pick: [{ f: 660, at: 0, len: 0.06, type: 'triangle', gain: 0.05 }],
  open: [{ f: 392, at: 0, len: 0.12, type: 'sine' }, { f: 587, at: 0.08, len: 0.18, type: 'sine' }],
  wrong: [{ f: 196, at: 0, len: 0.18, type: 'sawtooth', gain: 0.05 }, { f: 147, at: 0.12, len: 0.28, type: 'sawtooth', gain: 0.05 }],
  win: [{ f: 523, at: 0, len: 0.16 }, { f: 659, at: 0.12, len: 0.16 }, { f: 784, at: 0.24, len: 0.18 }, { f: 1047, at: 0.38, len: 0.5 }],
  lose: [{ f: 330, at: 0, len: 0.3, type: 'sine' }, { f: 262, at: 0.25, len: 0.35, type: 'sine' }, { f: 196, at: 0.55, len: 0.7, type: 'sine' }],
}

export const soundOn = () => { try { return localStorage.getItem(KEY) === 'on' } catch { return false } }
export const setSoundOn = (on: boolean) => { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private mode */ } }

let ctx: AudioContext | null = null
export function play(cue: Cue) {
  if (typeof window === 'undefined' || !soundOn()) return
  const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!AC) return
  ctx ??= new AC()
  const now = ctx.currentTime
  for (const n of CUES[cue]) {
    const o = ctx.createOscillator(), g = ctx.createGain()
    o.type = n.type ?? 'triangle'
    o.frequency.value = n.f
    g.gain.setValueAtTime(0.0001, now + n.at)
    g.gain.exponentialRampToValueAtTime(n.gain ?? 0.08, now + n.at + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, now + n.at + n.len)
    o.connect(g).connect(ctx.destination)
    o.start(now + n.at); o.stop(now + n.at + n.len + 0.05)
  }
}
