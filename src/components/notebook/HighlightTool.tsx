import { useEffect, useState } from 'react'
import { MAX_LEN, MIN_LEN, NOTEBOOK_KEY, addNote, parseNotebook } from '../../lib/notebook/notebook'
import './notebook.css'

/** A small bar that appears while a reader has words selected inside the page's article: «خط بکش» keeps them in
 * «دفتر من». For a guest nothing is sent anywhere; a member's notes join the account (./sync). Mount it once on a page that has an `<article>`. */
export function HighlightTool({ title }: { title: string }) {
  const [text, setText] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    const onChange = () => {
      const sel = window.getSelection()
      const article = document.querySelector('article')
      const inside = !!sel && sel.rangeCount > 0 && !!article && article.contains(sel.anchorNode) && article.contains(sel.focusNode)
      const picked = inside ? sel!.toString().replace(/\s+/g, ' ').trim() : ''
      setText(picked.length >= MIN_LEN && picked.length <= MAX_LEN ? picked : '')
      setDone(false)
    }
    document.addEventListener('selectionchange', onChange)
    return () => document.removeEventListener('selectionchange', onChange)
  }, [])

  if (!text) return null
  const keep = () => {
    const next = addNote(parseNotebook(localStorage.getItem(NOTEBOOK_KEY)), window.location.pathname, title, text, Date.now())
    localStorage.setItem(NOTEBOOK_KEY, JSON.stringify(next))
    void import('./sync').then((m) => m.notebookChanged()).catch(() => {})
    setDone(true)
  }
  return (
    <div className="nb-bar" role="region" aria-label="خط‌کشی">
      {done
        ? <span>در «دفتر من» ماند. <a href="/notebook">دیدن دفتر</a></span>
        : <button type="button" className="nb-keep" onMouseDown={(e) => e.preventDefault()} onClick={keep}>خط بکش و در دفتر نگه دار</button>}
    </div>
  )
}
