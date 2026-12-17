/* «سفر من»: the reader's standing (points and rank, and where each point came from), the days they were here, the
 * pages they keep coming back to, a next step drawn from other readers' roads, and the road itself, page by page. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { RANKS } from '../../lib/standing'
import type { MyJourney, StepWire } from '../../lib/journeyTypes'
import { clearMyJourney, getMyJourney, getMyJourneySteps } from '../../server/journeyApi'
import { mutate } from '../comments/call'
import { num, timeAgo } from '../comments/strings'
import { read } from '../agora/api'
import { dur, durShort, Heatmap, More, RankRing, StandingLines, useInfinite } from './bits'

const n = (x: number) => num(x, 'fa')
const DEVOTED_DAYS = 5

export function useMyJourney() {
  const [j, setJ] = useState<MyJourney | null | undefined>(undefined)
  const load = () => void read(getMyJourney, undefined as never).then((r) => setJ(r.ok ? r.journey : null))
  useEffect(load, [])
  return { journey: j, reload: load }
}

/** The card at the top of the panel: the ring, the rank, what is left to the next one, and the numbers of the road. */
export function StandingCard({ j, onOpen }: { j: MyJourney | null | undefined; onOpen?: () => void }) {
  if (j === undefined) return <section className="ih-p-card ih-p-span"><div className="ih-p-skeleton" /></section>
  if (j === null) return null
  const s = j.standing
  return (
    <section className="ih-p-card ih-p-span ih-j-standing" aria-labelledby="ih-j-standing-h" data-testid="standing-card">
      <RankRing level={s.rank.level} title={s.rank.title} progress={s.progress} points={s.points} />
      <div className="ih-j-standing-main">
        <p className="ih-p-kicker">پایهٔ {n(s.rank.level)} از {n(RANKS.length)}</p>
        <h2 id="ih-j-standing-h" className="ih-j-rank">{s.rank.title}</h2>
        {s.next
          ? <p className="ih-j-tonext"><b>{n(s.toNext)}</b> امتیاز تا «{s.next.title}»</p>
          : <p className="ih-j-tonext">به بالاترین پایه رسیده‌ای.</p>}
        <span className="ih-p-bar ih-j-bar" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={s.progress} aria-label="راه تا پایهٔ بعد"><i style={{ inlineSize: `${s.progress}%` }} /></span>
        <ol className="ih-j-ranks" aria-label="پایه‌ها">
          {RANKS.map((r) => <li key={r.level} data-on={r.level <= s.rank.level ? '' : undefined} aria-current={r.level === s.rank.level ? 'step' : undefined} title={`${r.title}: از ${n(r.from)} امتیاز`}><span>{r.title}</span></li>)}
        </ol>
      </div>
      <dl className="ih-j-nums">
        <div><dt>روزهای پیاپی</dt><dd>{n(j.streak)}<small>🔥</small></dd></div>
        <div><dt>روز همراهی</dt><dd>{n(j.totals.days)}</dd></div>
        <div><dt>صفحهٔ دیده</dt><dd>{n(j.totals.pages)}</dd></div>
        <div><dt>زمان خواندن</dt><dd className="ih-j-num-sm">{durShort(j.totals.ms)}</dd></div>
      </dl>
      {onOpen && <button type="button" className="ih-c-link ih-j-standing-more" onClick={onOpen}>سفر من و جزئیات امتیاز ←</button>}
    </section>
  )
}

export function NextSteps({ j }: { j: MyJourney }) {
  if (!j.next.length) return null
  return (
    <section className="ih-p-card ih-p-span" aria-labelledby="ih-j-next-h">
      <div className="ih-p-card-head"><h2 id="ih-j-next-h">گام بعدی تو</h2><span className="ih-c-small ih-c-muted">از راهی که خوانندگان دیگر رفته‌اند</span></div>
      <ul className="ih-j-next">
        {j.next.map((s) => <li key={s.path}><a href={s.path}><b>{s.title}</b><span>{s.why}</span><i aria-hidden="true">←</i></a></li>)}
      </ul>
    </section>
  )
}

function Steps() {
  const list = useInfinite<StepWire, number>(async (before) => {
    const r = await read(getMyJourneySteps, { before })
    return r.ok ? { items: r.steps, next: r.next } : null
  }, 'mine')
  if (list.state === 'loading') return <div className="ih-p-skeleton" />
  if (!list.items.length) return <p className="ih-j-none">هنوز گامی ثبت نشده. هر صفحه‌ای که باز کنی اینجا می‌آید.</p>
  return (<><StepList steps={list.items} /><More list={list} /></>)
}

/** The road, newest first; a gap marks where one visit ends and an older one begins. */
export function StepList({ steps, forward }: { steps: StepWire[]; forward?: boolean }) {
  return (
    <ol className="ih-j-steps" data-testid="journey-steps">
      {steps.map((s, i) => {
        const newVisit = i > 0 && steps[i - 1].visit !== s.visit
        return (
          <li key={s.id} className={newVisit ? 'is-new-visit' : undefined} data-edge={forward ? (s.first ? 'in' : s.last ? 'out' : undefined) : (s.last ? 'out' : s.first ? 'in' : undefined)}>
            <a href={s.path}>
              <b>{s.title}</b>
              <span className="ih-j-step-meta">
                {timeAgo(s.at, 'fa')} · {s.ms > 0 ? dur(s.ms) : 'نگاهی کوتاه'}{s.scroll > 0 ? ` · تا ${n(s.scroll)}٪ صفحه` : ''}
                {s.first && <em>آغاز بازدید</em>}{s.last && <em className="is-out">پایان بازدید</em>}
              </span>
            </a>
          </li>
        )
      })}
    </ol>
  )
}

export function JourneyTab({ j, reload, onSettings }: { j: MyJourney | null | undefined; reload: () => void; onSettings: () => void }) {
  const [confirm, setConfirm] = useState(false)
  const [epoch, setEpoch] = useState(0)
  if (j === undefined) return <div className="ih-p-card"><div className="ih-p-skeleton" /></div>
  if (j === null) return <div className="ih-p-card"><p className="ih-c-muted" role="alert">نشد که بیاوریم. کمی بعد دوباره بیا.</p></div>
  async function clear() {
    const r = await mutate(clearMyJourney, undefined as never)
    if (r.ok) { setConfirm(false); setEpoch((e) => e + 1); reload() }
  }
  return (
    <div className="ih-p-grid">
      <StandingCard j={j} />
      {!j.on && (
        <p className="ih-j-note ih-p-span" role="status">ثبت مسیر خاموش است؛ صفحه‌هایی که باز می‌کنی نگه داشته نمی‌شود. <button type="button" className="ih-c-link" onClick={onSettings}>تنظیمات</button></p>
      )}
      <section className="ih-p-card" aria-labelledby="ih-j-pts-h">
        <div className="ih-p-card-head"><h2 id="ih-j-pts-h">امتیازها از کجا آمده</h2></div>
        <StandingLines standing={j.standing} />
        <p className="ih-c-small ih-c-muted">امتیاز از کارهای خودت شمرده می‌شود و جایی جدا نوشته نمی‌شود؛ پس همیشه با همین جدول می‌خواند.</p>
      </section>
      <section className="ih-p-card" aria-labelledby="ih-j-heat-h">
        <div className="ih-p-card-head"><h2 id="ih-j-heat-h">روزهای همراهی</h2><span className="ih-c-small ih-c-muted">{n(j.totals.visits)} بازدید · {dur(j.totals.ms)}</span></div>
        <Heatmap days={j.days} />
        <h3 className="ih-j-h3">دلبستگی‌ها</h3>
        {j.devoted.length ? (
          <ul className="ih-j-devoted">
            {j.devoted.map((p) => {
              const done = p.days >= DEVOTED_DAYS
              return (
                <li key={p.path} data-done={done ? '' : undefined}>
                  <a href={p.path}><b>{done ? '🔥 ' : ''}{p.title}</b>
                    <span>{n(p.views)} بار در {n(p.days)} روز{done ? ' · نشان «دلداده» را گرفتی' : ` · ${n(DEVOTED_DAYS - p.days)} روز دیگر تا نشان «دلداده»`}</span>
                    <span className="ih-p-bar"><i style={{ inlineSize: `${Math.min(100, (p.days / DEVOTED_DAYS) * 100)}%` }} /></span>
                  </a>
                </li>
              )
            })}
          </ul>
        ) : <p className="ih-c-small ih-c-muted">به صفحه‌ای که در سه روز جدا برگردی، اینجا می‌آید. در پنج روز، نشان «دلداده» را می‌گیری و روی نمایه‌ات می‌نشیند.</p>}
      </section>
      <NextSteps j={j} />
      {j.top.length > 0 && (
        <section className="ih-p-card ih-p-span" aria-labelledby="ih-j-top-h">
          <div className="ih-p-card-head"><h2 id="ih-j-top-h">صفحه‌هایی که بیشتر دیده‌ای</h2></div>
          <ol className="ih-j-top">
            {j.top.map((p) => (
              <li key={p.path}><a href={p.path}><b>{p.title}</b><span>{n(p.views)} بار · {dur(p.ms)} · {n(p.days)} روز</span>
                <span className="ih-p-bar"><i style={{ inlineSize: `${Math.max(4, (p.views / j.top[0].views) * 100)}%` }} /></span></a></li>
            ))}
          </ol>
        </section>
      )}
      <section className="ih-p-card ih-p-span" aria-labelledby="ih-j-road-h">
        <div className="ih-p-card-head"><h2 id="ih-j-road-h">مسیر من، گام به گام</h2><Link to="/explore" className="ih-c-link ih-c-small">نقشهٔ سایت ←</Link></div>
        <Steps key={epoch} />
        {j.totals.views > 0 && (
          <div className="ih-p-foot">
            {confirm ? <><span>همهٔ مسیر ثبت‌شده پاک شود؟ امتیاز «روز همراهی» هم صفر می‌شود.</span><button type="button" className="ih-c-btn ih-admin-danger" onClick={() => void clear()}>بله، پاک کن</button><button type="button" className="ih-c-btn" onClick={() => setConfirm(false)}>نه</button></>
              : <button type="button" className="ih-c-link ih-c-small" onClick={() => setConfirm(true)}>پاک کردن مسیر من</button>}
          </div>
        )}
      </section>
    </div>
  )
}
