import { useEffect, useMemo, useState } from 'react'
import { NOTEBOOK_KEY, cloze, isDue, parseNotebook, removeNote, review, type NotebookState } from '../../lib/notebook/notebook'
import { fa } from '../../lib/format'
import { MemberGate } from '../join/MemberGate'
import { NOTEBOOK_EVENT } from '../../lib/notebook/sync'
import { useSession } from '../comments/session'
import { notebookChanged } from './sync'
import './notebook.css'

export function NotebookPage() {
  const [state, setState] = useState<NotebookState>({ v: 1, notes: [] })
  const [ready, setReady] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [copied, setCopied] = useState('')
  const { me } = useSession()
  // known only after the page is drawn: the server's HTML is the guest's
  const member = ready && !!me

  useEffect(() => {
    const load = () => setState(parseNotebook(localStorage.getItem(NOTEBOOK_KEY)))
    load(); setReady(true)
    // the account's notes arrive a moment after sign-in (./sync)
    const onSync = (e: Event) => { if ((e as CustomEvent).detail === 'account') load() }
    window.addEventListener(NOTEBOOK_EVENT, onSync)
    return () => window.removeEventListener(NOTEBOOK_EVENT, onSync)
  }, [])
  const save = (next: NotebookState, removedId?: string) => { setState(next); localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next)); notebookChanged(removedId) }

  const now = Date.now()
  const due = useMemo(() => state.notes.filter((n) => isDue(n, now) && cloze(n.text)), [state.notes, now])
  const card = due[0]
  const hidden = card ? cloze(card.text) : null

  const answer = (remembered: boolean) => { if (card) { save(review(state, card.id, remembered, Date.now())); setRevealed(false) } }
  const share = async (n: { text: string; path: string }) => {
    const line = `«${n.text}»\n${window.location.origin}${n.path}`
    try {
      if (navigator.share) await navigator.share({ text: line })
      else { await navigator.clipboard.writeText(line); setCopied('کپی شد') }
    } catch { setCopied('') }
  }

  return (
    <div className="nb mx-auto max-w-3xl px-4 py-12">
      <p className="nb-kicker">دفتر من</p>
      <h1 className="nb-h1">آنچه خط کشیدی، و یادت هست؟</h1>
      <p className="nb-p">در هر صفحهٔ فرمانروا یا دودمان چند واژه را انتخاب کن و «خط بکش» را بزن. {member ? 'دفترت روی حسابت می‌ماند و روی هر گوشی و مرورگری با تو می‌آید.' : 'دفتر فقط در همین مرورگر می‌ماند و چیزی به ما فرستاده نمی‌شود. با حساب، دفترت همه‌جا با تو می‌آید.'}</p>

      {ready && state.notes.length === 0 && <p className="nb-empty">هنوز خطی نکشیده‌ای. یک صفحه بخوان و جمله‌ای را که می‌خواهی نگه داری انتخاب کن.</p>}

      <MemberGate id="notebook" preview={<NotebookSample />}>
      {card && hidden && (
        <section aria-labelledby="nb-review" className="nb-review">
          <h2 id="nb-review" className="nb-h2">یادت هست؟ ({fa(due.length)} جمله منتظر مرور)</h2>
          <p className="nb-q">{revealed ? card.text : hidden.shown}</p>
          <p className="nb-src">از: <a href={card.path}>{card.title}</a></p>
          {!revealed
            ? <button type="button" className="nb-btn nb-primary" onClick={() => setRevealed(true)}>نشان بده</button>
            : (
              <div className="nb-actions">
                <p>واژهٔ پنهان: <b>{hidden.answer}</b></p>
                <button type="button" className="nb-btn nb-primary" onClick={() => answer(true)}>یادم بود</button>
                <button type="button" className="nb-btn" onClick={() => answer(false)}>یادم نبود</button>
              </div>
            )}
        </section>
      )}
      {ready && state.notes.length > 0 && due.length === 0 && <p className="nb-empty">امروز چیزی برای مرور نیست. جمله‌ها پس از یک روز، یک هفته و یک ماه دوباره می‌آیند.</p>}

      {state.notes.length > 0 && (
        <section aria-labelledby="nb-all">
          <h2 id="nb-all" className="nb-h2">همهٔ خط‌ها ({fa(state.notes.length)})</h2>
          <p role="status" aria-live="polite" className="nb-copied">{copied}</p>
          <ul className="nb-list">
            {state.notes.map((n) => (
              <li key={n.id} className="nb-item">
                <blockquote>{n.text}</blockquote>
                <span className="nb-src">از: <a href={n.path}>{n.title}</a></span>
                <span className="nb-row">
                  <button type="button" className="nb-btn" onClick={() => share(n)}>هم‌رسانی</button>
                  <button type="button" className="nb-btn" onClick={() => save(removeNote(state, n.id), n.id)}>حذف</button>
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
      </MemberGate>
    </div>
  )
}

/** what a guest sees faded behind the wall: the shape of the review, with no reader's lines in it */
function NotebookSample() {
  return (
    <>
      <section className="nb-review">
        <h2 className="nb-h2">یادت هست؟ ({fa(3)} جمله منتظر مرور)</h2>
        <p className="nb-q">جمله‌ای که نگه داشته‌ای اینجا می‌آید، با یک واژهٔ ____ .</p>
        <button type="button" className="nb-btn nb-primary" tabIndex={-1}>نشان بده</button>
      </section>
      <section>
        <h2 className="nb-h2">همهٔ خط‌ها ({fa(3)})</h2>
        <ul className="nb-list">
          {[1, 2, 3].map((i) => <li key={i} className="nb-item"><blockquote>جمله‌ای که از یک صفحه نگه داشته‌ای.</blockquote><span className="nb-src">از: صفحه‌ای که خوانده‌ای</span></li>)}
        </ul>
      </section>
    </>
  )
}
