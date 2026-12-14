import { browserStorage } from '../../lib/safeStorage'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import {
  DEFAULT_VERSE_PREFS, FONT_LABELS, THEME_LABELS, VERSE_FONTS, VERSE_SIZE_STEPS, VERSE_THEMES, faNum, loadVersePrefs, moveIndex,
  columnEm, readProgress, saveVersePrefs, stepSize, versePrefAttrs, type VersePrefs,
} from '../../lib/verseReader'
import { track } from '../../lib/engagement'
import '../library/naskh.css'
import './verse-reader.css'

/** What every bayt in a reader needs to share itself: who wrote it and where it lives. */
export interface VerseContext { cite: string; path: string; book: string }

const Ctx = createContext<VerseContext>({ cite: '', path: '/', book: '' })
export const useVerseContext = () => useContext(Ctx)

export function applyPrefs(p: VersePrefs) {
  const d = document.documentElement
  const a = versePrefAttrs(p)
  const set = (k: string, v: string | null) => (v ? d.setAttribute(k, v) : d.removeAttribute(k))
  set('data-vr-theme', a.theme)
  set('data-vr-font', a.font)
  set('data-vr-focus', a.focus)
  d.style.setProperty('--vr-scale', a.scale)
}

const isTyping = (t: EventTarget | null) =>
  t instanceof HTMLElement && (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName))

/**
 * The reading surface for a poem: a toolbar (size, paper, script, focus), a progress line,
 * the current-bayt highlight and j/k keyboard movement. Bayts inside mark themselves with data-vr-bayt.
 */
export function VerseReader({
  cite, path, book, native = 'paper', extra, children,
}: VerseContext & { native?: 'paper' | 'night'; extra?: ReactNode; children: ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [prefs, setPrefs] = useState<VersePrefs>(DEFAULT_VERSE_PREFS)
  const [pos, setPos] = useState({ current: -1, total: 0 })
  const [panel, setPanel] = useState(false)

  useEffect(() => { setPrefs(loadVersePrefs(browserStorage() ?? undefined)) }, [])

  const update = useCallback((next: VersePrefs, what: string) => {
    setPrefs(next)
    applyPrefs(next)
    saveVersePrefs(browserStorage() ?? undefined, next)
    track('reader_pref', { book, pref: what })
  }, [book])

  // which bayt is the reader on: the one nearest the upper-middle of the viewport
  useEffect(() => {
    const el = root.current
    if (!el) return
    let items: HTMLElement[] = []
    let current: HTMLElement | null = null
    const visible = new Set<HTMLElement>()
    const pick = () => {
      const mid = window.innerHeight * 0.42
      let best: HTMLElement | null = null, bestD = Infinity
      for (const v of visible) {
        const r = v.getBoundingClientRect()
        const d = Math.abs((r.top + r.bottom) / 2 - mid)
        if (d < bestD) { bestD = d; best = v }
      }
      if (!best || best === current) return
      current?.removeAttribute('data-vr-current')
      best.setAttribute('data-vr-current', '')
      current = best
      setPos({ current: items.indexOf(best), total: items.length })
    }
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) visible.add(e.target as HTMLElement); else visible.delete(e.target as HTMLElement) }
      pick()
    }, { rootMargin: '-15% 0px -35% 0px' })
    const scan = () => {
      io.disconnect(); visible.clear()
      items = Array.from(el.querySelectorAll<HTMLElement>('[data-vr-bayt]'))
      for (const n of items) io.observe(n)
      setPos((p) => ({ current: current ? items.indexOf(current) : p.current, total: items.length }))
    }
    scan()
    let raf = 0
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(pick) }
    window.addEventListener('scroll', onScroll, { passive: true })
    const mo = new MutationObserver(() => scan())
    mo.observe(el, { childList: true, subtree: true })
    return () => { io.disconnect(); mo.disconnect(); window.removeEventListener('scroll', onScroll); cancelAnimationFrame(raf); current?.removeAttribute('data-vr-current') }
  }, [])

  // size the two hemistich columns to the poem's longest hemistich, measured with the font actually in use
  useEffect(() => {
    const el = root.current
    if (!el) return
    let cancelled = false
    const canvas = document.createElement('canvas').getContext('2d')
    const measure = () => {
      const ms = Array.from(el.querySelectorAll<HTMLElement>('.vr-m'))
      if (!ms.length || !canvas || cancelled) return
      const cs = getComputedStyle(ms[0])
      canvas.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`
      const widths = ms.map((m) => canvas.measureText(m.textContent ?? '').width)
      // Nastaliq's cursive overhangs run past what the canvas reports, so it gets more room
      const em = columnEm(widths, parseFloat(cs.fontSize), prefs.font === 'nastaliq' ? 1.1 : 1.03)
      if (em) el.style.setProperty('--vr-col', `${em}em`)
      else el.style.removeProperty('--vr-col')
      // hemistichs close to the full column are justified to it; shorter ones sit centred, as in printed divans
      const max = Math.max(...widths)
      ms.forEach((m, i) => m.toggleAttribute('data-fit', widths[i] >= max * 0.94))
    }
    const first = el.querySelector<HTMLElement>('.vr-m')
    const fontSpec = first ? (() => { const cs = getComputedStyle(first); return `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}` })() : ''
    void (fontSpec ? document.fonts.load(fontSpec, first?.textContent ?? '') : Promise.resolve()).catch(() => undefined).then(measure)
    const mo = new MutationObserver(() => measure())
    mo.observe(el, { childList: true, subtree: true })
    return () => { cancelled = true; mo.disconnect() }
  }, [prefs.font])

  // j / k (and the Persian keys in the same place, ت / ن) move one bayt
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || isTyping(e.target)) return
      const delta = e.key === 'j' || e.key === 'ت' ? 1 : e.key === 'k' || e.key === 'ن' ? -1 : 0
      if (!delta || !root.current) return
      const items = Array.from(root.current.querySelectorAll<HTMLElement>('[data-vr-bayt]'))
      const cur = items.findIndex((n) => n.hasAttribute('data-vr-current'))
      const target = items[moveIndex(cur, delta, items.length)]
      if (!target) return
      e.preventDefault()
      const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      target.scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' })
      target.focus({ preventScroll: true })
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const progress = readProgress(pos.current, pos.total)

  return (
    <Ctx.Provider value={{ cite, path, book }}>
      <div ref={root} className="vr" data-vr-native={native}>
        <div className="vr-bar" role="toolbar" aria-label="ابزار خواندن شعر">
          <div className="vr-bar-row">
            <p className="vr-pos" aria-live="off">
              {pos.total > 0 && pos.current >= 0 ? <>بیت <b>{faNum(pos.current + 1)}</b> از {faNum(pos.total)}</> : <>{faNum(pos.total)} بیت</>}
            </p>
            <div className="vr-tools">
              {extra}
              <button type="button" className="vr-tool" onClick={() => update(stepSize(prefs, -1), 'size')} disabled={prefs.size === 0} aria-label="کوچک‌تر کردن شعر">آ<small>−</small></button>
              <button type="button" className="vr-tool" onClick={() => update(stepSize(prefs, 1), 'size')} disabled={prefs.size === VERSE_SIZE_STEPS.length - 1} aria-label="بزرگ‌تر کردن شعر"><big>آ</big><small>+</small></button>
              <button type="button" className="vr-tool" aria-expanded={panel} aria-controls="vr-panel" onClick={() => setPanel((v) => !v)}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1 0 1.6-.8 1.6-1.6 0-.5-.2-.8-.4-1.1-.3-.3-.4-.6-.4-1 0-.9.7-1.6 1.6-1.6H16a5 5 0 0 0 5-5C21 6.6 17 3 12 3Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="7.5" cy="11" r="1.3" fill="currentColor" /><circle cx="10.5" cy="7.2" r="1.3" fill="currentColor" /><circle cx="15" cy="7.4" r="1.3" fill="currentColor" /></svg>
                <span className="vr-tool-l">نما</span>
              </button>
              <button type="button" className="vr-tool" aria-pressed={prefs.focus} onClick={() => update({ ...prefs, focus: !prefs.focus }, 'focus')}>
                <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" fill="none" stroke="currentColor" strokeWidth="1.6" /><circle cx="12" cy="12" r="3" fill="currentColor" /></svg>
                <span className="vr-tool-l">{prefs.focus ? 'خروج از تمرکز' : 'تمرکز'}</span>
              </button>
            </div>
          </div>
          <div id="vr-panel" className="vr-panel" hidden={!panel}>
            <fieldset>
              <legend>زمینه</legend>
              {VERSE_THEMES.map((t) => (
                <button key={t} type="button" className={`vr-chip vr-sw-${t}`} aria-pressed={prefs.theme === t} onClick={() => update({ ...prefs, theme: t }, 'theme')}>{THEME_LABELS[t]}</button>
              ))}
            </fieldset>
            <fieldset>
              <legend>خط شعر</legend>
              {VERSE_FONTS.map((f) => (
                <button key={f} type="button" className={`vr-chip vr-font-${f}`} aria-pressed={prefs.font === f} onClick={() => update({ ...prefs, font: f }, 'font')}>{FONT_LABELS[f]}</button>
              ))}
            </fieldset>
            <p className="vr-hint">روی هر بیت بزنید تا معنی‌اش باز شود. با کلیدهای <kbd>j</kbd> و <kbd>k</kbd> بیت‌به‌بیت پیش و پس بروید.</p>
            <button type="button" className="vr-chip vr-reset" onClick={() => update({ ...DEFAULT_VERSE_PREFS }, 'reset')} hidden={prefs.size === 1 && prefs.theme === 'auto' && prefs.font === 'naskh' && !prefs.focus}>بازگشت به پیش‌فرض</button>
            <button type="button" className="vr-chip" onClick={() => setPanel(false)}>بستن</button>
          </div>
          <div className="vr-progress" aria-hidden="true"><span style={{ transform: `scaleX(${progress})` }} /></div>
        </div>
        <div className="vr-surface">
          <span className="vr-sarlowh" aria-hidden="true" />
          {children}
          <span className="vr-finis" aria-hidden="true" />
        </div>
      </div>
    </Ctx.Provider>
  )
}
