/* /medals/<dynasty>: one medal. The large medal, what it is modelled on, the three grades and where the reader stands,
 * the rulers to read for the higher ones, and the neighbouring medals in time. */
import { useMemo } from 'react'
import { Link } from '@tanstack/react-router'
import { fa, range } from '../../lib/format'
import { MEDALS, type MedalDef } from '../../lib/medals/catalog'
import { GRADES, GRADE_NAMES, isContributionMedal, rulersNeeded, standings, type Grade, type Shelf } from '../../lib/medals/rules'
import { gradeRule, nextLine } from '../../lib/medals/text'
import { allDynasties, type PassportCatalog } from '../../lib/passport/catalog'
import { MedalArt } from './MedalArt'
import { shownGrade } from './MedalsPage'
import { useHeldStamps, useMedals } from './useMedals'
import './medals.css'

/** the rule of each grand medal, in a sentence */
const GRAND_RULES: Record<string, string> = {
  'grand-ferdowsi': 'دست‌کم نشان مفرغ هر چهل‌وهفت دودمان را بگیر.',
  'grand-cyrus': 'نشان زر هر چهل‌وهفت دودمان را بگیر.',
  'grand-beyhaqi': 'مفرغ با نخستین پیشنهاد اصلاحِ پذیرفته‌شده، سیم با پنج و زر با بیست پیشنهاد.',
}

export function MedalPage({ medal, catalog, shelves }: { medal: MedalDef; catalog: PassportCatalog; shelves: Shelf[] }) {
  const held = useHeldStamps()
  const { medals, signedIn } = useMedals()
  const all = useMemo(() => standings(shelves, held ?? new Set()), [shelves, held])
  const s = all.find((x) => x.medal.id === medal.id)!
  const award = medals.find((m) => m.id === medal.id)
  const grade = shownGrade(signedIn, award?.grade, s)
  const dynasty = medal.dynasty ? allDynasties(catalog).find((d) => d.slug === medal.dynasty) : undefined
  const shelf = medal.dynasty ? shelves.find((x) => x.dynasty === medal.dynasty) : undefined
  const needs = rulersNeeded(shelf?.rulers.length ?? 0)
  const i = MEDALS.findIndex((m) => m.id === medal.id)
  const prev = i > 0 ? MEDALS[i - 1] : null
  const next = i < MEDALS.length - 1 ? MEDALS[i + 1] : null
  const date = award && signedIn ? new Date(award.at).toLocaleDateString('fa-IR', { year: 'numeric', month: 'long', day: 'numeric' }) : null
  return (
    <div className="mp-root" data-testid="medal-page" data-medal={medal.id} data-grade={grade}>
      <nav className="mp-crumbs" aria-label="مسیر صفحه">
        <a href="/">خانه</a><span aria-hidden="true">‹</span><Link to="/medals">نشان‌ها</Link><span aria-hidden="true">‹</span><span aria-current="page">{medal.name}</span>
      </nav>

      <header className="mp-hero">
        <MedalArt medal={medal} grade={grade} size={220} label={`${medal.name}${grade ? `، درجهٔ ${GRADE_NAMES[grade]}` : '، هنوز بسته'}`} />
        <h1 className="mp-title">{medal.name}</h1>
        {dynasty ? <p className="mp-dyn">دودمان <a href={`/dynasty/${dynasty.slug}`}>{dynasty.name}</a> · {range(dynasty.start, dynasty.end)}</p> : null}
        <p className="mp-state">
          {grade ? (medal.dynasty ? `درجهٔ ${GRADE_NAMES[grade]} را داری` : 'این نشان بزرگ را گرفته‌ای') : signedIn ? 'هنوز بسته است' : 'برای گرفتن نشان ثبت‌نام کن'}
          {date ? ` · از ${date}` : ''}
        </p>
        {!signedIn ? <a className="mh-btn is-primary" href="/account/register">ثبت‌نام کن</a> : null}
      </header>

      <div className="mp-body">
        <section className="mp-section" aria-labelledby="mp-motif">
          <h2 className="mh-h2" id="mp-motif">نقش این نشان</h2>
          <p className="read">{medal.motif}</p>
        </section>

        <section className="mp-section" aria-labelledby="mp-grades">
          <h2 className="mh-h2" id="mp-grades">چطور گرفته می‌شود</h2>
          {medal.dynasty ? (
            <ol className="mp-grades">
              {GRADES.map((g) => <GradeRow key={g} medal={medal} g={g} on={grade >= g} rule={gradeRule(g, needs)} />)}
            </ol>
          ) : (
            <p className="read">
              {GRAND_RULES[medal.id]}
              {isContributionMedal(medal) ? null : <>{' '}تا اینجا {fa(s.have)} از {fa(s.total)}.</>}
            </p>
          )}
          {grade < 3 && held && (!isContributionMedal(medal) || grade === 0) ? <p className="read">قدم بعدی: {nextLine(s)}.</p> : null}
          {isContributionMedal(medal) ? <p className="read"><Link to="/contribute">پیشنهاد اصلاح بفرست</Link></p> : null}
        </section>

        {shelf && shelf.rulers.length > 0 ? (
          <section className="mp-section" aria-labelledby="mp-rulers">
            <h2 className="mh-h2" id="mp-rulers">فرمانروایان این دودمان</h2>
            <p className="mh-sub">{fa(s.have)} از {fa(shelf.rulers.length)} را خوانده‌ای. سیم {fa(needs.silver)} و زر {fa(needs.gold)} فرمانروا می‌خواهد.</p>
            <ul className="mp-rulers">
              {shelf.rulers.map((r) => {
                const read = held?.has(`figure:${r}`) ?? false
                return <li key={r} className="mp-ruler" data-read={read}><a href={`/king/${r}`}><i aria-hidden="true">{read ? '✓' : '○'}</i>{catalog.figures[r] ?? r}<span className="sr-only">{read ? '، خوانده‌ای' : ''}</span></a></li>
              })}
            </ul>
          </section>
        ) : null}

        <nav className="mp-chain" aria-label="نشان‌های همسایه">
          {prev ? <Link to="/medals/$slug" params={{ slug: prev.id }}>› {prev.name}</Link> : <span />}
          {next ? <Link to="/medals/$slug" params={{ slug: next.id }}>{next.name} ‹</Link> : <span />}
        </nav>
      </div>
    </div>
  )
}

function GradeRow({ medal, g, on, rule }: { medal: MedalDef; g: Grade; on: boolean; rule: string }) {
  return (
    <li className="mp-grade" data-on={on} data-grade={g}>
      <MedalArt medal={medal} grade={on ? g : 0} size={44} />
      <div><b>درجهٔ {GRADE_NAMES[g]}</b><br /><span>{rule}</span></div>
      <em>{on ? '✓' : ''}</em>
    </li>
  )
}
