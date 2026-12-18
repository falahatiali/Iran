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
  clampIndex, markWords, plainFa, storyProgress, windowIndexes,
} from '../../../lib/shahnamehReader'
import {
  FAMOUS_GHAZALS, GHAZALIYAT_COUNT, GHAZAL_INDEX, analyzeBaytArtistry, extractBaytGlossary, saadiGhazalPath, type SaadiGhazal,
} from '../../../data/library/ghazaliyat'
import { applyPrefs } from '../../verse/VerseReader'
import { shareOrDownload, verseCardBlob } from '../../verse/verseCard'
import { FrameCorner, Sarlowh, Shamseh } from '../../shahnameh/reader/ornaments'
import '../../shahnameh/reader/book-reader.css'

const RADIUS = 3
const POS_KEY = 'iiraan.saadi.ghazaliyat.pos.v1'
type Panel = null | 'index' | 'look'

function Icon({ d, size = 20 }: { d: string; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const I = {
  close: 'M6 6l12 12M18 6L6 18',
  up: 'M6 15l6-6 6 6',
  down: 'M6 9l6 6 6-6',
  list: 'M5 7h14M5 12h14M5 17h9',
  palette: 'M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3Z',
}

export function loadSaadiPosition(): { ghazal: number; bayt: number } | null {
  try {
    const raw = browserStorage()?.getItem(POS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { ghazal?: unknown; bayt?: unknown }
    if (typeof parsed.ghazal === 'number' && typeof parsed.bayt === 'number') {
      return { ghazal: parsed.ghazal, bayt: parsed.bayt }
    }
    return null
  } catch {
    return null
  }
}

export function saveSaadiPosition(ghazal: number, bayt: number) {
  try {
    browserStorage()?.setItem(POS_KEY, JSON.stringify({ ghazal, bayt }))
  } catch {
    // ignore private mode
  }
}

export function GhazaliyatBookReader({
  ghazal,
  startIndex = 0,
  onClose,
  onNavigateGhazal,
}: {
  ghazal: SaadiGhazal
  startIndex?: number
  onClose: () => void
  onNavigateGhazal?: (n: number) => void
}) {
  const total = ghazal.bayts.length
  const [cur, setCur] = useState(() => clampIndex(startIndex, total))
  const [panel, setPanel] = useState<Panel>(null)
  const [tab, setTab] = useState<'bayts' | 'search' | 'famous'>('bayts')
  const [q, setQ] = useState('')
  const [prefs, setPrefs] = useState<VersePrefs>(DEFAULT_VERSE_PREFS)
  const [hot, setHot] = useState<number | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  // Reset couplet index when switching ghazals inside the reader
  useEffect(() => {
    setCur(clampIndex(startIndex, ghazal.bayts.length))
    setHot(null)
  }, [ghazal.n, startIndex, ghazal.bayts.length])

  // Measure hemistich width so long lines shrink gracefully onto one line
  const strip = useRef<HTMLOListElement>(null)
  const [box, setBox] = useState<{ colPx: number; fsPx: number; family: string } | null>(null)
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
      setBox((b) => (b && Math.abs(b.colPx - colPx) < 0.5 && b.fsPx === fsPx && b.family === cs.fontFamily ? b : { colPx, fsPx, family: cs.fontFamily }))
    }
    read()
    const ro = new ResizeObserver(read)
    ro.observe(el)
    return () => ro.disconnect()
  }, [prefs.font, prefs.size])

  useEffect(() => {
    if (!box) return
    let off = false
    const bump = () => { if (!off) setFontTick((t) => t + 1) }
    document.fonts?.load(`700 ${box.fsPx}px ${box.family}`).then(bump, bump)
    return () => { off = true }
  }, [box?.fsPx, box?.family]) // eslint-disable-line react-hooks/exhaustive-deps

  const scaleFor = (a: string, b: string): number => {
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
    const need = Math.max(w(a), w(b)) * box.fsPx * slack
    return need > box.colPx && need > 0 ? Math.max(0.55, box.colPx / need) : 1
  }

  const bayt = ghazal.bayts[cur]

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

  useEffect(() => {
    saveSaadiPosition(ghazal.n, cur)
  }, [ghazal.n, cur])

  const go = useCallback((to: number) => {
    setCur(clampIndex(to, total))
    setHot(null)
  }, [total])

  const step = useCallback((d: number) => {
    setCur((c) => clampIndex(c + d, total))
    setHot(null)
  }, [total])

  const updatePref = (next: VersePrefs, what: string) => {
    setPrefs(next)
    applyPrefs(next)
    saveVersePrefs(browserStorage() ?? undefined, next)
    track('reader_pref', { book: 'saadi-ghazaliyat', pref: what })
  }

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        if (panel) setPanel(null)
        else onClose()
        return
      }
      if (e.altKey || e.ctrlKey || e.metaKey) return
      const t = e.target
      if (t instanceof HTMLElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(t.tagName)) return
      const map: Record<string, number> = {
        ArrowDown: 1, ' ': 1, j: 1, 'ت': 1, ArrowLeft: 1,
        ArrowUp: -1, k: -1, 'ن': -1, ArrowRight: -1,
        PageDown: 5, PageUp: -5,
      }
      if (e.key === 'Home') { e.preventDefault(); go(0); return }
      if (e.key === 'End') { e.preventDefault(); go(total - 1); return }
      const d = map[e.key]
      if (!d) return
      if (t instanceof HTMLElement && t.tagName === 'BUTTON' && e.key === ' ') return
      e.preventDefault()
      step(d)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [panel, onClose, go, step, total])

  const wheel = useRef({ acc: 0, at: 0 })
  const onWheel = (e: React.WheelEvent) => {
    const w = wheel.current
    const now = performance.now()
    if (now - w.at > 220) w.acc = 0
    w.acc += e.deltaY
    if (Math.abs(w.acc) > 50 && now - w.at > 150) {
      step(w.acc > 0 ? 1 : -1)
      w.acc = 0
      w.at = now
    }
  }

  const touch = useRef<{ y: number; x: number } | null>(null)
  const onTouchStart = (e: React.TouchEvent) => {
    touch.current = { y: e.touches[0].clientY, x: e.touches[0].clientX }
  }
  const onTouchEnd = (e: React.TouchEvent) => {
    const s = touch.current
    touch.current = null
    if (!s) return
    const dy = s.y - e.changedTouches[0].clientY
    const dx = s.x - e.changedTouches[0].clientX
    if (Math.abs(dy) > 38 && Math.abs(dy) > Math.abs(dx) * 1.2) step(dy > 0 ? 1 : -1)
  }

  const glossary = useMemo(() => (bayt ? extractBaytGlossary(bayt.l[0], bayt.l[1]) : []), [bayt])
  const words = useMemo(() => glossary.map((g) => g.word), [glossary])
  const artistry = useMemo(() => (bayt ? analyzeBaytArtistry(bayt, cur, total, ghazal) : ''), [bayt, cur, total, ghazal])

  const ghazalHits = useMemo(() => {
    const query = plainFa(q)
    if (query.length < 1) return GHAZAL_INDEX.slice(0, 30)
    const num = Number(query.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
    if (Number.isInteger(num) && num >= 1 && num <= GHAZALIYAT_COUNT) {
      return [GHAZAL_INDEX[num - 1]]
    }
    return GHAZAL_INDEX.filter((g) => plainFa(`${g.first} ${g.second} ${g.metre}`).includes(query)).slice(0, 40)
  }, [q])

  const flash = (what: string) => {
    setDone(what)
    window.setTimeout(() => setDone((d) => (d === what ? null : d)), 1700)
  }

  const cite = `سعدی شیرازی، غزلیات، غزل ${faNum(ghazal.n)}`
  const lines = bayt ? [bayt.l[0], bayt.l[1]] : []
  const url = bayt ? lineLinkUrl(SITE_URL, saadiGhazalPath(ghazal.n), `b-${cur + 1}`) : ''

  const copy = async (what: 'text' | 'link') => {
    try {
      await navigator.clipboard.writeText(what === 'text' ? verseShareText(lines, `${cite}، بیت ${faNum(cur + 1)}`, url) : url)
      track('share', { method: what === 'text' ? 'copy_text' : 'copy_link', content_type: 'bayt', book: 'saadi-ghazaliyat' })
      flash(what)
    } catch {
      // clipboard blocked
    }
  }

  const card = async () => {
    const blob = await verseCardBlob(lines, `${cite}، بیت ${faNum(cur + 1)}`)
    if (!blob) return
    track('share', { method: 'image_card', content_type: 'bayt', book: 'saadi-ghazaliyat' })
    if (await shareOrDownload(blob, `iiraan-saadi-ghazal-${ghazal.n}-bayt-${cur + 1}.png`, `${cite}\n${url}`) === 'downloaded') flash('card')
  }

  const switchGhazal = (n: number) => {
    if (onNavigateGhazal) {
      setPanel(null)
      onNavigateGhazal(n)
    } else {
      window.location.href = `${saadiGhazalPath(n)}?focus=1`
    }
  }

  if (!bayt) return null
  const progress = storyProgress(cur, total)

  const ui = (
    <div
      ref={root}
      className="vr shr"
      data-vr-native="night"
      role="dialog"
      aria-modal="true"
      aria-label={`کتاب‌خوان غزلیات سعدی، غزل ${faNum(ghazal.n)}`}
      tabIndex={-1}
    >
      <Shamseh className="shr-mark" />
      <header className="shr-top">
        <button type="button" className="shr-btn" onClick={onClose} aria-label="بستن کتاب‌خوان و بازگشت به غزل">
          <Icon d={I.close} /><span className="shr-btn-l">بازگشت</span>
        </button>
        <div className="shr-title">
          <p className="shr-title-a">غزلیات سعدی · غزل {faNum(ghazal.n)}</p>
          <p className="shr-title-b">{ghazal.bayts[0]?.l[0]}</p>
        </div>
        <div className="shr-tools">
          <button type="button" className="shr-btn" aria-pressed={panel === 'index'} aria-controls="shr-panel" aria-label="فهرست و جست‌وجو" onClick={() => setPanel(panel === 'index' ? null : 'index')}>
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
          <div className="shr-head">
            <Sarlowh className="shr-sarlowh" />
            <p className="shr-head-t">غزل شمارهٔ {faNum(ghazal.n)}</p>
            <p className="shr-head-s">بیت {faNum(cur + 1)} از {faNum(total)} · {ghazal.metre || 'غزلیات سعدی'}</p>
          </div>
          <ol ref={strip} className="shr-strip" aria-label="بیت‌ها، بیت‌به‌بیت">
            {windowIndexes(cur, total, RADIUS).map((i) => {
              const b = ghazal.bayts[i]
              const d = i - cur
              const isCur = d === 0
              return (
                <li
                  key={`${ghazal.n}-${i}`}
                  className="shr-row"
                  data-cur={isCur || undefined}
                  data-a={Math.abs(d)}
                  style={{ ['--d' as string]: d, ['--rs' as string]: scaleFor(b.l[0], b.l[1]) }}
                  aria-current={isCur ? 'true' : undefined}
                  aria-hidden={Math.abs(d) > 1 || undefined}
                  onClick={() => { if (!isCur) go(i) }}
                >
                  <p className="shr-mesras">
                    {[b.l[0], b.l[1]].map((t, k) => (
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
          <div className="shr-margin-in" key={`${ghazal.n}-${cur}`}>
            <div className="shr-mhead">
              <span className="shr-medal"><Shamseh className="shr-medal-s" /><b>{faNum(cur + 1)}</b></span>
              <div>
                <p className="shr-mlabel">حاشیه · معنی و توضیحات</p>
                <p className="shr-mwhere">غزل {faNum(ghazal.n)} از {faNum(GHAZALIYAT_COUNT)} · بیت {faNum(cur + 1)} از {faNum(total)}</p>
              </div>
            </div>

            <p className="shr-k">معنی بیت</p>
            <p className="shr-meaning">{bayt.m.text}</p>

            {glossary.length > 0 && (
              <>
                <p className="shr-k">واژه‌نامه و تلمیحات بیت</p>
                <dl className="shr-gloss">
                  {glossary.map((g, i) => (
                    <div key={g.word} data-hot={hot === i || undefined} onClick={() => setHot(hot === i ? null : i)}>
                      <dt>{g.word}</dt>
                      <dd>{g.meaning}</dd>
                    </div>
                  ))}
                </dl>
              </>
            )}

            {artistry && (
              <>
                <p className="shr-k">وزن و هنر بیت</p>
                <p className="shr-art">{artistry}</p>
              </>
            )}

            {cur === total - 1 && (
              <div className="shr-end">
                <p>به پایان غزل {faNum(ghazal.n)} رسیدید.</p>
                <div className="sg-reader-switch">
                  {ghazal.n < GHAZALIYAT_COUNT && (
                    <button type="button" onClick={() => switchGhazal(ghazal.n + 1)}>غزل بعد ({faNum(ghazal.n + 1)})</button>
                  )}
                  {ghazal.n > 1 && (
                    <button type="button" onClick={() => switchGhazal(ghazal.n - 1)}>غزل پیشین ({faNum(ghazal.n - 1)})</button>
                  )}
                </div>
              </div>
            )}

            <div className="shr-acts">
              <button type="button" onClick={() => void copy('text')}>{done === 'text' ? 'رونوشت شد' : 'رونوشت بیت'}</button>
              <button type="button" onClick={() => void copy('link')}>{done === 'link' ? 'پیوند رونوشت شد' : 'پیوند'}</button>
              <button type="button" onClick={() => void card()}>{done === 'card' ? 'تصویر آماده شد' : 'تصویر'}</button>
              <a href={ghazal.url} target="_blank" rel="noopener noreferrer">در گنجور</a>
            </div>
            <p className="shr-prov">
              {bayt.m.ai
                ? 'متن غزل عیناً از گنجور آمده و معنی این بیت از برگردان هوشمند گنجور است.'
                : 'متن غزل و معنی این بیت از گنجور (دیوان سعدی) گردآوری شده است.'}
            </p>
          </div>
        </aside>
      </div>

      <footer className="shr-foot">
        <p className="shr-count">بیت <b>{faNum(cur + 1)}</b> از {faNum(total)}</p>
        <div className="shr-track">
          <div className="shr-fill" style={{ width: `${progress * 100}%` }} />
          <input
            type="range"
            className="shr-range"
            min={0}
            max={Math.max(0, total - 1)}
            value={cur}
            onChange={(e) => go(Number(e.target.value))}
            aria-label="جابه‌جایی میان بیت‌های غزل"
          />
        </div>
        <div className="sg-reader-switch" style={{ marginTop: 0 }}>
          {ghazal.n > 1 && <button type="button" onClick={() => switchGhazal(ghazal.n - 1)} aria-label="غزل پیشین">غزل پیشین</button>}
          {ghazal.n < GHAZALIYAT_COUNT && <button type="button" onClick={() => switchGhazal(ghazal.n + 1)} aria-label="غزل بعدی">غزل بعد</button>}
        </div>
      </footer>

      {panel && (
        <div className="shr-drawer-bg" onClick={() => setPanel(null)}>
          <div id="shr-panel" className="shr-drawer" role="region" aria-label={panel === 'index' ? 'فهرست و جست‌وجو' : 'نمای خواندن'} onClick={(e) => e.stopPropagation()}>
            <div className="shr-drawer-h">
              <h2>{panel === 'index' ? 'فهرست غزلیات سعدی' : 'نمای خواندن'}</h2>
              <button type="button" className="shr-btn" onClick={() => setPanel(null)} aria-label="بستن پنل"><Icon d={I.close} size={18} /></button>
            </div>

            {panel === 'index' ? (
              <>
                <div className="shr-tabs" role="tablist">
                  <button type="button" role="tab" aria-selected={tab === 'bayts'} onClick={() => setTab('bayts')}>بیت‌های این غزل</button>
                  <button type="button" role="tab" aria-selected={tab === 'search'} onClick={() => setTab('search')}>۶۳۷ غزل</button>
                  <button type="button" role="tab" aria-selected={tab === 'famous'} onClick={() => setTab('famous')}>برگزیده‌ها</button>
                </div>

                {tab === 'bayts' && (
                  <ol className="shr-list">
                    {ghazal.bayts.map((b, i) => (
                      <li key={i}>
                        <button type="button" data-cur={i === cur || undefined} onClick={() => { go(i); setPanel(null) }}>
                          <span>بیت {faNum(i + 1)}: {b.l[0]}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                )}

                {tab === 'search' && (
                  <div className="shr-search">
                    <input
                      type="search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="شماره غزل (۱ تا ۶۳۷) یا واژه‌ای از مطلع…"
                      aria-label="جست‌وجو در ۶۳۷ غزل سعدی"
                    />
                    <ol className="shr-list">
                      {ghazalHits.map((g) => (
                        <li key={g.n}>
                          <button type="button" data-cur={g.n === ghazal.n || undefined} onClick={() => switchGhazal(g.n)}>
                            <span>غزل {faNum(g.n)}: {g.first}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {tab === 'famous' && (
                  <ol className="shr-list">
                    {FAMOUS_GHAZALS.map((f) => (
                      <li key={f.n}>
                        <button type="button" data-cur={f.n === ghazal.n || undefined} onClick={() => switchGhazal(f.n)}>
                          <span>غزل {faNum(f.n)}: {f.title}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                )}
              </>
            ) : (
              <div className="shr-look">
                <p className="shr-k">قلم شعر</p>
                <div className="shr-opts">
                  {VERSE_FONTS.map((f) => (
                    <button key={f} type="button" aria-pressed={prefs.font === f} onClick={() => updatePref({ ...prefs, font: f }, 'font')}>
                      {FONT_LABELS[f]}
                    </button>
                  ))}
                </div>
                <p className="shr-k">اندازهٔ خط</p>
                <div className="shr-opts">
                  <button type="button" onClick={() => updatePref(stepSize(prefs, -1), 'size')} disabled={prefs.size === 0}>کوچک‌تر</button>
                  <span>{faNum(prefs.size + 1)} از {faNum(VERSE_SIZE_STEPS.length)}</span>
                  <button type="button" onClick={() => updatePref(stepSize(prefs, 1), 'size')} disabled={prefs.size === VERSE_SIZE_STEPS.length - 1}>بزرگ‌تر</button>
                </div>
                <p className="shr-k">رنگ صفحه</p>
                <div className="shr-opts">
                  {VERSE_THEMES.map((t) => (
                    <button key={t} type="button" aria-pressed={prefs.theme === t} onClick={() => updatePref({ ...prefs, theme: t }, 'theme')}>
                      {THEME_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )

  return typeof document !== 'undefined' ? createPortal(ui, document.body) : null
}

export default GhazaliyatBookReader
