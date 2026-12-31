/* The small sounds of the map game: two short notes made by the browser itself, no audio file. Nothing sounds before
 * the reader's first tap (the notes are only ever played from a tap), and one switch, kept in this browser, turns
 * them off. */
const KEY = 'ih_mapgame_sound'

export const soundOn = (): boolean => { try { return localStorage.getItem(KEY) !== '0' } catch { return true } }
export const setSound = (on: boolean): void => { try { localStorage.setItem(KEY, on ? '1' : '0') } catch { /* private mode */ } }

/** the note of a right answer: C5, one semitone higher for each answer in a row, up to an octave */
export const pitchFor = (streak: number): number => 523.25 * 2 ** (Math.max(0, Math.min(12, Math.floor(streak))) / 12)

export type Tone = 'right' | 'wrong' | 'news' | 'win'
let ctx: AudioContext | null = null

function note(c: AudioContext, hz: number, at: number, len: number, type: OscillatorType, peak: number) {
  const o = c.createOscillator(), g = c.createGain()
  o.type = type; o.frequency.value = hz
  g.gain.setValueAtTime(0.0001, at)
  g.gain.exponentialRampToValueAtTime(peak, at + 0.012)
  g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  o.connect(g).connect(c.destination)
  o.start(at); o.stop(at + len + 0.02)
}

/** Call from a tap only. Never throws: a browser without sound stays silent. */
export function playTone(kind: Tone, streak = 0): void {
  try {
    if (typeof window === 'undefined' || !soundOn()) return
    const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!Ctor) return
    ctx ??= new Ctor()
    if (ctx.state === 'suspended') void ctx.resume()
    const t = ctx.currentTime + 0.01
    if (kind === 'right') { const f = pitchFor(streak); note(ctx, f, t, 0.13, 'sine', 0.09); note(ctx, f * 1.5, t + 0.09, 0.16, 'sine', 0.07) }
    else if (kind === 'wrong') { note(ctx, 164.8, t, 0.2, 'triangle', 0.1); note(ctx, 130.8, t + 0.12, 0.24, 'triangle', 0.09) }
    else if (kind === 'news') { note(ctx, 392, t, 0.12, 'triangle', 0.07); note(ctx, 587.3, t + 0.11, 0.2, 'triangle', 0.07) }
    else { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => note(ctx!, f, t + i * 0.1, 0.18, 'sine', 0.08)) }
  } catch { /* no sound */ }
}
