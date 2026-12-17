/* «ایران در یک دقیقه»: the leaf of a day as a vertical story that plays for under a minute. `/minute` is the
 * reader's own Tehran day; `/minute/MM-DD` the day in its address. One button saves the frame on the screen as an
 * image, one makes a video of the whole story in the browser. Steps go to the step log as `one-minute`. */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { keyOf } from '../../lib/birthday/date'
import { toJalali } from '../../lib/daily/calendar'
import { fa } from '../../lib/format'
import { frameAt, LAYER_LABEL, MINUTE_PATH, minuteFileName, minuteImagePath, minutePath, minuteText, minuteVideoName, type Frame, type Story } from '../../lib/minute/model'
import { SITE_URL } from '../../lib/seo'
import { step } from '../../lib/share/steps'
import { getMinute } from '../../server/minuteApi'
import { useTehranDay } from '../daily/useTehranDay'
import { recordStory, videoExt, videoType } from './record'
import './minute.css'

function FrameView({ frame }: { frame: Frame }) {
  return (
    <div className={`mn-frame is-${frame.kind}${frame.layer === 'reading' ? ' is-reading' : ''}`}>
      {frame.layer && <p className="mn-layer">{LAYER_LABEL[frame.layer]}</p>}
      {frame.kind !== 'open' && frame.kind !== 'close' && <p className="mn-kicker">{frame.kicker}</p>}
      {frame.title && <h2 className="mn-title">{frame.title}</h2>}
      {frame.text && <p className="mn-text">{frame.text}</p>}
      {frame.items && <ul className="mn-items">{frame.items.map((it) => <li key={it.main} dir={it.latin ? 'auto' : undefined}><b>{it.main}</b>{it.side && <span>{it.side}</span>}</li>)}</ul>}
      {frame.foot && <p className="mn-foot">{frame.foot}</p>}
    </div>
  )
}

type VideoState = { phase: 'idle' } | { phase: 'making'; part: number } | { phase: 'ready'; url: string; file: File } | { phase: 'failed'; why: string }

function Player({ story, year, isToday }: { story: Story; year: number; isToday: boolean }) {
  const frames = story.frames
  const total = story.seconds * 1000
  const [ms, setMs] = useState(0)
  const [playing, setPlaying] = useState(false)
  const [saving, setSaving] = useState(false)
  const [copied, setCopied] = useState(false)
  const [video, setVideo] = useState<VideoState>({ phase: 'idle' })
  const [type, setType] = useState<string | null>(null)
  const abort = useRef<AbortController | null>(null)
  const finished = useRef(false)
  const { index, part, done } = frameAt(frames, ms)
  const starts = useMemo(() => frames.map((_, i) => frames.slice(0, i).reduce((n, x) => n + x.seconds * 1000, 0)), [frames])

  useEffect(() => {
    setType(videoType())
    // a reader who asked for less motion starts the story by hand
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setPlaying(!calm)
    step('one-minute', 'open', { key: story.key, frames: frames.length, seconds: story.seconds, today: isToday, auto: !calm })
    return () => { abort.current?.abort() }
  }, [story.key, frames.length, story.seconds, isToday])

  useEffect(() => {
    if (!playing || done) return
    let last = performance.now()
    const t = setInterval(() => {
      const now = performance.now()
      if (!document.hidden) setMs((v) => Math.min(total, v + (now - last)))
      last = now
    }, 100)
    return () => clearInterval(t)
  }, [playing, done, total])

  useEffect(() => {
    if (done && !finished.current) { finished.current = true; setPlaying(false); step('one-minute', 'finish', { key: story.key, frames: frames.length }) }
  }, [done, story.key, frames.length])

  const go = useCallback((to: number, how: string) => {
    const i = Math.max(0, Math.min(frames.length - 1, to))
    setMs(starts[i] + 1)
    step('one-minute', 'frame', { to: i, kind: frames[i].kind, how })
  }, [frames, starts])
  const next = () => { if (index >= frames.length - 1) { setMs(total); return } go(index + 1, 'tap') }
  const again = () => { finished.current = false; setMs(0); setPlaying(true); step('one-minute', 'replay', { key: story.key }) }

  async function saveImage() {
    setSaving(true)
    const name = minuteFileName(story.key, index)
    try {
      const r = await fetch(minuteImagePath(story.key, index, 'story', year))
      if (!r.ok) throw new Error('image')
      const file = new File([await r.blob()], name, { type: 'image/png' })
      let method = 'download'
      if (navigator.canShare?.({ files: [file] })) {
        try { await navigator.share({ files: [file], title: minuteText(story), text: `${minuteText(story)}\n${SITE_URL}${minutePath(story.key)}` }); method = 'sheet' } catch (e) { if ((e as Error).name === 'AbortError') { setSaving(false); return } method = 'download' }
      }
      if (method === 'download') {
        const url = URL.createObjectURL(file)
        const a = document.createElement('a')
        a.href = url; a.download = name; a.click()
        setTimeout(() => URL.revokeObjectURL(url), 5000)
      }
      step('one-minute', 'save-image', { key: story.key, frame: index, kind: frames[index].kind, method })
    } catch { step('one-minute', 'image-fail', { key: story.key, frame: index }) } finally { setSaving(false) }
  }

  async function makeVideo() {
    if (!type) return
    setPlaying(false)
    abort.current = new AbortController()
    setVideo({ phase: 'making', part: 0 })
    step('one-minute', 'video-start', { key: story.key, seconds: story.seconds, type: videoExt(type) })
    const began = Date.now()
    try {
      const blob = await recordStory({
        urls: frames.map((_, i) => minuteImagePath(story.key, i, 'story', year)), seconds: frames.map((f) => f.seconds), type,
        onProgress: (p) => setVideo((v) => (v.phase === 'making' && Math.abs(p - v.part) >= 0.01 ? { phase: 'making', part: p } : v)), signal: abort.current.signal,
      })
      const file = new File([blob], minuteVideoName(story.key, videoExt(type)), { type: blob.type })
      setVideo({ phase: 'ready', url: URL.createObjectURL(file), file })
      step('one-minute', 'video-done', { key: story.key, kb: Math.round(blob.size / 1024), took: Math.round((Date.now() - began) / 1000), type: videoExt(type) })
    } catch (e) {
      const why = (e as Error).name === 'AbortError' ? 'stopped' : (e as Error).message === 'hidden' ? 'hidden' : 'failed'
      setVideo(why === 'stopped' ? { phase: 'idle' } : { phase: 'failed', why })
      step('one-minute', 'video-fail', { key: story.key, why })
    }
  }
  async function shareVideo(file: File) {
    try { await navigator.share({ files: [file], title: minuteText(story), text: `${minuteText(story)}\n${SITE_URL}${minutePath(story.key)}` }); step('one-minute', 'share-video', { key: story.key }) } catch { /* the reader closed the sheet */ }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(`${minuteText(story)}\n${SITE_URL}${minutePath(story.key)}`); setCopied(true); step('one-minute', 'copy-link', { key: story.key }); setTimeout(() => setCopied(false), 2500) } catch { /* no clipboard */ }
  }

  const frame = frames[index]
  return (
    <>
      <section className="mn-stage" aria-roledescription="استوری" aria-label={`ایران در یک دقیقه، ${story.day}`}>
        <ol className="mn-marks" aria-hidden="true">
          {frames.map((_, i) => <li key={i}><i style={{ inlineSize: `${(i < index ? 1 : i === index ? part : 0) * 100}%` }} /></li>)}
        </ol>
        <p className="mn-head"><b>ایران در یک دقیقه</b><span>{story.day}</span></p>
        <button type="button" className="mn-tap" onClick={next} aria-label="قاب بعدی" />
        <div className="mn-body" aria-live="polite" aria-atomic="true"><FrameView key={index} frame={frame} /></div>
        <p className="mn-count">قاب {fa(index + 1)} از {fa(frames.length)}</p>
      </section>

      <div className="mn-controls">
        <button type="button" className="mn-btn" onClick={() => go(index - 1, 'button')} disabled={index === 0}>قبلی</button>
        {done
          ? <button type="button" className="mn-btn is-primary" onClick={again}>از نو</button>
          : <button type="button" className="mn-btn is-primary" onClick={() => { setPlaying((p) => !p); step('one-minute', playing ? 'pause' : 'play', { frame: index }) }} aria-pressed={playing}>{playing ? 'ایست' : 'پخش'}</button>}
        <button type="button" className="mn-btn" onClick={() => go(index + 1, 'button')} disabled={index >= frames.length - 1}>بعدی</button>
      </div>

      <section className="mn-box">
        <h2 className="mn-h">با خودت ببر</h2>
        <div className="mn-row">
          <button type="button" className="mn-btn is-primary" onClick={() => void saveImage()} disabled={saving}>{saving ? 'در حال آماده شدن…' : 'عکس همین قاب'}</button>
          {type && video.phase !== 'making' && <button type="button" className="mn-btn is-primary" onClick={() => void makeVideo()}>{video.phase === 'ready' ? 'ویدیو را دوباره بساز' : 'ویدیوی کل استوری'}</button>}
          <button type="button" className="mn-btn" onClick={() => void copy()} aria-live="polite">{copied ? 'رونوشت شد ✓' : 'رونوشت پیوند'}</button>
        </div>
        {video.phase === 'making' && (
          <div className="mn-making" role="status">
            <p>در حال ساختن ویدیو: {fa(Math.round(video.part * 100))}٪. حدود {fa(Math.max(1, Math.round(story.seconds * (1 - video.part))))} ثانیهٔ دیگر. این صفحه را باز نگه دار.</p>
            <progress max={1} value={video.part} />
            <button type="button" className="mn-btn" onClick={() => abort.current?.abort()}>نساز</button>
          </div>
        )}
        {video.phase === 'ready' && (
          <div className="mn-video">
            <video src={video.url} controls playsInline muted preload="metadata" aria-label={`ویدیوی ${minuteText(story)}`} />
            <div className="mn-row">
              <a className="mn-btn is-primary" href={video.url} download={video.file.name} onClick={() => step('one-minute', 'save-video', { key: story.key })}>ذخیرهٔ ویدیو</a>
              {typeof navigator !== 'undefined' && navigator.canShare?.({ files: [video.file] }) && <button type="button" className="mn-btn" onClick={() => void shareVideo(video.file)}>فرستادن ویدیو</button>}
            </div>
          </div>
        )}
        {video.phase === 'failed' && <p className="mn-error" role="alert">{video.why === 'hidden' ? 'ویدیو نیمه‌کاره ماند، چون صفحه پنهان شد. دوباره بساز و تا پایان همین صفحه را باز نگه دار.' : 'ویدیو ساخته نشد. عکس قاب‌ها را بردار، یا با مرورگر دیگری امتحان کن.'}</p>}
        {!type && <p className="mn-note">این مرورگر ساختن ویدیو را ندارد. عکس هر قاب را می‌توانی برداری.</p>}
        <p className="mn-note">ویدیو در همین مرورگر ساخته می‌شود و بی‌صداست؛ چیزی به جایی فرستاده نمی‌شود. ساختنش به اندازهٔ خود استوری طول می‌کشد ({fa(story.seconds)} ثانیه).</p>
      </section>

      <nav className="mn-doors" aria-label="بیشتر">
        <a href={story.leafPath} onClick={() => step('one-minute', 'open-leaf', { key: story.key })}><b>برگ کامل {story.day}</b><span>با منبع‌ها و پیوندها</span></a>
        {!isToday && <a href={MINUTE_PATH}><b>یک دقیقهٔ امروز</b><span>استوری همین امروز</span></a>}
      </nav>
    </>
  )
}

/** `fixed`: the story of the day in the address; without it the page finds the reader's own day */
export function MinutePage({ fixed }: { fixed?: { story: Story; year: number } }) {
  const day = useTehranDay()
  const todayKey = day ? keyOf(toJalali(day.today)) : null
  const [mine, setMine] = useState<{ story: Story; year: number } | null>(null)
  const [failed, setFailed] = useState(false)
  useEffect(() => {
    if (fixed || !todayKey) return
    let live = true
    setFailed(false)
    getMinute({ data: { key: todayKey } }).then((r) => { if (live) { setMine(r); setFailed(!r) } }).catch(() => { if (live) setFailed(true) })
    return () => { live = false }
  }, [fixed, todayKey])
  const got = fixed ?? mine
  return (
    <div className="mn-root">
      <header className="mn-hero">
        <p className="mn-hero-kicker">هر روز، یک دقیقه</p>
        <h1>ایران در یک دقیقه</h1>
        <p>{got ? `${got.story.day}: برگ این روز، در چند قاب.` : 'برگ امروز، در چند قاب.'}</p>
      </header>
      {got
        ? <Player key={got.story.key} story={got.story} year={got.year} isToday={got.story.key === todayKey} />
        : failed ? <p className="mn-error" role="alert">استوری امروز بارگذاری نشد. کمی بعد دوباره سر بزن.</p> : <div className="mn-stage is-wait" aria-hidden="true" />}
    </div>
  )
}
