/* Small sounds for the table, made in the browser (no files to download): a rattle for the dice, a knock for a
 * checker, a thud for a hit, a rising chime for a win. Off until the player has touched the page, and the player's
 * choice to mute is kept. */
const KEY = 'ih-nard-sound'
let ctx: AudioContext | null = null

export const soundOn = (): boolean => { try { return localStorage.getItem(KEY) !== 'off' } catch { return true } }
export function setSound(on: boolean): void { try { localStorage.setItem(KEY, on ? 'on' : 'off') } catch { /* private mode */ } }

function audio(): AudioContext | null {
  if (typeof window === 'undefined' || !soundOn()) return null
  const C = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!C) return null
  ctx ??= new C()
  if (ctx.state === 'suspended') void ctx.resume()
  return ctx
}

function noise(c: AudioContext, at: number, len: number, freq: number, gain: number): void {
  const n = Math.floor(c.sampleRate * len)
  const buf = c.createBuffer(1, n, c.sampleRate)
  const d = buf.getChannelData(0)
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2
  const src = c.createBufferSource(); src.buffer = buf
  const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 1.4
  const g = c.createGain(); g.gain.value = gain
  src.connect(f).connect(g).connect(c.destination)
  src.start(at)
}

function tone(c: AudioContext, at: number, hz: number, len: number, gain: number, type: OscillatorType = 'sine'): void {
  const o = c.createOscillator(); o.type = type; o.frequency.setValueAtTime(hz, at)
  const g = c.createGain(); g.gain.setValueAtTime(gain, at); g.gain.exponentialRampToValueAtTime(0.0001, at + len)
  o.connect(g).connect(c.destination); o.start(at); o.stop(at + len + 0.02)
}

export const sounds = {
  dice() { const c = audio(); if (!c) return; const t = c.currentTime; for (let i = 0; i < 7; i++) noise(c, t + i * 0.085 + Math.random() * 0.03, 0.07, 1800 + Math.random() * 1800, 0.35 - i * 0.03) },
  knock() { const c = audio(); if (!c) return; const t = c.currentTime; noise(c, t, 0.05, 900, 0.5); tone(c, t, 170, 0.09, 0.25, 'triangle') },
  hit() { const c = audio(); if (!c) return; const t = c.currentTime; noise(c, t, 0.12, 400, 0.6); tone(c, t, 95, 0.22, 0.4, 'triangle') },
  turn() { const c = audio(); if (!c) return; const t = c.currentTime; tone(c, t, 660, 0.18, 0.14); tone(c, t + 0.13, 880, 0.3, 0.14) },
  win() { const c = audio(); if (!c) return; const t = c.currentTime; [523, 659, 784, 1047].forEach((f, i) => tone(c, t + i * 0.12, f, 0.5, 0.18)) },
  lose() { const c = audio(); if (!c) return; const t = c.currentTime; [392, 330, 262].forEach((f, i) => tone(c, t + i * 0.16, f, 0.5, 0.15)) },
}
