/* The video of a story, made in the reader's own browser: the frames (the server's images) are drawn on a canvas
 * one after another for as long as each one lasts, and the canvas is recorded. No library and nothing uploaded.
 * A browser without MediaRecorder or canvas capture simply has no video button. */
import { frameAt } from '../../lib/minute/model'

export const VIDEO_W = 720
export const VIDEO_H = 1280
const FADE_MS = 350
/** mp4 first (it opens everywhere), then webm */
const TYPES = ['video/mp4;codecs=avc1.42E01E', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm']

export function videoType(): string | null {
  if (typeof window === 'undefined' || typeof MediaRecorder === 'undefined') return null
  if (typeof HTMLCanvasElement === 'undefined' || !('captureStream' in HTMLCanvasElement.prototype)) return null
  return TYPES.find((t) => { try { return MediaRecorder.isTypeSupported(t) } catch { return false } }) ?? null
}
export const videoExt = (type: string) => (type.startsWith('video/mp4') ? 'mp4' : 'webm')

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error('image'))
    img.src = url
  })
}

/** Records the story. `urls` are same-origin frame images in order; `seconds` how long each stays. */
export async function recordStory(o: { urls: string[]; seconds: number[]; type: string; onProgress: (part: number) => void; signal: AbortSignal }): Promise<Blob> {
  const images = await Promise.all(o.urls.map(loadImage))
  if (o.signal.aborted) throw new DOMException('aborted', 'AbortError')
  const canvas = document.createElement('canvas')
  canvas.width = VIDEO_W; canvas.height = VIDEO_H
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('canvas')
  const frames = o.seconds.map((seconds) => ({ seconds }))
  const total = o.seconds.reduce((n, s) => n + s, 0) * 1000

  const draw = (ms: number) => {
    const { index, part } = frameAt(frames, ms)
    const into = part * frames[index].seconds * 1000
    ctx.globalAlpha = 1
    ctx.fillStyle = '#0b1424'
    ctx.fillRect(0, 0, VIDEO_W, VIDEO_H)
    const paint = (img: HTMLImageElement, alpha: number, grow: number) => {
      // a slow, slight approach keeps a still frame alive
      const s = 1 + 0.03 * grow
      ctx.globalAlpha = alpha
      ctx.drawImage(img, (VIDEO_W - VIDEO_W * s) / 2, (VIDEO_H - VIDEO_H * s) / 2, VIDEO_W * s, VIDEO_H * s)
    }
    if (index > 0 && into < FADE_MS) paint(images[index - 1], 1, 1)
    paint(images[index], index > 0 ? Math.min(1, into / FADE_MS) : 1, part)
    ctx.globalAlpha = 1
  }

  draw(0)
  const stream = canvas.captureStream(30)
  const recorder = new MediaRecorder(stream, { mimeType: o.type, videoBitsPerSecond: 1_400_000 })
  const chunks: Blob[] = []
  recorder.ondataavailable = (e) => { if (e.data.size) chunks.push(e.data) }

  return new Promise<Blob>((resolve, reject) => {
    let raf = 0
    let finished = false
    const stop = (err?: unknown) => {
      if (finished) return
      finished = true
      cancelAnimationFrame(raf)
      document.removeEventListener('visibilitychange', onHide)
      o.signal.removeEventListener('abort', onAbort)
      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop())
        if (err) reject(err instanceof Error ? err : new Error('record'))
        else resolve(new Blob(chunks, { type: o.type.split(';')[0] }))
      }
      try { recorder.stop() } catch { reject(new Error('record')) }
    }
    const onAbort = () => stop(new DOMException('aborted', 'AbortError'))
    // a hidden tab stops drawing, and the video would freeze: better to stop and say so
    const onHide = () => { if (document.hidden) stop(new Error('hidden')) }
    o.signal.addEventListener('abort', onAbort)
    document.addEventListener('visibilitychange', onHide)
    recorder.onerror = () => stop(new Error('record'))
    recorder.start(1000)
    const began = performance.now()
    const tick = () => {
      const ms = performance.now() - began
      if (ms >= total) { draw(total - 1); o.onProgress(1); stop(); return }
      draw(ms)
      o.onProgress(ms / total)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
  })
}
