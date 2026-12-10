import { useSyncExternalStore } from 'react'
import { toasts } from './toasts'
import { Medal } from './Medal'

const none: never[] = []

/** The site's notices: one at a time, at the bottom above the phone's bar (never over the page's top), read out politely, gone by themselves. */
export function PassportToasts() {
  const list = useSyncExternalStore(toasts.subscribe, toasts.all, () => none)
  return (
    <div className="pp-toasts" role="status" aria-live="polite" data-testid="passport-toasts">
      {list.map((t) => (
        <div key={t.id} className="pp-toast" data-kind={t.kind}>
          <span className="pp-toast-icon" aria-hidden="true">{t.kind === 'badge' ? <Medal glyph={t.glyph ?? ''} earned size={36} /> : <StampMark />}</span>
          <p className="pp-toast-text">
            <span className="pp-toast-kicker">{t.kind === 'badge' ? 'نشان تازه' : 'مُهر تازه در گذرنامه'}</span>
            <b>{t.title}</b>
          </p>
          <a className="pp-toast-link" href="/passport">گذرنامه</a>
          <button type="button" className="pp-toast-x" aria-label="بستن" onClick={() => toasts.dismiss(t.id)}>×</button>
        </div>
      ))}
    </div>
  )
}

function StampMark() {
  return (
    <svg viewBox="0 0 40 40" width="36" height="36"><circle cx="20" cy="20" r="17" fill="none" stroke="currentColor" strokeWidth="2" /><circle cx="20" cy="20" r="13" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" /><path d="M20 10l2.9 7.1L30 20l-7.1 2.9L20 30l-2.9-7.1L10 20l7.1-2.9z" fill="currentColor" /></svg>
  )
}
