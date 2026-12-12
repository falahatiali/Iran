/* /contribute: a signed-in reader proposes a correction to a page and follows what became of their earlier proposals.
 * Guests see the way in instead. Everything that depends on the session renders after mount (the page is prerendered). */
import { useCallback, useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { fa } from '../../lib/format'
import { KINDS, KIND_IDS, LIMITS, cleanProposal, type Kind } from '../../lib/contributions/rules'
import { myContributions, submitContribution } from '../../server/contributionsApi'
import type { ContributionWire } from '../../server/contributions/service'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { contributionError, STATUS_NAMES } from './errors'
import './contributions.css'

const faDate = (ts: number) => new Date(ts).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' })

export function ContributePage({ initialPage }: { initialPage: string }) {
  const { me, loaded } = useSession()
  const [mounted, setMounted] = useState(false)
  useEffect(() => setMounted(true), [])
  const [list, setList] = useState<ContributionWire[]>([])
  const [accepted, setAccepted] = useState(0)

  const reload = useCallback(async () => {
    const r = await myContributions().catch(() => null)
    if (r && r.ok) { setList(r.contributions); setAccepted(r.accepted) }
  }, [])
  useEffect(() => { if (me) void reload() }, [me, reload])

  const ready = mounted && loaded
  return (
    <div className="ct-root" data-testid="contribute-page" data-ready={ready ? 'true' : undefined}>
      <header>
        <p className="ct-kicker">مشارکت</p>
        <h1 className="ct-title">به درست‌تر شدن این سایت کمک کن</h1>
        <p className="ct-lead">
          خطایی دیدی، چیزی کم است، یا منبعی بهتر می‌شناسی؟ همین‌جا بنویس. یکی از ما آن را با منبع‌ها می‌سنجد و نتیجه را برایت می‌نویسیم.
          هر پیشنهادِ پذیرفته‌شده به <Link to="/medals/$slug" params={{ slug: 'grand-beyhaqi' }}>نشان بیهقی</Link> تو می‌افزاید.
        </p>
      </header>

      {!ready ? null : !me ? (
        <p className="ct-lead">برای فرستادن پیشنهاد باید وارد حسابت شوی. <a href="/account/login">ورود</a> یا <a href="/account/register">ثبت‌نام رایگان</a></p>
      ) : (
        <>
          <ProposalForm initialPage={initialPage} onSent={reload} />
          <section aria-labelledby="ct-mine">
            <h2 className="ct-h2" id="ct-mine">پیشنهادهای من{accepted > 0 ? ` · ${fa(accepted)} پذیرفته‌شده` : ''}</h2>
            {list.length === 0 ? <p className="ct-lead">هنوز پیشنهادی نفرستاده‌ای.</p> : (
              <ul className="ct-list" data-testid="contribute-list">
                {list.map((c) => <Item key={c.id} c={c} />)}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  )
}

function Item({ c }: { c: ContributionWire }) {
  return (
    <li className="ct-item" data-status={c.status}>
      <div className="ct-item-head">
        <span>{KINDS[c.kind as Kind] ?? c.kind} · <a href={c.page}>{c.page}</a></span>
        <span><span className="ct-status" data-status={c.status}>{STATUS_NAMES[c.status]}</span> · {faDate(c.createdAt)}</span>
      </div>
      {c.quote ? <blockquote className="ct-quote">{c.quote}</blockquote> : null}
      <p className="ct-body">{c.proposal}</p>
      {c.adminNote ? <p className="ct-note">یادداشت ما: {c.adminNote}</p> : null}
    </li>
  )
}

function ProposalForm({ initialPage, onSent }: { initialPage: string; onSent: () => Promise<void> }) {
  const [page, setPage] = useState(initialPage)
  const [kind, setKind] = useState<Kind>('correction')
  const [quote, setQuote] = useState('')
  const [proposal, setProposal] = useState('')
  const [source, setSource] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  async function send(e: React.FormEvent) {
    e.preventDefault()
    setDone(false)
    const raw = { page, kind, quote, proposal, source }
    const checked = cleanProposal(raw)
    if (!checked.ok) { setError(contributionError(checked.error)); return }
    setBusy(true); setError(null)
    const r = await mutate(submitContribution, raw)
    setBusy(false)
    if (!r.ok) { setError(contributionError(r.error)); return }
    setDone(true); setQuote(''); setProposal(''); setSource('')
    await onSent()
  }

  return (
    <form className="ct-form" onSubmit={send} data-testid="contribute-form" noValidate>
      <div className="ct-field">
        <label htmlFor="ct-page">صفحه</label>
        <input id="ct-page" className="ct-input" dir="ltr" value={page} onChange={(e) => setPage(e.target.value)} placeholder="/dynasty/elam" maxLength={LIMITS.pageMax} />
        <span className="ct-hint">نشانی همان صفحه در این سایت، مثل /king/cyrus-the-great</span>
      </div>
      <fieldset className="ct-kinds">
        <legend className="ct-legend">چه می‌خواهی بگویی؟</legend>
        {KIND_IDS.map((k) => (
          <label key={k} className="ct-kind"><input type="radio" name="ct-kind" checked={kind === k} onChange={() => setKind(k)} />{KINDS[k]}</label>
        ))}
      </fieldset>
      <div className="ct-field">
        <label htmlFor="ct-quote">جمله‌ای از صفحه (اگر به متن مشخصی اشاره می‌کنی)</label>
        <textarea id="ct-quote" className="ct-text" style={{ minBlockSize: '4rem' }} value={quote} onChange={(e) => setQuote(e.target.value)} maxLength={LIMITS.quoteMax} />
      </div>
      <div className="ct-field">
        <label htmlFor="ct-proposal">پیشنهاد تو</label>
        <textarea id="ct-proposal" className="ct-text" value={proposal} onChange={(e) => setProposal(e.target.value)} maxLength={LIMITS.proposalMax} />
        <span className="ct-hint">{fa(proposal.length)} از {fa(LIMITS.proposalMax)}</span>
      </div>
      <div className="ct-field">
        <label htmlFor="ct-source">منبع (کتاب و صفحه، یا نشانی)</label>
        <input id="ct-source" className="ct-input" value={source} onChange={(e) => setSource(e.target.value)} maxLength={LIMITS.sourceMax} />
        <span className="ct-hint">با منبع، پیشنهاد زودتر سنجیده می‌شود.</span>
      </div>
      <div className="ct-actions">
        <button type="submit" className="ct-btn is-primary" disabled={busy}>{busy ? 'در حال فرستادن…' : 'پیشنهاد را بفرست'}</button>
        {error ? <p className="ct-error" role="alert">{error}</p> : null}
        {done ? <p className="ct-done" role="status" data-testid="contribute-done">پیشنهادت رسید. سپاس!</p> : null}
      </div>
    </form>
  )
}
