import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SITE_URL } from '../../../lib/seo'
import { lineLinkUrl } from '../../../lib/lineLink'
import { browserStorage } from '../../../lib/safeStorage'
import { track } from '../../../lib/engagement'
import {
  DEFAULT_VERSE_PREFS, FONT_LABELS, THEME_LABELS, VERSE_FONTS, VERSE_SIZE_STEPS, VERSE_THEMES, faNum, loadVersePrefs, saveVersePrefs, stepSize, verseShareText, type VersePrefs,
} from '../../../lib/verseReader'
import {
  clampIndex, markWords, plainFa, readHash, savePosition, sceneOf, storyProgress, windowIndexes, type ReaderBayt, type ReaderScene,
} from '../../../lib/shahnamehReader'
import { applyPrefs } from '../../verse/VerseReader'
import { shareOrDownload, verseCardBlob } from '../../verse/verseCard'
import { FrameCorner, Sarlowh, Shamseh } from './ornaments'
import './book-reader.css'

export interface ReaderCharacter { id: string; name: string; role: string; blurb: string }

const RADIUS = 3
type Panel = null | 'index' | 'look'

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}
const I = {
  close: 'M6 6l12 12M18 6L6 18',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  list: 'M5 7h14M5 12h14M5 17h9',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3Z',
}

export function BookReader({
  slug, title, bayts, scenes, startIndex, characters, source, next, onClose,
}: {
  slug: string
  title: string
  bayts: readonly ReaderBayt[]
  scenes: readonly ReaderScene[]
  startIndex: number
  characters: readonly ReaderCharacter[]
  source: string
  next?: { slug: string; title: string }
  onClose: () => void
}) {
  const total = bayts.length
  const [cur, setCur] = useState(() => clampIndex(startIndex, total))
  const [panel, setPanel] = useState<Panel>(null)
  const [tab, setTab] = useState<'scenes' | 'search' | 'cast'>('scenes')
  const [q, setQ] = useState('')
  const [prefs, setPrefs] = useState<VersePrefs>(DEFAULT_VERSE_PREFS)
  const [hot, setHot] = useState<number | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)
  const typing = useRef(false)

  // every hemistich must fit its column on one line: measure with the font in use and shrink only the few long ones
  const strip = useRef<HTMLOListElement>(null)
  const [box, setBox] = useState<{ colPx: number; fsPx: number; family: string; weight: string } | null>(null)
  const [fontTick, setFontTick] = useState(0)
  const measureCache = useRef<{ key: string; map: Map<string, number> }>({ key: '', map: new Map() })
  useLayoutEffect(() => {
    const el = strip.current
    if (!el) return
    const read = () => {
      const cs = getComputedStyle(el)
      const fsPx = parseFloat(cs.fontSize)
      const padx = parseFloat(cs.getPropertyValue('--padx')) || 0
      const gapEm = parseFloat(cs.getPropertyValue('--gap-em')) || 0
      const stacked = window.matchMedia('(max-width: 800px)').matches
      const room = el.clientWidth - padx * 2
      const colPx = stacked ? room : (room - gapEm * fsPx) / 2
      setBox((b) => (b && Math.abs(b.colPx - colPx) < 0.5 && b.fsPx === fsPx && b.family === cs.fontFamily ? b : { colPx, fsPx, family: cs.fontFamily, weight: cs.fontWeight }))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [prefs.font, prefs.size])
  useEffect(() => {
    if (!box) return
    let off = false
    void document.fonts.load(`700 ${box.fsPx}px ${box.family}`, 'شاهنامه').then(() => { if (!off) setFontTick((n) => n + 1) }).catch(() => undefined)
    return () => { off = true }
  }, [box?.fsPx, box?.family]) // eslint-disable-line react-hooks/exhaustive-deps
  const scaleFor = (b: ReaderBayt): number => {
    if (!box) return 1
    const cache = measureCache.current
    const key = `${box.family}|${fontTick}`
    if (cache.key !== key) { cache.key = key; cache.map = new Map() }
    let ctx: CanvasRenderingContext2D | null = null
    const w = (t: string) => {
      let v = cache.map.get(t)
      if (v === undefined) {
        ctx ??= document.createElement('canvas').getContext('2d')
        if (!ctx) return 0
        ctx.font = `700 100px ${box.family}`
        v = ctx.measureText(t).width / 100
        cache.map.set(t, v)
      }
      return v
    }
    const slack = prefs.font === 'nastaliq' ? 1.12 : 1.05
    const need = Math.max(w(b.a), w(b.b)) * box.fsPx * slack
    return need > box.colPx && need > 0 ? Math.max(0.55, box.colPx / need) : 1
  }

  const bayt = bayts[cur]
  const scene = sceneOf(scenes, cur)
  const note = bayt?.note

  useEffect(() => {
    opener.current = document.activeElement
    const p = loadVersePrefs(browserStorage() ?? undefined)
    setPrefs(p)
    applyPrefs(p)
    document.documentElement.classList.add('shr-lock')
    root.current?.focus()
    return () => {
      document.documentElement.classList.remove('shr-lock')
      if (opener.current instanceof HTMLElement) opener.current.focus({ preventScroll: true })
    }
  }, [])

  // remember the place, and keep the address in step so a refresh or a shared link comes back here
  const first = useRef(true)
  useEffect(() => {
    if (!bayt) return
    const t = window.setTimeout(() => {
      savePosition(browserStorage(), slug, bayt.key)
      try { window.history.replaceState(window.history.state, '', `${window.location.pathname}${window.location.search}${readHash(bayt)}`) } catch { /* ignore */ }
    }, first.current ? 0 : 450)
    first.current = false
    return () => window.clearTimeout(t)
  }, [bayt, slug])

  // closing at once must not lose the last move
  const latest = useRef(bayt)
  latest.current = bayt
  useEffect(() => () => { if (latest.current) savePosition(browserStorage(), slug, latest.current.key) }, [slug])

  useEffect(() => { setHot(null) }, [cur])

  const go = useCallback((i: number) => setCur((c) => clampIndex(i === c ? c : i, total)), [total])
  const step = useCallback((d: number) => setCur((c) => clampIndex(c + d, total)), [total])

  const updatePrefs = (next: VersePrefs, what: string) => {
    setPrefs(next)
    applyPrefs(next)
    saveVersePrefs(browserStorage() ?? undefined, next)
    track('reader_pref', { book: 'shahnameh', pref: what })
  }

  // keyboard: ↓ space j = next · ↑ k = previous · page keys move five · Esc closes the panel, then the reader
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); if (panel) setPanel(null); else onClose(); return }
      if (e.altKey || e.ctrlKey || e.metaKey || typing.current) return
      const t = e.target
      if (t instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName)) return
      const map: Record<string, number> = { ArrowDown: 1, ' ': 1, j: 1, 'ت': 1, ArrowUp: -1, k: -1, 'ن': -1, PageDown: 5, PageUp: -5, ArrowLeft: 1, ArrowRight: -1 }
      if (e.key === 'Home') { e.preventDefault(); go(0); return }
      if (e.key === 'End') { e.preventDefault(); go(total - 1); return }
      const d = map[e.key]
      if (!d) return
      if (t instanceof HTMLElement && t.tagName === 'BUTTON' && (e.key === ' ')) return
      e.preventDefault()
      step(d)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panel, onClose, go, step, total])

  // wheel and swipe on the page move one bayt
  const wheel = useRef({ acc: 0, at: 0 })
  const onWheel = (e: React.WheelEvent) => {
    const w = wheel.current
    const now = performance.now()
    if (now - w.at > 220) w.acc = 0
    w.acc += e.deltaY
    if (Math.abs(w.acc) > 50 && now - w.at > 150) { step(w.acc > 0 ? 1 : -1); w.acc = 0; w.at = now }
  }
  const touch = useRef<{ y: number; x: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => { touch.current = { y: e.touches[0].clientY, x: e.touches[0].clientX } }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s) return
    const dy = s.y - e.changedTouches[0].clientY
    const dx = s.x - e.changedTouches[0].clientX
    if (Math.abs(dy) > 38 && Math.abs(dy) > Math.abs(dx) * 1.2) step(dy > 0 ? 1 : -1)
  }

  const flash = (what: string) => { setDone(what); window.setTimeout(() => setDone((d) => (d === what ? null : d)), 1700) }
  const cite = `فردوسی، شاهنامه، ${title}`
  const lines = bayt ? [bayt.a, bayt.b] : []
  const url = bayt ? lineLinkUrl(SITE_URL, `/shahnameh/${slug}`, bayt.anchor) : ''
  const copy = async (what: 'text' | 'link') => {
    try {
      await navigator.clipboard.writeText(what === 'text' ? verseShareText(lines, `${cite}، بیت ${faNum(bayt.n)}`, url) : url)
      track('share', { method: what === 'text' ? 'copy_text' : 'copy_link', content_type: 'bayt', book: 'shahnameh' })
      flash(what)
    } catch { /* clipboard blocked: the address bar already holds the link */ }
  }
  const card = async () => {
    const blob = await verseCardBlob(lines, `${cite}، بیت ${faNum(bayt.n)}`)
    if (!blob) return
    track('share', { method: 'image_card', content_type: 'bayt', book: 'shahnameh' })
    if (await shareOrDownload(blob, `iiraan-shahnameh-${bayt.n}.png`, `${cite}\n${url}`) === 'downloaded') flash('card')
  }

  const words = useMemo(() => (note?.glossary ?? []).map((g) => g.word), [note])
  const hits = useMemo(() => {
    const query = plainFa(q)
    if (query.length < 2) return []
    const out: ReaderBayt[] = []
    for (const b of bayts) {
      if (plainFa(`${b.a} ${b.b}`).includes(query) || plainFa(b.note?.meaning ?? '').includes(query)) { out.push(b); if (out.length >= 40) break }
    }
    return out
  }, [q, bayts])

  if (!bayt) return null
  const progress = storyProgress(cur, total)
  const inScene = cur - (scene?.start ?? 0) + 1

  const ui = (
    <div
      ref={root}
      className="vr shr"
      data-vr-native="night"
      role="dialog"
      aria-modal="true"
      aria-label={`کتاب‌خوان شاهنامه، ${title}`}
      tabIndex={-1}
    >
      <Shamseh className="shr-mark" />
      <header className="shr-top">
        <button type="button" className="shr-btn" onClick={onClose} aria-label="بستن کتاب‌خوان و بازگشت به شعر">
          <Icon d={I.close} /><span className="shr-btn-l">بازگشت</span>
        </button>
        <div className="shr-title">
          <p className="shr-title-a">{title}</p>
          <p className="shr-title-b" key={scene?.index}>{scene?.title}</p>
        </div>
        <div className="shr-tools">
          <button type="button" className="shr-btn" aria-pressed={panel === 'index'} aria-controls="shr-panel" aria-label="فهرست بخش‌ها" onClick={() => setPanel(panel === 'index' ? null : 'index')}>
            <Icon d={I.list} /><span className="shr-btn-l">فهرست</span>
          </button>
          <button type="button" className="shr-btn" aria-pressed={panel === 'look'} aria-controls="shr-panel" aria-label="نمای خواندن" onClick={() => setPanel(panel === 'look' ? null : 'look')}>
            <Icon d={I.palette} /><span className="shr-btn-l">نما</span>
          </button>
        </div>
      </header>

      <div className="shr-body">
        <section className="shr-page" aria-label="بیت‌ها" onWheel={onWheel} onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
          <FrameCorner className="shr-corner is-tr" />
          <FrameCorner className="shr-corner is-tl" />
          <FrameCorner className="shr-corner is-br" />
          <FrameCorner className="shr-corner is-bl" />
          <div className="shr-head" key={scene?.index}>
            <Sarlowh className="shr-sarlowh" />
            <p className="shr-head-t">{scene?.title}</p>
            <p className="shr-head-s">بیت {faNum(inScene)} از {faNum(scene?.count ?? 0)} در این بخش</p>
          </div>
          <ol ref={strip} className="shr-strip" aria-label="بیت‌ها، بیت‌به‌بیت">
            {windowIndexes(cur, total, RADIUS).map((i) => {
              const b = bayts[i]
              const d = i - cur
              const isCur = d === 0
              return (
                <li
                  key={b.key}
                  className="shr-row"
                  data-cur={isCur || undefined}
                  data-a={Math.abs(d)}
                  style={{ ['--d' as string]: d, ['--rs' as string]: scaleFor(b) }}
                  aria-current={isCur ? 'true' : undefined}
                  aria-hidden={Math.abs(d) > 1 || undefined}
                  onClick={() => { if (!isCur) go(i) }}
                >
                  <p className="shr-mesras">
                    {[b.a, b.b].map((t, k) => (
                      <span key={k} className="shr-m">
                        {isCur
                          ? markWords(t, words).map((p, j) => p.word === undefined
                            ? <span key={j}>{p.text}</span>
                            : <button key={j} type="button" className="shr-w" data-hot={hot === p.word || undefined} onClick={(e) => { e.stopPropagation(); setHot(hot === p.word ? null : p.word!) }}>{p.text}</button>)
                          : t}
                      </span>
                    ))}
                  </p>
                </li>
              )
            })}
          </ol>
          <div className="shr-nav">
            <button type="button" className="shr-step" onClick={() => step(-1)} disabled={cur === 0} aria-label="بیت پیشین"><Icon d={I.up} /></button>
            <p className="shr-hint"><span className="shr-hint-k">با کلید ↑ ↓ یا چرخ موشواره بیت را عوض کنید</span><span className="shr-hint-t">برای بیت بعد، انگشت را بالا بکشید</span></p>
            <button type="button" className="shr-step is-next" onClick={() => step(1)} disabled={cur === total - 1} aria-label="بیت بعد"><Icon d={I.down} /></button>
          </div>
        </section>

        <aside className="shr-margin" aria-label="حاشیه: معنی و توضیح این بیت">
          <div className="shr-margin-in" key={bayt.key}>
            <div className="shr-mhead">
              <span className="shr-medal"><Shamseh className="shr-medal-s" /><b>{faNum(bayt.n)}</b></span>
              <div>
                <p className="shr-mlabel">حاشیه</p>
                <p className="shr-mwhere">بخش {faNum((scene?.index ?? 0) + 1)} از {faNum(scenes.length)} · بیت {faNum(bayt.n)} گنجور</p>
              </div>
            </div>
            {note ? (
              <>
                <p className="shr-k">معنی</p>
                <p className="shr-meaning">{note.meaning}</p>
                {note.glossary && note.glossary.length > 0 && (
                  <>
                    <p className="shr-k">واژه‌ها</p>
                    <dl className="shr-gloss">
                      {note.glossary.map((g, i) => (
                        <div key={g.word} data-hot={hot === i || undefined} onClick={() => setHot(hot === i ? null : i)}>
                          <dt>{g.word}</dt>
                          <dd>{g.meaning}</dd>
                        </div>
                      ))}
                    </dl>
                  </>
                )}
                {note.artistry && (
                  <>
                    <p className="shr-k">هنر بیت</p>
                    <p className="shr-art">{note.artistry}</p>
                  </>
                )}
              </>
            ) : (
              <p className="shr-meaning is-empty">برای این بیت هنوز توضیحی نوشته نشده است. متن شعر را از گنجور آورده‌ایم.</p>
            )}
            {cur === total - 1 && (
              <div className="shr-end">
                <p>به پایان این داستان رسیدید.</p>
                {next ? <a href={`/shahnameh/${next.slug}?view=poem`}>داستان بعد: {next.title}</a> : <button type="button" className="shr-btn" onClick={onClose}>بازگشت به شعر</button>}
              </div>
            )}
            <div className="shr-acts">
              <button type="button" onClick={() => void copy('text')}>{done === 'text' ? 'رونوشت شد' : 'رونوشت بیت'}</button>
              <button type="button" onClick={() => void copy('link')}>{done === 'link' ? 'پیوند رونوشت شد' : 'پیوند'}</button>
              <button type="button" onClick={() => void card()}>{done === 'card' ? 'تصویر آماده شد' : 'تصویر'}</button>
              {scene?.url && <a href={scene.url} target="_blank" rel="noopener noreferrer">در گنجور</a>}
            </div>
            <p className="shr-prov">توضیح هر بیت برداشت این سایت است، نه سخن فردوسی. {source}</p>
          </div>
        </aside>
      </div>

      <footer className="shr-foot">
        <p className="shr-count">بیت <b>{faNum(cur + 1)}</b> از {faNum(total)}</p>
        <div className="shr-track">
          <div className="shr-ticks" aria-hidden="true">
            {scenes.slice(1).map((s) => <i key={s.index} style={{ insetInlineStart: `${(s.start / Math.max(1, total - 1)) * 100}%` }} />)}
          </div>
          <input
            type="range" min={1} max={total} value={cur + 1} step={1}
            style={{ ['--p' as string]: `${progress * 100}%` }}
            onChange={(e) => go(Number(e.target.value) - 1)}
            aria-label="جابه‌جایی در داستان"
            aria-valuetext={`بیت ${faNum(cur + 1)} از ${faNum(total)}`}
          />
        </div>
        <p className="shr-pct">{faNum(Math.round(progress * 100))}٪</p>
      </footer>

      {panel && (
        <div className="shr-scrim" onClick={() => setPanel(null)}>
          <div id="shr-panel" className="shr-panel" onClick={(e) => e.stopPropagation()}>
            {panel === 'look' ? (
              <>
                <h2>نما</h2>
                <fieldset>
                  <legend>زمینه</legend>
                  {VERSE_THEMES.map((t) => (
                    <button key={t} type="button" className={`vr-chip vr-sw-${t}`} aria-pressed={prefs.theme === t} onClick={() => updatePrefs({ ...prefs, theme: t }, 'theme')}>{THEME_LABELS[t]}</button>
                  ))}
                </fieldset>
                <fieldset>
                  <legend>خط شعر</legend>
                  {VERSE_FONTS.map((f) => (
                    <button key={f} type="button" className={`vr-chip vr-font-${f}`} aria-pressed={prefs.font === f} onClick={() => updatePrefs({ ...prefs, font: f }, 'font')}>{FONT_LABELS[f]}</button>
                  ))}
                </fieldset>
                <fieldset>
                  <legend>اندازه</legend>
                  <button type="button" className="vr-chip" onClick={() => updatePrefs(stepSize(prefs, -1), 'size')} disabled={prefs.size === 0} aria-label="کوچک‌تر">آ −</button>
                  <button type="button" className="vr-chip" onClick={() => updatePrefs(stepSize(prefs, 1), 'size')} disabled={prefs.size === VERSE_SIZE_STEPS.length - 1} aria-label="بزرگ‌تر">آ +</button>
                </fieldset>
                <button type="button" className="vr-chip" onClick={() => setPanel(null)}>بستن</button>
              </>
            ) : (
              <>
                <div className="shr-tabs" role="tablist">
                  {([['scenes', 'بخش‌ها'], ['search', 'جست‌وجو'], ['cast', 'شخصیت‌ها']] as const).map(([k, l]) => (
                    <button key={k} type="button" role="tab" aria-selected={tab === k} onClick={() => setTab(k)}>{l}</button>
                  ))}
                  <button type="button" className="shr-x" onClick={() => setPanel(null)} aria-label="بستن"><Icon d={I.close} size={18} /></button>
                </div>
                {tab === 'scenes' && (
                  <ol className="shr-scenes">
                    {scenes.map((s) => (
                      <li key={s.index}>
                        <button type="button" aria-current={scene?.index === s.index ? 'true' : undefined} onClick={() => { go(s.start); setPanel(null) }}>
                          <span>{s.title}</span><small>{faNum(s.count)} بیت</small>
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
                {tab === 'search' && (
                  <div>
                    <input
                      value={q} onChange={(e) => setQ(e.target.value)} placeholder="واژه‌ای از شعر یا معنی…" className="shr-q" autoFocus
                      onFocus={() => { typing.current = true }} onBlur={() => { typing.current = false }}
                    />
                    <ol className="shr-hits">
                      {hits.map((b) => (
                        <li key={b.key}><button type="button" onClick={() => { go(b.i); setPanel(null) }}><b>{faNum(b.i + 1)}</b> {b.a} ، {b.b}</button></li>
                      ))}
                    </ol>
                    {plainFa(q).length >= 2 && hits.length === 0 && <p className="shr-none">بیتی پیدا نشد.</p>}
                  </div>
                )}
                {tab === 'cast' && (
                  <ul className="shr-cast">
                    {characters.map((c) => (
                      <li key={c.id}><b>{c.name}</b><small>{c.role}</small><p>{c.blurb}</p></li>
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  )
  return createPortal(ui, document.body)
}

export default BookReader
