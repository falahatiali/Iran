/** Optional zero-asset procedural Web Audio API soundscape (muted by default). */
export class MonumentSoundscape {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private birdTimer: number | null = null
  private enabled = false

  isEnabled(): boolean {
    return this.enabled
  }

  toggle(): boolean {
    if (this.enabled) {
      this.stop()
      return false
    }
    this.start()
    return this.enabled
  }

  start() {
    if (this.enabled || typeof window === 'undefined') return
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
    if (!AudioCtx) return
    try {
      const ctx = new AudioCtx()
      const master = ctx.createGain()
      master.gain.value = 0.0001
      master.connect(ctx.destination)

      // Soft filtered noise for desert breeze
      const bufSize = ctx.sampleRate * 2
      const noiseBuf = ctx.createBuffer(1, bufSize, ctx.sampleRate)
      const data = noiseBuf.getChannelData(0)
      let last = 0
      for (let i = 0; i < bufSize; i++) {
        const white = Math.random() * 2 - 1
        data[i] = (last + 0.02 * white) / 1.02
        last = data[i]
        data[i] *= 2.4
      }
      const noise = ctx.createBufferSource()
      noise.buffer = noiseBuf
      noise.loop = true

      const filter = ctx.createBiquadFilter()
      filter.type = 'bandpass'
      filter.frequency.value = 380
      filter.Q.value = 1.4

      const windGain = ctx.createGain()
      windGain.gain.value = 0.14

      noise.connect(filter)
      filter.connect(windGain)
      windGain.connect(master)
      noise.start()

      master.gain.exponentialRampToValueAtTime(0.32, ctx.currentTime + 0.8)

      this.ctx = ctx
      this.master = master
      this.enabled = true

      // Gentle occasional oasis bird chirp
      this.birdTimer = window.setInterval(() => {
        if (!this.enabled || !this.ctx || !this.master) return
        if (Math.random() > 0.45) return
        const now = this.ctx.currentTime
        const osc = this.ctx.createOscillator()
        const g = this.ctx.createGain()
        osc.type = 'sine'
        const base = 1800 + Math.random() * 900
        osc.frequency.setValueAtTime(base, now)
        osc.frequency.exponentialRampToValueAtTime(base * 1.28, now + 0.09)
        osc.frequency.exponentialRampToValueAtTime(base * 0.94, now + 0.18)
        g.gain.setValueAtTime(0.0001, now)
        g.gain.linearRampToValueAtTime(0.028, now + 0.03)
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.2)
        osc.connect(g)
        g.connect(this.master)
        osc.start(now)
        osc.stop(now + 0.22)
      }, 4200)
    } catch {
      this.enabled = false
    }
  }

  playFootstep(surface: 'stone' | 'sand' = 'stone') {
    if (!this.enabled || !this.ctx || !this.master) return
    const now = this.ctx.currentTime
    const osc = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    osc.type = surface === 'stone' ? 'triangle' : 'sine'
    osc.frequency.setValueAtTime(surface === 'stone' ? 145 : 95, now)
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.07)
    g.gain.setValueAtTime(0.0001, now)
    g.gain.linearRampToValueAtTime(0.09, now + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.08)
    osc.connect(g)
    g.connect(this.master)
    osc.start(now)
    osc.stop(now + 0.09)
  }

  stop() {
    this.enabled = false
    if (this.birdTimer !== null) {
      window.clearInterval(this.birdTimer)
      this.birdTimer = null
    }
    if (this.ctx) {
      void this.ctx.close().catch(() => undefined)
      this.ctx = null
      this.master = null
    }
  }
}
