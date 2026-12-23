/* One dossier of «پروندهٔ شاهنامه». Three kinds of line are kept apart and labeled: what was counted or quoted
 * from the poem text, the kin the book is known for, and the site's own reading. */
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'
import { baytHref, dossierOf, fa, quoteOf, stats, storyTitle, roster, type KinRow } from '../../../lib/shahnameh/dossierView'
import type { BaytRef, Person } from '../../../data/shahnameh/dossier/types'
import { step } from '../../../lib/share/steps'
import { ShahnamehShell } from '../ShahnamehShell'
import { StoryMode } from './StoryMode'
import './dossier.css'

const SCOPE = `در ${fa(stats.storyCount)} داستان موجود در سایت (${fa(stats.baytCount)} بیت)`

function Source({ src }: { src?: BaytRef }) {
  return src
    ? <a className="par-src" href={baytHref(src)}>بیت سند</a>
    : <span className="par-src is-oral">روایت عمومی</span>
}

function Line({ self, line, label }: { self: Person; line: KinRow[]; label: string }) {
  if (line.length === 0) return null
  return (
    <>
      <h3 className="mt-6 font-black text-ivory/90">{label}</h3>
      <ol className="par-line" aria-label={label}>
        <li><span className="par-bead is-self">{self.name}</span></li>
        {line.map((r) => (
          <li key={r.id}>
            <Link className="par-bead" to="/shahnameh/character/$slug" params={{ slug: r.id }}>{r.name}</Link>
            <span className="par-tie">{r.label}</span>
            <Source src={r.src} />
          </li>
        ))}
      </ol>
    </>
  )
}

function Crumb({ name }: { name?: string }) {
  return (
    <nav className="par-crumb" aria-label="مسیر">
      <Link to="/shahnameh">شاهنامه</Link> ‹ {name ? <><Link to="/shahnameh/character">پرونده‌ها</Link> ‹ {name}</> : 'پرونده‌ها'}
    </nav>
  )
}

export function CharacterPage({ id }: { id: string }) {
  const d = dossierOf(id)
  const [show, setShow] = useState(false)
  // «#revayat» in the address opens story mode at once (the door on the Shahnameh landing page)
  useEffect(() => { setShow(typeof location !== 'undefined' && location.hash === '#revayat') }, [id])
  if (!d) return null
  const { person, stats: st } = d
  const first = st?.stories[0]
  const lastStory = st?.stories[st.stories.length - 1]
  return (
    <ShahnamehShell>
      <article className="par">
        <Crumb name={person.name} />
        <header className="par-head shn-frame">
          <p className="par-kicker">پروندهٔ شاهنامه</p>
          <h1 className="par-name">{person.name}</h1>
          <p className="par-role">{person.role}</p>
          <div className="par-actions">
            <button type="button" className="par-btn is-gold" onClick={() => { setShow(true); step('shahnameh-dossier', 'story-mode', { id }) }}>▶ حالت روایت</button>
            <Link className="par-btn" to="/shahnameh/rah-khun">بازی راه خون</Link>
          </div>
        </header>

        <section className="par-sec" aria-labelledby="par-count">
          <span className="par-layer">شمارش از متن</span>
          <h2 id="par-count">نام او در شاهنامه</h2>
          {st ? (
            <>
              <dl className="par-tiles">
                <div className="par-tile"><dd>{fa(st.bayts)}</dd><dt>بیت با نام او</dt></div>
                <div className="par-tile"><dd>{fa(st.stories.length)}</dd><dt>داستان</dt></div>
                <div className="par-tile"><dd className="!text-xl">{storyTitle(first![0])}</dd><dt><a className="underline" href={baytHref(st.first)}>نخستین یاد</a></dt></div>
                <div className="par-tile"><dd className="!text-xl">{storyTitle(lastStory![0])}</dd><dt><a className="underline" href={baytHref(st.last)}>واپسین یاد</a></dt></div>
              </dl>
              <div className="par-bars">
                {st.stories.map(([slug, n]) => (
                  <Link key={slug} className="par-bar" to="/shahnameh/$slug" params={{ slug }}>
                    <span>{storyTitle(slug)}</span>
                    <span><i style={{ inlineSize: `${Math.max(6, (n / d.peak) * 100)}%` }}>{fa(n)}</i></span>
                  </Link>
                ))}
              </div>
              <p className="par-small">
                {SCOPE}. هر بیت یک بار شمرده شده، حتی اگر نام دو بار در آن آمده باشد. نام‌های شمرده‌شده: {person.forms.map((f) => `«${f}»`).join('، ')}.
                {person.countNote ? ` ${person.countNote}` : ''} متن از گنجور است، بر پایهٔ چاپ مسکو.
              </p>
            </>
          ) : (
            <p className="par-p">{person.countNote ?? 'نام او در داستان‌های موجود در سایت نیامده است.'} {SCOPE}.</p>
          )}
        </section>

        {d.co.length > 0 && (
          <section className="par-sec" aria-labelledby="par-co">
            <span className="par-layer">شمارش از متن</span>
            <h2 id="par-co">هم‌نشینان در یک بیت</h2>
            <div className="par-chips">
              {d.co.map((c) => (
                <Link key={c.id} className="par-chip" to="/shahnameh/character/$slug" params={{ slug: c.id }}>{c.name}<small>{fa(c.n)} بیت</small></Link>
              ))}
            </div>
          </section>
        )}

        {(d.fatherLine.length > 0 || d.motherLine.length > 0 || d.near.length > 0) && (
          <section className="par-sec" aria-labelledby="par-kin">
            <span className="par-layer is-kin">تبارنامه</span>
            <h2 id="par-kin">رشتهٔ تبار</h2>
            <Line self={person} line={d.fatherLine} label="از سوی پدر" />
            {d.motherLine.length > 0 && d.motherLine[0].id !== d.fatherLine[0]?.id && <Line self={person} line={d.motherLine} label="از سوی مادر" />}
            {d.near.length > 0 && (
              <>
                <h3 className="mt-6 font-black text-ivory/90">نزدیکان</h3>
                <div className="par-chips">
                  {d.near.map((r) => (
                    <Link key={`${r.label}-${r.id}`} className="par-chip" to="/shahnameh/character/$slug" params={{ slug: r.id }}><small>{r.label}</small>{r.name}</Link>
                  ))}
                </div>
              </>
            )}
            <p className="par-small">«بیت سند» یعنی بیتی در همین سایت این پیوند را می‌گوید. «روایت عمومی» یعنی این پیوند در شاهنامه شناخته است، ولی بیت آن در داستان‌های موجود در سایت نیست. «نیای دور» یعنی شاهنامه نام‌های میان این دو را نمی‌آورد.</p>
          </section>
        )}

        {d.dad && (
          <section className="par-sec" aria-labelledby="par-dad">
            <span className="par-layer">از متن</span> <span className="par-layer is-view">برداشت ما</span>
            <h2 id="par-dad">دفتر داد</h2>
            <p className="par-p">{d.dad.lede}</p>
            <ol className="par-dad">
              {d.dad.entries.map((e) => (
                <li key={e.id} id={`dad-${e.id}`}>
                  <h3>{e.title}</h3>
                  <p>{e.text}</p>
                  <div className="par-quote">
                    {e.bayts.map((r) => { const q = quoteOf(r); return q && <a key={r.join(':')} href={baytHref(r)}><span>{q[0]}</span><span>{q[1]}</span></a> })}
                  </div>
                  <p className="par-view"><b>برداشت ما</b>{e.view}</p>
                </li>
              ))}
            </ol>
            {d.dad.gap && <p className="par-small">{d.dad.gap}</p>}
          </section>
        )}

        <p className="par-actions mt-12">
          <Link className="par-btn" to="/shahnameh/character">همهٔ پرونده‌ها</Link>
          <Link className="par-btn" to="/shahnameh">بازگشت به شاهنامه</Link>
        </p>
      </article>
      {show && <StoryMode name={person.name} facts={d.facts} onClose={() => setShow(false)} />}
    </ShahnamehShell>
  )
}

export function CharactersIndex() {
  const list = roster()
  return (
    <ShahnamehShell>
      <article className="par">
        <Crumb />
        <header className="par-head shn-frame">
          <p className="par-kicker">پروندهٔ شاهنامه</p>
          <h1 className="par-name">چهره‌های شاهنامه</h1>
          <p className="par-role">برای هر چهره: شمار بیت‌ها، داستان‌ها، هم‌نشینان و رشتهٔ تبار. {SCOPE}.</p>
          <div className="par-actions"><Link className="par-btn is-gold" to="/shahnameh/rah-khun">بازی راه خون</Link></div>
        </header>
        <div className="par-roster">
          {list.map(({ person, bayts, stories }) => (
            <Link key={person.id} className="par-card" to="/shahnameh/character/$slug" params={{ slug: person.id }}>
              <b>{person.name}</b>
              <span>{bayts > 0 ? `${fa(bayts)} بیت · ${fa(stories)} داستان` : 'فقط تبارنامه'}</span>
            </Link>
          ))}
        </div>
        <p className="par-small">شمارش فقط نام خود چهره را می‌شمارد، نه لقب‌ها و ضمیرها. پس عدد واقعی حضور هر چهره در داستان از این بیشتر است.</p>
      </article>
    </ShahnamehShell>
  )
}
