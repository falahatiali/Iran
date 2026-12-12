/* /medals: «نشان‌های دودمانی». Every dynasty's medal in time order under its era, the two grand medals, and where the
 * reader stands. The catalog and the shelves come from the route (prerendered); the reader's own part fills in after mount. */
import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { fa, range } from '../../lib/format'
import { DYNASTY_MEDALS, GRAND_MEDALS, medalOfDynasty, type MedalDef } from '../../lib/medals/catalog'
import { GRADE_NAMES, nextStep, standings, type Grade, type Shelf, type Standing } from '../../lib/medals/rules'
import { nextLine, progressLine } from '../../lib/medals/text'
import type { PassportCatalog } from '../../lib/passport/catalog'
import { MedalArt } from './MedalArt'
import { useHeldStamps, useMedals } from './useMedals'
import './medals.css'

/** the grade a reader is shown for a medal: the account's, or what the stamps already earn (the account catches up in seconds) */
export function shownGrade(signedIn: boolean, account: number | undefined, s: Standing): Grade | 0 {
  return signedIn ? (Math.max(account ?? 0, s.grade) as Grade | 0) : 0
}

export function MedalsPage({ catalog, shelves }: { catalog: PassportCatalog; shelves: Shelf[] }) {
  const held = useHeldStamps()
  const { medals, signedIn, ready } = useMedals()
  const all = useMemo(() => standings(shelves, held ?? new Set()), [shelves, held])
  const byId = useMemo(() => new Map(all.map((s) => [s.medal.id, s])), [all])
  const account = useMemo(() => new Map(medals.map((m) => [m.id, m.grade])), [medals])
  const grade = (m: MedalDef) => shownGrade(signedIn, account.get(m.id), byId.get(m.id)!)
  const earned = DYNASTY_MEDALS.filter((m) => grade(m) > 0).length + GRAND_MEDALS.filter((m) => grade(m) > 0).length
  const ready4you = all.filter((s) => s.grade > 0).length
  const next = useMemo(() => nextStep(all), [all])
  const total = DYNASTY_MEDALS.length + GRAND_MEDALS.length
  return (
    <div className="mh-root" data-testid="medals-page" data-ready={ready && held !== null ? 'true' : undefined}>
      <header className="mh-head">
        <p className="mh-kicker">نشان‌های دودمانی</p>
        <h1 className="mh-title">چهل‌وهفت نشان، برای هر دودمان یکی</h1>
        <p className="read mh-lead">
          هر نشان از یک اثر واقعی همان دودمان گرفته شده: برجی که ساختند، کتابی که برایشان نوشتند، نشانی که بر سکه‌هایشان بود.
          سه درجه دارد: مفرغ، سیم و زر. دودمانی را بخوان، نشانش را بگیر.
        </p>
      </header>

      <section className="mh-panel" aria-live="polite" data-testid="medals-panel">
        {signedIn ? (
          <>
            <p className="mh-panel-text"><b>{fa(earned)}</b>نشان از {fa(total)}</p>
            <div className="mh-bar" role="img" aria-label={`${fa(earned)} نشان از ${fa(total)}`}><span style={{ inlineSize: `${(earned / total) * 100}%` }} /></div>
            {next ? <p className="mh-panel-next">قدم بعدی: {next.medal.name}، {nextLine(next)}</p> : <p className="mh-panel-next">یک دودمان بخوان تا نخستین نشانت را بگیری.</p>}
          </>
        ) : (
          <>
            <p className="mh-panel-text">
              {ready && held !== null && ready4you > 0 ? <><b>{fa(ready4you)}</b>نشان آمادهٔ توست</> : 'نشان فقط به خوانندگان ثبت‌نام‌کرده می‌رسد'}
            </p>
            <p className="mh-panel-next">
              {ready4you > 0 ? 'با ثبت‌نام، نشان‌هایت باز می‌شود و در هر دستگاهی با تو می‌ماند.' : 'ثبت‌نام رایگان است. دودمان‌هایی که بخوانی، نشانشان را می‌گیری.'}
            </p>
            <a className="mh-btn is-primary" href="/account/register">ثبت‌نام کن</a>
            <a className="mh-note" href="/account/login">حساب داری؟ وارد شو</a>
          </>
        )}
      </section>

      <section className="mh-era" aria-labelledby="mh-grand-h">
        <h2 className="mh-h2" id="mh-grand-h">نشان‌های بزرگ</h2>
        <div className="mh-grand">{GRAND_MEDALS.map((m) => <Card key={m.id} medal={m} s={byId.get(m.id)!} grade={grade(m)} signedIn={signedIn} />)}</div>
      </section>

      {catalog.eras.map((era) => (
        <section key={era.id} className="mh-era" aria-labelledby={`mh-${era.id}`}>
          <h2 className="mh-h2" id={`mh-${era.id}`}>{era.name}</h2>
          <div className="mh-grid">
            {era.dynasties.map((d) => {
              const m = medalOfDynasty(d.slug)
              return m ? <Card key={m.id} medal={m} s={byId.get(m.id)!} grade={grade(m)} signedIn={signedIn} dynastyName={d.name} years={range(d.start, d.end)} /> : null
            })}
          </div>
        </section>
      ))}

      <p className="read mh-note">
        مُهرهای <a href="/passport">گذرنامهٔ تاریخ</a> مادهٔ خام نشان‌ها هستند: هر چه در گذرنامه بگیری، به حساب نشان‌ها هم می‌آید.
      </p>
    </div>
  )
}

function Card({ medal, s, grade, signedIn, dynastyName, years }: { medal: MedalDef; s: Standing; grade: Grade | 0; signedIn: boolean; dynastyName?: string; years?: string }) {
  const state = grade !== 0 ? (medal.dynasty ? `درجهٔ ${GRADE_NAMES[grade]}` : 'گرفته‌ای') : signedIn || s.grade === 0 ? 'هنوز بسته' : 'آمادهٔ توست'
  const more = grade !== 0 && s.next !== null ? progressLine(s) : null
  return (
    <Link to="/medals/$slug" params={{ slug: medal.id }} className="mh-card" data-medal={medal.id} data-grade={grade} aria-label={`${medal.name}، ${state}`}>
      <MedalArt medal={medal} grade={grade} size={104} />
      <span className="mh-card-name">{medal.name}</span>
      {dynastyName ? <span className="mh-card-sub">{dynastyName} · {years}</span> : null}
      <span className="mh-card-state">{state}{more ? ` · ${more}` : ''}</span>
    </Link>
  )
}
