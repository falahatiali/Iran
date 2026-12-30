/* «راستش را بگو»: the checker page and the page of one checked sentence. The reader pastes a sentence; the nearest
 * curated entry is shown, or the plain words «not checked yet». A verdict is never guessed. Model: lib/rasti/model.ts,
 * data: data/rasti/entries.ts. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ENTRIES, VERDICTS, type Entry } from '../../data/rasti/entries'
import { fa } from '../../lib/format'
import { getEntry, match, rastiCardPath, rastiPath, RASTI_SIZES, shareText, verdictLabel, type Match, type RastiSize } from '../../lib/rasti/model'
import { step } from '../../lib/share/steps'
import './rasti.css'

function Badge({ e }: { e: Entry }) { return <span className={`rs-badge rs-${e.verdict}`}>{verdictLabel(e)}</span> }

function Summary({ e, note }: { e: Entry; note?: string }) {
  return (
    <div className="rs-card">
      <Badge e={e} />
      <p className="rs-sentence">«{e.circulates[0]}»</p>
      <p className="rs-who">نسبت‌داده‌شده به {e.person}</p>
      <p>{e.summary}</p>
      {note ? <p className="rs-fine">{note}</p> : null}
      <p><Link to="/rasti/$id" params={{ id: e.id }} onClick={() => step('rasti', 'open-entry', { verdict: e.verdict })}>منبع‌ها و جزئیات</Link></p>
    </div>
  )
}

export function RastiPage() {
  const [input, setInput] = useState('')
  const [res, setRes] = useState<Match | null>(null)
  useEffect(() => { step('rasti', 'open') }, [])
  const submit = (ev: React.FormEvent) => {
    ev.preventDefault()
    const m = match(input)
    setRes(m)
    step('rasti', 'check', { result: m.kind === 'found' ? m.entry.verdict : m.kind })
  }
  return (
    <main className="rs-root">
      <header className="rs-hero">
        <p className="rs-kicker">راستش را بگو</p>
        <h1>این جمله واقعاً از کیست؟</h1>
        <p>جمله‌ای را که در شبکه‌ها به کوروش، داریوش، فردوسی، سعدی، مولوی و دیگران نسبت می‌دهند بچسبان. اگر بررسی‌اش کرده باشیم، حکم و منبعش را می‌بینی. اگر نکرده باشیم، همین را می‌گوییم و حدس نمی‌زنیم.</p>
      </header>
      <form className="rs-form" onSubmit={submit}>
        <label htmlFor="rs-in">جمله را اینجا بچسبان</label>
        <textarea id="rs-in" rows={3} value={input} onChange={(e) => { setInput(e.target.value); setRes(null) }} />
        <div className="rs-row"><button type="submit" className="rs-btn">وارسی کن</button></div>
      </form>
      <section aria-live="polite" role="status" className="rs-result">
        {res?.kind === 'short' ? <p>جمله را کامل‌تر بنویس؛ دست‌کم یک مصرع یا چند کلمه.</p> : null}
        {res?.kind === 'none' ? (
          <div className="rs-card rs-none">
            <p className="rs-sentence">این جمله را هنوز بررسی نکرده‌ایم.</p>
            <p>پس دربارهٔ درستی‌اش حرفی نمی‌زنیم. اگر منبعی برایش می‌دانی، <Link to="/contribute" search={{ page: '/rasti' }}>پیشنهادت را با منبع بفرست</Link> (برای این کار باید وارد شده باشی).</p>
          </div>
        ) : null}
        {res?.kind === 'found' ? (
          <>
            <Summary e={res.entry} note={res.exact ? undefined : 'این نزدیک‌ترین جمله‌ای است که بررسی کرده‌ایم؛ ممکن است جملهٔ تو همین نباشد. متن را با «منبع‌ها و جزئیات» مقایسه کن.'} />
            {res.others.map((o) => <Summary key={o.entry.id} e={o.entry} />)}
          </>
        ) : null}
      </section>
      <section className="rs-list">
        <h2 className="rs-h">جمله‌هایی که بررسی کرده‌ایم ({fa(ENTRIES.length)})</h2>
        <ul>
          {ENTRIES.map((e) => (
            <li key={e.id}><Badge e={e} /> <Link to="/rasti/$id" params={{ id: e.id }}>«{e.circulates[0]}»</Link> <span className="rs-fine">({e.person})</span></li>
          ))}
        </ul>
        <p className="rs-fine">چهار حکم داریم: {Object.values(VERDICTS).map((v) => `«${v.label}»: ${v.means}`).join(' ')}</p>
      </section>
    </main>
  )
}

export function RastiEntryPage({ id }: { id: string }) {
  const e = getEntry(id)
  const [copied, setCopied] = useState(false)
  useEffect(() => { step('rasti', 'entry', { verdict: e?.verdict ?? 'none' }) }, [e?.verdict])
  if (!e) return null
  const origin = typeof window === 'undefined' ? 'https://iiraan.com' : window.location.origin
  const share = async () => {
    step('rasti', 'share')
    const text = shareText(e, origin)
    try {
      if (typeof navigator.share === 'function') await navigator.share({ text })
      else { await navigator.clipboard.writeText(text); setCopied(true) }
    } catch { /* dismissed */ }
  }
  return (
    <main className="rs-root">
      <nav className="rs-fine"><Link to="/rasti">راستش را بگو</Link></nav>
      <header className="rs-hero">
        <Badge e={e} />
        <h1>«{e.circulates[0]}»</h1>
        <p>نسبت‌داده‌شده به {e.person}</p>
      </header>
      <section className="rs-card"><h2 className="rs-h">حکم</h2><p>{e.summary}</p><p className="rs-fine">«{verdictLabel(e)}» یعنی: {VERDICTS[e.verdict].means}</p></section>
      {e.circulates.length > 1 ? (
        <section><h2 className="rs-h">به این صورت‌ها دست‌به‌دست می‌شود</h2><ul>{e.circulates.map((c) => <li key={c}>«{c}»</li>)}</ul></section>
      ) : null}
      <section><h2 className="rs-h">قدیمی‌ترین منبعی که یافته‌ایم</h2><p>{e.earliest}</p></section>
      <section><h2 className="rs-h">آنچه شواهد می‌گویند</h2>{e.evidence.map((p) => <p key={p}>{p}</p>)}</section>
      {e.searched ? (
        <section>
          <h2 className="rs-h">آنچه گشته‌ایم</h2>
          <p>{e.searched.scope}.</p>
          <p><strong>{e.searched.found ? 'در همین مجموعهٔ آثار یافت شد.' : 'در همین مجموعهٔ آثار یافت نشد.'}</strong></p>
          {e.searched.where?.map((w) => <p key={w.href}><Link to={w.href}>{w.label}</Link></p>)}
        </section>
      ) : null}
      <section>
        <h2 className="rs-h">منبع‌ها</h2>
        <ul>{e.sources.map((s) => <li key={s.title}>{s.url ? <a href={s.url} rel="noopener noreferrer" target="_blank">{s.title}</a> : s.title}{s.locator ? `، ${s.locator}` : ''}</li>)}</ul>
      </section>
      {e.related?.length ? <section><h2 className="rs-h">ببین</h2><ul>{e.related.map((r) => <li key={r.href}><Link to={r.href}>{r.label}</Link></li>)}</ul></section> : null}
      <section>
        <h2 className="rs-h">کارت درستی‌اش را بفرست</h2>
        <img className="rs-img" src={rastiCardPath(e.id, 'square')} alt={`کارت: «${e.circulates[0]}»، ${verdictLabel(e)}`} width={RASTI_SIZES.square.w} height={RASTI_SIZES.square.h} loading="lazy" />
        <div className="rs-row">
          <button type="button" className="rs-btn" onClick={() => void share()}>{copied ? 'متن کپی شد' : 'فرستادن'}</button>
          {(Object.keys(RASTI_SIZES) as RastiSize[]).map((s) => <a key={s} href={rastiCardPath(e.id, s)} download={`rasti-${e.id}-${s}.png`} onClick={() => step('rasti', 'card', { size: s })}>{RASTI_SIZES[s].label}</a>)}
        </div>
        <p className="rs-fine">نشانی این صفحه: {rastiPath(e.id)}</p>
      </section>
    </main>
  )
}
