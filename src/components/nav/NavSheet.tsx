/* The phone's «فهرست»: every section of the site in one sheet that rises from the bottom bar. It is a modal dialog:
 * focus moves into it and stays there, Escape or the backdrop closes it, the page behind does not scroll, and focus
 * returns to the button that opened it. Links are plain <a href>, so the list also works as a map of the site. */
import { useCallback, useEffect, useRef, useState, type CSSProperties } from 'react'
import { Shamseh } from '../Ornament'
import { NavIcon } from './NavIcon'
import { NavLink } from './NavLink'
import { isActive, splitSection, type NavLinkItem, type NavSection } from './menu'

export const SHEET_ID = 'nav-sheet'
const CLOSE_MS = 200

export interface NavSheetProps {
  title: string
  closeLabel: string
  /** the plain destinations shown as large tiles above the sections */
  doors: readonly NavLinkItem[]
  sections: readonly NavSection[]
  pathname: string
  onClose: () => void
  /** the element that gets focus back */
  returnTo: string
}

const focusables = (el: HTMLElement | null) => Array.from(el?.querySelectorAll<HTMLElement>('a[href], button:not([disabled])') ?? [])

export function NavSheet({ title, closeLabel, doors, sections, pathname, onClose, returnTo }: NavSheetProps) {
  const box = useRef<HTMLDivElement>(null)
  const closeBtn = useRef<HTMLButtonElement>(null)
  const [leaving, setLeaving] = useState(false)
  const [more, setMore] = useState<Record<number, boolean>>({})
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  // slide out first, then unmount
  const close = useCallback(() => {
    if (timer.current) return
    setLeaving(true)
    timer.current = setTimeout(() => { onClose(); document.getElementById(returnTo)?.focus() }, CLOSE_MS)
  }, [onClose, returnTo])

  useEffect(() => {
    const root = document.documentElement
    const before = root.style.overflow
    root.style.overflow = 'hidden'
    closeBtn.current?.focus()
    return () => { root.style.overflow = before; if (timer.current) clearTimeout(timer.current) }
  }, [])

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); close(); return }
      if (e.key !== 'Tab') return
      const list = focusables(box.current)
      const first = list[0]
      const last = list[list.length - 1]
      if (!first || !last) return
      const at = document.activeElement
      if (e.shiftKey && (at === first || !box.current?.contains(at))) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && (at === last || !box.current?.contains(at))) { e.preventDefault(); first.focus() }
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [close])

  const here = (href: string) => (isActive(href, pathname) ? ('page' as const) : undefined)
  return (
    <div className="ih-sheet-wrap" data-leaving={leaving || undefined}>
      <div className="ih-sheet-shade" onClick={close} aria-hidden="true" />
      <div ref={box} id={SHEET_ID} role="dialog" aria-modal="true" aria-label={title} className="ih-sheet">
        <div className="ih-sheet-head">
          <p className="ih-sheet-name"><Shamseh className="size-7" /><span>{title}</span></p>
          <button ref={closeBtn} type="button" className="ih-sheet-close" aria-label={closeLabel} onClick={close}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
          </button>
        </div>
        <div className="ih-sheet-body">
          {doors.length > 0 && (
            <ul className="ih-sheet-doors">
              {doors.map((d) => (
                <li key={d.href}>
                  <NavLink href={d.href} aria-current={here(d.href)} onClick={onClose}>
                    {d.icon && <NavIcon kind={d.icon} />}<span>{d.label}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
          {sections.map((s, n) => (
            <section key={s.title ?? n} className="ih-sheet-sec" aria-labelledby={s.title ? `nav-sheet-s${n}` : undefined} style={{ '--i': n } as CSSProperties}>
              {s.title && <h2 id={`nav-sheet-s${n}`} className="ih-sheet-title">{s.title}</h2>}
              <ul className="ih-sheet-links">
                {splitSection(s).main.map((i) => <li key={i.href}><NavLink href={i.href} aria-current={here(i.href)} onClick={onClose}>{i.label}{i.isNew && <span className="ih-dd-new">تازه</span>}</NavLink></li>)}
                {splitSection(s).more.length ? (
                  <li className="ih-sheet-more"><button type="button" aria-expanded={!!more[n]} onClick={() => setMore({ ...more, [n]: !more[n] })}>{more[n] ? 'کمتر' : `بیشتر (${splitSection(s).more.length})`}</button></li>
                ) : null}
                {more[n] ? splitSection(s).more.map((i) => <li key={i.href}><NavLink href={i.href} aria-current={here(i.href)} onClick={onClose}>{i.label}{i.isNew && <span className="ih-dd-new">تازه</span>}</NavLink></li>) : null}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </div>
  )
}
