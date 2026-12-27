/* One piece of «پروندهٔ هفته» (lib/weekly.ts). The server's page is the same for everyone: the lead always, the
 * words only once the piece is public. In its first week a member's browser asks for the words after the page is
 * drawn; a guest sees the wall and the day it opens to all. */
import { useEffect, useState } from 'react'
import { daysUntilPublic, type WeeklyBody, type WeeklyCard } from '../../lib/weekly'
import { logStep } from '../../lib/featureSteps'
import { readWeeklyEarly } from '../../server/weeklyApi'
import { mutate } from '../comments/call'
import { useSession } from '../comments/session'
import { MemberWall, useMounted } from '../join/MemberGate'
import { WeeklyPoll } from './WeeklyPoll'
import type { WeeklyPollView } from '../../lib/weekly'
import './weekly.css'

const fa = (n: number) => n.toLocaleString('fa-IR')

export interface WeeklyPageData { piece: WeeklyCard; body: WeeklyBody | null }

export function WeeklyTag({ piece }: { piece: WeeklyCard }) {
  return piece.state === 'early'
    ? <span className="wk-tag" data-testid="weekly-tag">این هفته، ویژهٔ اعضا</span>
    : <span className="wk-tag wk-tag-open" data-testid="weekly-tag">برای همه باز است</span>
}

function Body({ body }: { body: WeeklyBody }) {
  return (
    <div data-testid="weekly-body">
      {body.sections.map((s) => (
        <section key={s.title}>
          <h2 className="wk-h2">{s.title}</h2>
          {s.paras.map((p) => <p key={p} className="wk-p">{p}</p>)}
        </section>
      ))}
      <ul className="wk-more">{body.more.map((m) => <li key={m.href}><a href={m.href}>{m.label}</a></li>)}</ul>
      <div className="wk-src">
        <strong>منابع</strong>
        <ul>{body.sources.map((s) => <li key={s.label}>{s.url ? <a href={s.url} rel="noopener noreferrer" target="_blank">{s.label}</a> : s.label}</li>)}</ul>
      </div>
    </div>
  )
}

export function WeeklyPage({ data }: { data: WeeklyPageData }) {
  const { piece } = data
  const { me, loaded } = useSession()
  const mounted = useMounted()
  const [early, setEarly] = useState<WeeklyBody | null>(null)
  const [failed, setFailed] = useState(false)
  const waiting = piece.state === 'early' && !data.body
  const member = mounted && loaded && !!me
  const guest = mounted && loaded && !me

  useEffect(() => { logStep('weekly', 'open', { piece: piece.slug, state: piece.state }) }, [piece.slug, piece.state])
  useEffect(() => {
    if (!waiting || !member) return
    let live = true
    void mutate(readWeeklyEarly, { slug: piece.slug }).then((r) => {
      if (!live) return
      if (r.ok && r.body) { setEarly(r.body); logStep('weekly', 'read', { piece: piece.slug, early: 1 }) } else setFailed(true)
    })
    return () => { live = false }
  }, [waiting, member, piece.slug])

  const body = data.body ?? early
  // the day count is today's: drawn only in the browser, so the server's page never goes stale
  const days = mounted ? daysUntilPublic(piece.publicAt, Date.now()) : 0
  return (
    <article className="mx-auto max-w-3xl px-4 py-12" data-testid="weekly-piece" data-state={piece.state}>
      <p className="wk-kicker"><a href="/weekly" className="wk-back">{piece.kicker}</a></p>
      <h1 className="wk-h1">{piece.title}</h1>
      <p className="wk-meta"><WeeklyTag piece={piece} /><span>{fa(piece.minutes)} دقیقه خواندن</span></p>
      <p className="wk-lead">{piece.lead}</p>
      {body ? <Body body={body} /> : (
        <div className="wk-wait">
          {guest && <MemberWall id="weekly-early" />}
          {guest && days > 0 && <p className="wk-note" data-testid="weekly-days">{days === 1 ? 'از فردا' : `${fa(days)} روز دیگر`} این پرونده برای همه باز می‌شود.</p>}
          {member && !failed && <div className="wk-skeleton" aria-busy="true" />}
          {member && failed && <p className="wk-note">پرونده باز نشد. صفحه را دوباره باز کن.</p>}
        </div>
      )}
    </article>
  )
}

export function WeeklyList({ pieces, poll }: { pieces: WeeklyCard[]; poll?: WeeklyPollView | null }) {
  useEffect(() => { logStep('weekly', 'open', { piece: 'list' }) }, [])
  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <p className="wk-kicker">پروندهٔ هفته</p>
      <h1 className="wk-h1">هر هفته یک پرونده از تاریخ ایران</h1>
      <p className="wk-lead">هر پرونده یک پرسش را با منابعش باز می‌کند. اعضا آن را یک هفته زودتر می‌خوانند و بعد برای همه باز می‌شود.</p>
      {pieces.length === 0 ? <p className="wk-empty">نخستین پرونده به‌زودی می‌رسد.</p> : (
        <ul className="wk-list">
          {pieces.map((p) => (
            <li key={p.slug}>
              <a className="wk-card" href={`/weekly/${p.slug}`} data-testid="weekly-card">
                <WeeklyTag piece={p} />
                <h2>{p.title}</h2>
                <p>{p.lead}</p>
              </a>
            </li>
          ))}
        </ul>
      )}
      {poll && <WeeklyPoll poll={poll} />}
    </div>
  )
}
