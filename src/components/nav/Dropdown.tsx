/* A header dropdown: a button that opens a small menu. Click or tap toggles it; ArrowDown/Enter/Space open it on the
 * first item; ArrowUp/ArrowDown/Home/End move between items; Escape closes it and returns focus; a click outside, Tab
 * out of it, or a page change closes it. A panel wider than the room beside its trigger moves until it fits the window. Only one header dropdown is open at a time (the parent owns `open`). */
import { useEffect, useId, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from 'react'

export interface DropdownProps {
  label: ReactNode
  /** accessible name of the trigger when its visible label is not enough */
  ariaLabel?: string
  open: boolean
  onOpenChange: (open: boolean) => void
  /** which edge of the trigger the panel lines up with */
  align?: 'start' | 'end'
  active?: boolean
  special?: boolean
  triggerClassName?: string
  panelClassName?: string
  /** the menu items: elements with role="menuitem" */
  children: ReactNode
  head?: ReactNode
  testId?: string
}

const items = (panel: HTMLElement | null) => Array.from(panel?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])

export function Dropdown({ label, ariaLabel, open, onOpenChange, align = 'start', active, special, triggerClassName = '', panelClassName = '', children, head, testId }: DropdownProps) {
  const id = useId()
  const box = useRef<HTMLDivElement>(null)
  const btn = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const focusFirst = useRef<'first' | 'last' | null>(null)

  useEffect(() => {
    if (!open) return
    const off = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) onOpenChange(false) }
    document.addEventListener('pointerdown', off)
    if (focusFirst.current) {
      const list = items(panel.current)
      ;(focusFirst.current === 'first' ? list[0] : list[list.length - 1])?.focus()
      focusFirst.current = null
    }
    return () => document.removeEventListener('pointerdown', off)
  }, [open, onOpenChange])

  // a wide panel near the window's edge slides sideways until all of it is on screen
  useLayoutEffect(() => {
    const el = panel.current
    if (!open || !el) return
    const fit = () => {
      el.style.translate = ''
      const r = el.getBoundingClientRect()
      const edge = 8
      const dx = r.left < edge ? edge - r.left : r.right > window.innerWidth - edge ? window.innerWidth - edge - r.right : 0
      if (dx) el.style.translate = `${Math.round(dx)}px 0`
    }
    fit()
    window.addEventListener('resize', fit)
    return () => window.removeEventListener('resize', fit)
  }, [open])

  const onTriggerKey = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      focusFirst.current = e.key === 'ArrowDown' ? 'first' : 'last'
      if (open) { const l = items(panel.current); (e.key === 'ArrowDown' ? l[0] : l[l.length - 1])?.focus(); focusFirst.current = null }
      else onOpenChange(true)
    } else if (e.key === 'Escape' && open) { e.preventDefault(); onOpenChange(false) }
  }
  const onTriggerClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    // a keyboard "click" (Enter/Space) lands on the first item; a pointer click just opens
    if (!open && e.detail === 0) focusFirst.current = 'first'
    onOpenChange(!open)
  }
  const onPanelKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const list = items(panel.current)
    const at = list.indexOf(document.activeElement as HTMLElement)
    const move = (i: number) => { e.preventDefault(); list[(i + list.length) % list.length]?.focus() }
    if (e.key === 'ArrowDown') move(at + 1)
    else if (e.key === 'ArrowUp') move(at - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(list.length - 1)
    else if (e.key === 'Escape') { e.preventDefault(); onOpenChange(false); btn.current?.focus() }
    else if (e.key === 'Tab') onOpenChange(false)
  }

  return (
    <div ref={box} className="ih-dd" data-open={open || undefined} data-testid={testId}>
      <button
        ref={btn}
        type="button"
        className={`ih-dd-trigger ${special ? 'ih-dd-special' : ''} ${active ? 'ih-dd-active' : ''} ${triggerClassName}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={id}
        aria-label={ariaLabel}
        onClick={onTriggerClick}
        onKeyDown={onTriggerKey}
      >
        {label}
        <svg className="ih-dd-chev" viewBox="0 0 12 12" width="12" height="12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </button>
      <div ref={panel} id={id} role="menu" hidden={!open} className={`ih-dd-panel ih-dd-${align} ${panelClassName}`} onKeyDown={onPanelKey}>
        {head}
        {children}
      </div>
    </div>
  )
}
