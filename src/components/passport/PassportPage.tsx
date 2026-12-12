/* /passport: «گذرنامهٔ تاریخ». The book (a page per era, a slot per dynasty in time order), the daily stamps,
 * the rulers' dossiers read, the badges, and what to read next. The catalog comes from the route (prerendered with
 * every name); the stamps live in this browser, so they fill in after mount. */
import { useMemo } from 'react'
import { fa, range } from '../../lib/format'
import { SPECIAL_STAMPS, dynastyStamp, figureStamp, type StampId } from '../../lib/passport/stamps'
import { SPECIAL_LABELS, type PassportCatalog, type PassportEra } from '../../lib/passport/catalog'
import { stampIds, type PassportState } from '../../lib/passport/state'
import { ShareLinks } from '../retention/ShareLinks'
import { Shamseh } from '../Ornament'
import { Medal } from './Medal'
import { Stamp } from './Stamp'
import { PassportHint } from './PassportHint'
import { passportView, type PassportView } from './progress'
import { usePassport } from './usePassport'
import { passportSharePath, passportShareText } from '../../lib/passport/share'
import './passport.css'

const n = (v: number | null) => (v == null ? '…' : fa(v))

export function PassportPage({ catalog }: { catalog: PassportCatalog }) {
  const state = usePassport()
  const view = useMemo(() => passportView(catalog, new Set(state ? stampIds(state) : [])), [catalog, state])
  const ready = state !== null
  return (
    <div className="pp-root" data-ready={ready || undefined} data-testid="passport">
      <header className="pp-head">
        <p className="pp-kicker">گذرنامهٔ تاریخ ایران</p>
        <h1 className="pp-title">گذرنامهٔ تو در تاریخ ایران</h1>
        <p className="read pp-lead">
          هر دودمانی که صفحه‌اش را بخوانی، مُهرش در این گذرنامه می‌خورد؛ پروندهٔ فرمانروایان، روز تولدت در تاریخ و آزمونک روز هم مُهر خودشان را دارند.
          با کامل شدن هر دوران، نشانش را می‌گیری.
        </p>
      </header>

      <Cover view={view} ready={ready} />
      <PassportHint catalog={catalog} where="passport" />
      <NextStamps view={view} ready={ready} />

      <section className="pp-book" aria-labelledby="pp-book-h">
        <h2 id="pp-book-h" className="pp-h2">برگ‌های گذرنامه</h2>
        {catalog.eras.map((era) => <EraPage key={era.id} era={era} state={state} />)}
      </section>

      <section className="pp-page" aria-labelledby="pp-daily-h">
        <PageHead id="pp-daily-h" title="مُهرهای روزانه" have={SPECIAL_STAMPS.filter((s) => view.held.has(s)).length} total={SPECIAL_STAMPS.length} ready={ready} />
        <ul className="pp-slots">
          {SPECIAL_STAMPS.map((s) => (
            <Stamp key={s} id={s} name={SPECIAL_LABELS[s].name} sub={SPECIAL_LABELS[s].hint} href={SPECIAL_LABELS[s].href} earnedAt={at(state, s)} />
          ))}
        </ul>
      </section>

      <Figures catalog={catalog} state={state} view={view} />
      <Badges view={view} ready={ready} />

      <p className="read pp-note">
        این گذرنامه بی‌نیاز از ثبت‌نام روی همین دستگاه نگه داشته می‌شود. اگر <a href="/account/login">وارد حسابت شوی</a>، مُهرهایت با حساب یکی می‌شوند و در هر دستگاهی با تو می‌آیند.
        مُهرها مادهٔ خام <a href="/medals">نشان‌های دودمانی</a> هم هستند: برای هر دودمان یک نشان با سه درجهٔ مفرغ و سیم و زر، که به حساب ثبت‌نام‌کرده‌ها می‌رسد.
      </p>
    </div>
  )
}

const at = (s: PassportState | null, id: StampId) => (s ? s.stamps[id] : null)

function PageHead({ id, title, sub, have, total, ready }: { id: string; title: string; sub?: string; have: number; total: number; ready: boolean }) {
  return (
    <div className="pp-page-head">
      <div>
        <h3 id={id} className="pp-h3">{title}</h3>
        {sub && <p className="pp-page-sub">{sub}</p>}
      </div>
      <p className="pp-count" aria-label={`${fa(total)} مُهر، ${ready ? fa(have) : 'چند'} مُهر خورده`}>{n(ready ? have : null)} <span>از {fa(total)}</span></p>
    </div>
  )
}

function Cover({ view, ready }: { view: PassportView; ready: boolean }) {
  const { have, total } = view.dynasties
  const pct = ready && total ? Math.round((have / total) * 100) : 0
  return (
    <section className="pp-cover" aria-label="خلاصهٔ گذرنامه">
      <Shamseh className="pp-cover-emblem" />
      <div className="pp-cover-body">
        <p className="pp-cover-label">مُهر دودمان‌ها</p>
        <p className="pp-cover-big" data-testid="passport-count"><b>{n(ready ? have : null)}</b> از {fa(total)}</p>
        <div className="pp-bar" role="progressbar" aria-label="پیشرفت گذرنامه" aria-valuemin={0} aria-valuemax={total} aria-valuenow={ready ? have : 0}>
          <span style={{ inlineSize: `${pct}%` }} />
        </div>
        <dl className="pp-cover-stats">
          <div><dt>نشان</dt><dd data-testid="passport-badges">{n(ready ? view.earnedBadges : null)} از {fa(view.badges.length)}</dd></div>
          <div><dt>پروندهٔ فرمانروا</dt><dd>{n(ready ? view.figures.have : null)} از {fa(view.figures.total)}</dd></div>
        </dl>
        {ready && have > 0 && (
          <div className="pp-share">
            <ShareLinks what="passport" path={passportSharePath(have)} title="گذرنامهٔ تاریخ ایران" text={passportShareText(have, total)} />
          </div>
        )}
      </div>
    </section>
  )
}

function NextStamps({ view, ready }: { view: PassportView; ready: boolean }) {
  if (!ready || !view.next.length) return null
  return (
    <section className="pp-next" aria-labelledby="pp-next-h">
      <h2 id="pp-next-h" className="pp-h2">مُهر بعدی</h2>
      <ul className="pp-next-list">
        {view.next.map(({ dynasty: d, reason }) => (
          <li key={d.slug} style={{ '--accent': d.accent } as React.CSSProperties}>
            <a href={`/dynasty/${d.slug}`} className="pp-next-card" data-testid="passport-next">
              <span className="pp-next-name">{d.name}</span>
              <span className="pp-next-range">{range(d.start, d.end)}</span>
              <span className="pp-next-why">
                {reason.kind === 'badge' ? `${fa(reason.left)} مُهر تا نشان «${reason.badge}»` : reason.kind === 'start' ? 'از آغاز تاریخ' : 'دودمان بعدی در گاه‌شمار'}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

function EraPage({ era, state }: { era: PassportEra; state: PassportState | null }) {
  const first = era.dynasties[0]
  const ends = era.dynasties.map((d) => d.end)
  const end = ends.includes(null) ? null : Math.max(...(ends as number[]))
  const have = state ? era.dynasties.filter((d) => dynastyStamp(d.slug) in state.stamps).length : 0
  return (
    <section className="pp-page" aria-labelledby={`pp-era-${era.id}`} data-era={era.id}>
      <PageHead id={`pp-era-${era.id}`} title={era.name} sub={range(first.start, end)} have={have} total={era.dynasties.length} ready={!!state} />
      <ul className="pp-slots">
        {era.dynasties.map((d) => (
          <Stamp key={d.slug} id={dynastyStamp(d.slug)} name={d.name} sub={range(d.start, d.end)} href={`/dynasty/${d.slug}`} accent={d.accent} earnedAt={at(state, dynastyStamp(d.slug))} />
        ))}
      </ul>
    </section>
  )
}

function Figures({ catalog, state, view }: { catalog: PassportCatalog; state: PassportState | null; view: PassportView }) {
  const read = state
    ? Object.keys(catalog.figures).map((slug) => ({ slug, name: catalog.figures[slug], at: state.stamps[figureStamp(slug)] }))
      .filter((f) => f.at !== undefined).sort((a, b) => b.at! - a.at!)
    : []
  return (
    <section className="pp-page" aria-labelledby="pp-fig-h">
      <PageHead id="pp-fig-h" title="پرونده‌های فرمانروایان" sub="هر پرونده‌ای که بخوانی، اینجا می‌ماند" have={view.figures.have} total={view.figures.total} ready={!!state} />
      {read.length ? (
        <ul className="pp-chips">
          {read.slice(0, 40).map((f) => <li key={f.slug}><a href={`/king/${f.slug}`}>{f.name}</a></li>)}
        </ul>
      ) : (
        <p className="read pp-empty">هنوز پرونده‌ای نخوانده‌ای. از <a href="/kings">فهرست فرمانروایان</a> یکی را برگزین.</p>
      )}
    </section>
  )
}

function Badges({ view, ready }: { view: PassportView; ready: boolean }) {
  return (
    <section className="pp-badges" aria-labelledby="pp-badges-h">
      <h2 id="pp-badges-h" className="pp-h2">نشان‌ها</h2>
      <ul className="pp-badge-grid">
        {view.badges.map(({ badge, have, need, earned }) => (
          <li key={badge.id} className="pp-badge" data-earned={(ready && earned) || undefined} data-badge={badge.id}>
            <Medal glyph={badge.glyph} earned={ready && earned} />
            <p className="pp-badge-name">{badge.name}</p>
            <p className="pp-badge-hint">{badge.hint}</p>
            <p className="pp-badge-prog">{ready ? (earned ? 'گرفته‌ای ✓' : `${fa(have)} از ${fa(need)}`) : '…'}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}
