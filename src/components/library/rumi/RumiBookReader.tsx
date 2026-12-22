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
  clampIndex, markWords, storyProgress, windowIndexes,
} from '../../../lib/shahnamehReader'
import { analyzeRumiBaytArtistry, extractRumiBaytGlossary } from '../../../data/library/rumi/lexicon'
import { applyPrefs } from '../../verse/VerseReader'
import { shareOrDownload, verseCardBlob } from '../../verse/verseCard'
import { FrameCorner, Sarlowh, Shamseh } from '../../shahnameh/reader/ornaments'
import '../../shahnameh/reader/book-reader.css'

const RADIUS = 3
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

export interface RumiReaderBayt {
  l: readonly [string, string]
  m: { text: string; ai: boolean }
}

export interface RumiQuickItem {
  key: string
  badge: string
  title: string
  subtitle?: string
  onSelect: () => void
}

export interface RumiBookReaderProps {
  bookKey: 'masnavi' | 'shams' | 'khamseh'
  bookLabel: string
  headingA: string
  headingB: string
  cite: string
  pagePath: string
  fileSlug: string
  metre: string
  rhyme?: string
  summary: { text: string; ai: boolean }
  bayts: readonly RumiReaderBayt[]
  ganjoorUrl: string
  startIndex?: number
  prevLabel?: string
  nextLabel?: string
  onPrev?: () => void
  onNext?: () => void
  onSaveBayt?: (baytIndex: number) => void
  searchItems: (query: string) => RumiQuickItem[]
  famousItems: readonly RumiQuickItem[]
  extractGlossary?: (a: string, b: string) => { word: string; meaning: string }[]
  analyzeArtistry?: (a: string, b: string, metre: string, rhyme?: string) => string[]
  onClose: () => void
}

export function RumiBookReader({
  bookKey,
  bookLabel,
  headingA,
  headingB,
  cite,
  pagePath,
  fileSlug,
  metre,
  rhyme,
  summary,
  bayts,
  ganjoorUrl,
  startIndex = 0,
  prevLabel,
  nextLabel,
  onPrev,
  onNext,
  onSaveBayt,
  searchItems,
  famousItems,
  extractGlossary = extractRumiBaytGlossary,
  analyzeArtistry = analyzeRumiBaytArtistry,
  onClose,
}: RumiBookReaderProps) {
  const total = bayts.length
  const [cur, setCur] = useState(() => clampIndex(startIndex, total))
  const [panel, setPanel] = useState<Panel>(null)
  const [tab, setTab] = useState<'bayts' | 'search' | 'famous'>('bayts')
  const [q, setQ] = useState('')
  const [prefs, setPrefs] = useState<VersePrefs>(DEFAULT_VERSE_PREFS)
  const [hot, setHot] = useState<number | null>(null)
  const [done, setDone] = useState<string | null>(null)
  const root = useRef<HTMLDivElement>(null)
  const opener = useRef<Element | null>(null)

  useEffect(() => {
    setCur(clampIndex(startIndex, bayts.length))
    setHot(null)
  }, [pagePath, startIndex, bayts.length])

  const strip = useRef<HTMLOListElement>(null)
  const [box, setBox] = useState<{ w: number; h: number }>({ w: 0, h: 0 })
  useLayoutEffect(() => {
    const el = strip.current
    if (!el) return
    const readBox = () => setBox({ w: el.clientWidth, h: el.clientHeight })
    readBox()
    const ro = new ResizeObserver(readBox)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const [fit, setFit] = useState(1)
  useLayoutEffect(() => {
    const el = strip.current
    if (!el) return
    const parts = Array.from(el.querySelectorAll<HTMLElement>('.shr-bayt.is-cur .shr-m'))
    if (parts.length === 0) return
    let maxRatio = 1
    for (const m of parts) {
      if (m.clientWidth > 0 && m.scrollWidth > m.clientWidth) {
        maxRatio = Math.max(maxRatio, m.scrollWidth / m.clientWidth)
      }
    }
    setFit(maxRatio > 1.01 ? Math.max(0.68, 1 / maxRatio) : 1)
  }, [cur, box.w, prefs.size, prefs.font, pagePath])

  useEffect(() => {
    const p = loadVersePrefs(browserStorage() ?? undefined)
    setPrefs(p)
    applyPrefs(p)
  }, [])

  useEffect(() => {
    opener.current = document.activeElement
    const prevOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    root.current?.focus()
    return () => {
      document.body.style.overflow = prevOverflow
      if (opener.current instanceof HTMLElement) opener.current.focus()
    }
  }, [])

  useEffect(() => {
    onSaveBayt?.(cur)
  }, [cur, onSaveBayt])

  const setPref = (next: VersePrefs) => {
    setPrefs(next)
    applyPrefs(next)
    saveVersePrefs(browserStorage() ?? undefined, next)
  }

  const go = useCallback((idx: number) => {
    setCur(clampIndex(idx, total))
    setHot(null)
  }, [total])

  const step = useCallback((delta: number) => {
    setCur((c) => clampIndex(c + delta, total))
    setHot(null)
  }, [total])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target
      const typing = t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement
      if (e.key === 'Escape') {
        e.preventDefault()
        if (panel) setPanel(null)
        else onClose()
        return
      }
      if (typing) return
      if (e.key === 'Home') { e.preventDefault(); go(0); return }
      if (e.key === 'End') { e.preventDefault(); go(total - 1); return }
      const d =
        e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'ArrowLeft' || (e.key === ' ' && !e.shiftKey) ? 1
        : e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'ArrowRight' || (e.key === ' ' && e.shiftKey) ? -1
        : 0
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

  const bayt = bayts[cur]
  const glossary = useMemo(() => (bayt ? extractGlossary(bayt.l[0], bayt.l[1]) : []), [bayt, extractGlossary])
  const words = useMemo(() => glossary.map((g) => g.word), [glossary])
  const artistry = useMemo(() => (bayt ? analyzeArtistry(bayt.l[0], bayt.l[1], metre, rhyme) : []), [bayt, metre, rhyme, analyzeArtistry])
  const hits = useMemo(() => searchItems(q), [searchItems, q])

  const flash = (what: string) => {
    setDone(what)
    window.setTimeout(() => setDone((d) => (d === what ? null : d)), 1700)
  }

  const lines = bayt ? [bayt.l[0], bayt.l[1]] : []
  const url = bayt ? lineLinkUrl(SITE_URL, pagePath, `b-${cur + 1}`) : ''

  const copy = async (what: 'text' | 'link') => {
    try {
      await navigator.clipboard.writeText(what === 'text' ? verseShareText(lines, `${cite}، بیت ${faNum(cur + 1)}`, url) : url)
      track('share', { method: what === 'text' ? 'copy_text' : 'copy_link', content_type: 'bayt', book: bookKey === 'khamseh' ? 'nezami-khamseh' : `rumi-${bookKey}` })
      flash(what)
    } catch {
      // clipboard blocked
    }
  }

  const card = async () => {
    const blob = await verseCardBlob(lines, `${cite}، بیت ${faNum(cur + 1)}`)
    if (!blob) return
    track('share', { method: 'image_card', content_type: 'bayt', book: bookKey === 'khamseh' ? 'nezami-khamseh' : `rumi-${bookKey}` })
    if (await shareOrDownload(blob, `iiraan-${fileSlug}-bayt-${cur + 1}.png`, `${cite}\n${url}`) === 'downloaded') flash('card')
  }

  if (!bayt) return null
  const progress = storyProgress(cur, total)
  const visibleIdx = windowIndexes(cur, total, RADIUS)

  const ui = (
    <div
      ref={root}
      className="vr shr"
      data-vr-native="night"
      data-vr-theme={prefs.theme}
      role="dialog"
      aria-modal="true"
      aria-label={`کتاب‌خوان ${bookLabel}، ${headingA}`}
      tabIndex={-1}
    >
      <Shamseh className="shr-mark" />
      <header className="shr-top">
        <button type="button" className="shr-btn" onClick={onClose} aria-label="بستن کتاب‌خوان و بازگشت">
          <Icon d={I.close} /><span className="shr-btn-l">بازگشت</span>
        </button>
        <div className="shr-title">
          <p className="shr-title-a">{headingA}</p>
          <p className="shr-title-b">{headingB}</p>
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

          <div className="shr-sarlowh">
            <Sarlowh className="shr-sarlowh-svg" />
            <p className="shr-sarlowh-t">{headingA}</p>
          </div>

          <ol
            ref={strip}
            className="shr-strip"
            style={{ '--shr-fit': String(fit) } as React.CSSProperties}
          >
            {visibleIdx.map((idx) => {
              const b = bayts[idx]
              const dist = Math.abs(idx - cur)
              const isCur = dist === 0
              const renderHemistich = (text: string) => {
                if (!isCur || words.length === 0) return text
                return markWords(text, words).map((seg, si) =>
                  seg.word === undefined ? (
                    <span key={si}>{seg.text}</span>
                  ) : (
                    <mark
                      key={si}
                      className={`shr-w${hot === seg.word ? ' is-hot' : ''}`}
                      onMouseEnter={() => setHot(seg.word ?? null)}
                      onMouseLeave={() => setHot(null)}
                      onClick={() => setHot((h) => (h === seg.word ? null : (seg.word ?? null)))}
                    >
                      {seg.text}
                    </mark>
                  ),
                )
              }
              return (
                <li
                  key={idx}
                  className={`shr-bayt${isCur ? ' is-cur' : ''}`}
                  data-dist={dist}
                  aria-current={isCur ? 'step' : undefined}
                  onClick={() => { if (!isCur) go(idx) }}
                >
                  <span className="shr-bn">{faNum(idx + 1)}</span>
                  <div className="shr-lines">
                    <p className="shr-m">{renderHemistich(b.l[0])}</p>
                    {b.l[1] && <p className="shr-m">{renderHemistich(b.l[1])}</p>}
                  </div>
                </li>
              )
            })}
          </ol>

          <div className="shr-nav">
            <button type="button" className="shr-step" onClick={() => step(-1)} disabled={cur === 0} aria-label="بیت پیشین">
              <Icon d={I.up} />
            </button>
            <span className="shr-pos" aria-live="polite">
              بیت {faNum(cur + 1)} از {faNum(total)}
            </span>
            <button type="button" className="shr-step" onClick={() => step(1)} disabled={cur >= total - 1} aria-label="بیت بعدی">
              <Icon d={I.down} />
            </button>
          </div>

          <div className="shr-prog" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100} aria-label="پیشرفت خواندن">
            <span style={{ width: `${Math.round(progress * 100)}%` }} />
          </div>
        </section>

        <aside className="shr-margin" aria-label="معنی و شرح بیت">
          <div className="rm-note-box">
            <p className="rm-note-label">
              {bayt.m.ai ? 'معنی بیت (بازنویسی هوشمند گنجور)' : 'معنی و شرح بیت (گنجور)'}
            </p>
            <p className="rm-note-text">
              {bayt.m.text || 'برای این بیت شرح کوتاهی ثبت نشده است؛ از واژه‌نامه و خلاصهٔ شعر بهره ببرید.'}
            </p>
          </div>

          {glossary.length > 0 && (
            <div className="shr-gloss">
              <p className="shr-margin-k">واژگان و نمادهای عرفانی این بیت</p>
              <ul>
                {glossary.map((g, gi) => (
                  <li
                    key={g.word}
                    className={hot === gi ? 'is-hot' : undefined}
                    onMouseEnter={() => setHot(gi)}
                    onMouseLeave={() => setHot(null)}
                  >
                    <strong>{g.word}:</strong> {g.meaning}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {artistry.length > 0 && (
            <div className="rm-note-box">
              <p className="rm-note-label">وزن، موسیقی و نکتهٔ ادبی</p>
              <ul className="rm-artistry">
                {artistry.map((note, ni) => <li key={ni}>{note}</li>)}
              </ul>
            </div>
          )}

          {summary.text && (
            <div className="rm-note-box">
              <p className="rm-note-label">
                {summary.ai ? 'دربارهٔ این بخش / غزل (خلاصهٔ گنجور)' : 'دربارهٔ این بخش / غزل'}
              </p>
              <p className="rm-note-text">{summary.text}</p>
            </div>
          )}

          <div className="shr-acts">
            <button type="button" onClick={() => void copy('text')}>{done === 'text' ? 'رونوشت شد' : 'رونوشت بیت'}</button>
            <button type="button" onClick={() => void copy('link')}>{done === 'link' ? 'پیوند رونوشت شد' : 'پیوند'}</button>
            <button type="button" onClick={() => void card()}>{done === 'card' ? 'تصویر آماده شد' : 'تصویر'}</button>
            <a href={ganjoorUrl} target="_blank" rel="noopener noreferrer">در گنجور ↗</a>
          </div>

          {(onPrev || onNext) && (
            <div className="shr-acts" style={{ marginTop: '0.55rem' }}>
              {onPrev && <button type="button" onClick={onPrev}>← {prevLabel ?? 'پیشین'}</button>}
              {onNext && <button type="button" onClick={onNext}>{nextLabel ?? 'بعدی'} →</button>}
            </div>
          )}
        </aside>
      </div>

      {panel && (
        <div id="shr-panel" className="shr-drawer" role="region" aria-label={panel === 'index' ? 'فهرست و جست‌وجو' : 'تنظیمات نمای خواندن'}>
          <div className="shr-drawer-head">
            <strong>{panel === 'index' ? 'فهرست و جست‌وجو' : 'نمای کتاب‌خوان'}</strong>
            <button type="button" className="shr-btn" onClick={() => setPanel(null)} aria-label="بستن پنل">
              <Icon d={I.close} size={18} />
            </button>
          </div>

          {panel === 'index' ? (
            <div className="shr-drawer-body">
              <div className="shr-tabs" role="tablist">
                <button type="button" role="tab" aria-selected={tab === 'bayts'} className={tab === 'bayts' ? 'is-on' : ''} onClick={() => setTab('bayts')}>
                  بیت‌های این بخش ({faNum(total)})
                </button>
                <button type="button" role="tab" aria-selected={tab === 'search'} className={tab === 'search' ? 'is-on' : ''} onClick={() => setTab('search')}>
                  جست‌وجو
                </button>
                <button type="button" role="tab" aria-selected={tab === 'famous'} className={tab === 'famous' ? 'is-on' : ''} onClick={() => setTab('famous')}>
                  برگزیده‌ها
                </button>
              </div>

              {tab === 'bayts' && (
                <ol className="shr-list">
                  {bayts.map((b, i) => (
                    <li key={i}>
                      <button
                        type="button"
                        className={`shr-list-item${i === cur ? ' is-cur' : ''}`}
                        onClick={() => { go(i); setPanel(null) }}
                      >
                        <span className="shr-list-n">{faNum(i + 1)}</span>
                        <span>{b.l[0]}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}

              {tab === 'search' && (
                <div>
                  <input
                    type="search"
                    className="shr-input"
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    placeholder="جست‌وجو در عنوان، مطلع یا شماره..."
                    aria-label="جست‌وجو"
                  />
                  <ol className="shr-list" style={{ marginTop: '0.6rem' }}>
                    {hits.map((item) => (
                      <li key={item.key}>
                        <button
                          type="button"
                          className="shr-list-item"
                          onClick={() => { setPanel(null); item.onSelect() }}
                        >
                          <span className="shr-list-n">{item.badge}</span>
                          <span>{item.title}</span>
                        </button>
                      </li>
                    ))}
                  </ol>
                </div>
              )}

              {tab === 'famous' && (
                <ol className="shr-list">
                  {famousItems.map((item) => (
                    <li key={item.key}>
                      <button
                        type="button"
                        className="shr-list-item"
                        onClick={() => { setPanel(null); item.onSelect() }}
                      >
                        <span className="shr-list-n">{item.badge}</span>
                        <span>{item.title}</span>
                      </button>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          ) : (
            <div className="shr-drawer-body">
              <div className="shr-opt">
                <span className="shr-opt-l">پوستهٔ خواندن</span>
                <div className="shr-opt-row">
                  {VERSE_THEMES.map((t) => (
                    <button key={t} type="button" className={`shr-chip${prefs.theme === t ? ' is-on' : ''}`} onClick={() => setPref({ ...prefs, theme: t })}>
                      {THEME_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="shr-opt">
                <span className="shr-opt-l">قلم شعر</span>
                <div className="shr-opt-row">
                  {VERSE_FONTS.map((f) => (
                    <button key={f} type="button" className={`shr-chip${prefs.font === f ? ' is-on' : ''}`} onClick={() => setPref({ ...prefs, font: f })}>
                      {FONT_LABELS[f]}
                    </button>
                  ))}
                </div>
              </div>
              <div className="shr-opt">
                <span className="shr-opt-l">اندازهٔ قلم</span>
                <div className="shr-opt-row">
                  <button type="button" className="shr-chip" onClick={() => setPref(stepSize(prefs, -1))} disabled={prefs.size === 0}>
                    کوچک‌تر −
                  </button>
                  <button type="button" className="shr-chip" onClick={() => setPref(stepSize(prefs, 1))} disabled={prefs.size === VERSE_SIZE_STEPS.length - 1}>
                    بزرگ‌تر +
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )

  return typeof document === 'undefined' ? null : createPortal(ui, document.body)
}
