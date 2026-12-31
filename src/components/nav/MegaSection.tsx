/* One titled section of a menu panel: the first choices are shown, the rest wait behind «بیشتر» (they stay in the page
 * for crawlers and screen readers once opened; keyboard arrows skip what is closed). Pure markup plus one flag. */
import { useState } from 'react'
import type { NavLinkItem, NavSection } from './menu'
import { splitSection } from './menu'
import { NavLink } from './NavLink'

export function MegaSection({ sec, locale, here, onGo }: { sec: NavSection; locale: 'fa' | 'en'; here: (href: string) => 'page' | undefined; onGo: () => void }) {
  const { main, more } = splitSection(sec)
  const [open, setOpen] = useState(false)
  const item = (i: NavLinkItem) => (
    <NavLink key={i.href} role="menuitem" tabIndex={-1} href={i.href} aria-current={here(i.href)} className="ih-dd-item" onClick={onGo}>
      <span>{i.label}{i.isNew && <span className="ih-dd-new">{locale === 'en' ? 'new' : 'تازه'}</span>}</span>
      {i.hint && <small>{i.hint}</small>}
    </NavLink>
  )
  const fresh = more.filter((i) => i.isNew).length
  return (
    <>
      {main.map(item)}
      {more.length ? (
        <>
          <button type="button" role="menuitem" tabIndex={-1} className="ih-dd-more" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? 'کمتر' : `بیشتر (${more.length}${fresh ? `، ${fresh} تازه` : ''})`}
          </button>
          {open ? more.map(item) : null}
        </>
      ) : null}
    </>
  )
}
