/* /name/<slug>: one Iranian name as its sources state it — meaning, roots, attested ancient forms, the Shahnameh,
 * the people who bore it — and a card to share. Every line names its source; our own words are labelled as ours. */
import type { NameEntry, ScriptForm } from '../../data/names/types'
import type { NamePageData } from '../../lib/names/types'
import { GENDER, languageName, NAME_HOME } from '../../lib/names/labels'
import { SCRIPT_LABEL } from '../../lib/og/nameCard'
import { fa } from '../../lib/format'
import { PeopleNamed } from './PeopleNamed'
import { NameShare } from './NameShare'
import { NameSearch } from './NameSearch'
import '../birthday/birthday.css'
import '../retention/retention.css'
import './names.css'

function Ancient({ kind, form, name }: { kind: 'cuneiform' | 'pahlavi'; form: ScriptForm; name: string }) {
  return (
    <figure className="nm-glyphs">
      <span className={`nm-glyphs-text is-${kind}`} lang={kind === 'cuneiform' ? 'peo-Xpeo' : 'pal-Phli'} dir={kind === 'cuneiform' ? 'ltr' : 'rtl'}>{form.text}</span>
      <figcaption>
        {name} {SCRIPT_LABEL[kind]}{form.tr && <> · <i>{form.tr}</i></>}
        <br /><a href={form.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">گواهی این صورت در منبع ↗</a>
      </figcaption>
    </figure>
  )
}

function Meaning({ entry }: { entry: NameEntry }) {
  return (
    <section className="bd-card" aria-labelledby="nm-meaning">
      <p className="bd-kicker" id="nm-meaning">معنا</p>
      {entry.meaning ? (
        <>
          <p className="nm-meaning">«{entry.meaning}»</p>
          {entry.meaningBasis && (
            <p className="rt-note"><span className="nm-layer">گواهی منبع</span>منبع می‌نویسد: <span className="nm-basis" lang="en">“{entry.meaningBasis}”</span>؛ برگردان فارسی از ماست.</p>
          )}
        </>
      ) : (
        <p className="bd-text">منبع‌های ما برای این نام معنایی نیاورده‌اند که بشود با اطمینان نوشت؛ آنچه گفته‌اند در همین برگ آمده است.</p>
      )}
      {entry.meaningNote && <p className="bd-text">{entry.meaningNote}</p>}
      {entry.variants.length > 0 && <p className="rt-note">املاهای دیگر: {entry.variants.join('، ')}</p>}
    </section>
  )
}

function Roots({ entry }: { entry: NameEntry }) {
  const scripts = [entry.cuneiform && { kind: 'cuneiform' as const, form: entry.cuneiform }, entry.pahlavi && { kind: 'pahlavi' as const, form: entry.pahlavi }].filter((x) => !!x)
  if (!entry.etymology.length && !scripts.length) return null
  return (
    <section className="bd-card" aria-labelledby="nm-roots">
      <p className="bd-kicker" id="nm-roots">ریشه و صورت‌های کهن</p>
      {scripts.length > 0 && (
        <>
          <div className="nm-ancient">{scripts.map((s) => <Ancient key={s.kind} kind={s.kind} form={s.form} name={entry.name} />)}</div>
          <p className="rt-note">این صورت‌ها همان‌اند که منبع آورده است، نه بازنویسی حرف‌به‌حرف ما.</p>
        </>
      )}
      {entry.etymology.length > 0 && (
        <ol className="nm-chain" aria-label="از امروز تا کهن‌ترین صورت">
          <li className="nm-step"><span className="nm-step-lang">فارسی امروز</span><span className="nm-step-form" dir="rtl" style={{ textAlign: 'right' }}>{entry.name}</span></li>
          {entry.etymology.map((s, i) => (
            <li key={i} className="nm-step">
              <span className="nm-step-lang">{languageName(s.lang)}</span>
              <span className="nm-step-form">{s.form}{s.tr && <small>{s.tr}</small>}{s.gloss && <small>“{s.gloss}”</small>}</span>
            </li>
          ))}
        </ol>
      )}
      {entry.etymology.some((s) => s.form.startsWith('*')) && <p className="rt-note">صورت ستاره‌دار (*) را زبان‌شناسان بازسازی کرده‌اند؛ در هیچ نوشته‌ای دیده نشده است.</p>}
    </section>
  )
}

function Shahnameh({ entry }: { entry: NameEntry }) {
  const s = entry.shahnameh
  if (!s) return null
  return (
    <section className="bd-card" aria-labelledby="nm-shahnameh">
      <p className="bd-kicker" id="nm-shahnameh">در شاهنامه</p>
      <p className="bd-text">
        {s.within ? `در «${s.within}»` : 'در سراسر شاهنامه'} {fa(s.couplets)} بیت این نام را دارند. نخستین‌شان در «{s.first.story}»{s.first.part ? `، ${s.first.part}` : ''}:
      </p>
      {s.first.verse && <p className="nm-verse"><span>{s.first.verse[0]}</span><span>{s.first.verse[1]}</span></p>}
      <div className="rt-actions"><a className="bd-btn" href={s.first.url} target="_blank" rel="noopener noreferrer">خواندن این بیت در گنجور ↗</a></div>
      <p className="rt-note">
        متن شاهنامه از گنجور است. بیت‌ها با جست‌وجوی همهٔ املاهای نام در متن شمرده شده‌اند{s.within ? '؛ چون این نام واژه‌ای رایج هم هست، فقط در همین بخش' : ''}. شاید چند بیت نام کس دیگری با همین نام باشد.
      </p>
    </section>
  )
}

function Sources({ entry }: { entry: NameEntry }) {
  return (
    <section className="bd-card" aria-labelledby="nm-sources">
      <p className="bd-kicker" id="nm-sources">منبع‌ها</p>
      <ul className="nm-sources">
        {entry.sources.map((s) => (
          <li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a>{s.license && <small> · {s.license}</small>}</li>
        ))}
        {entry.shahnameh && <li><a href="https://ganjoor.net/ferdousi/shahname" target="_blank" rel="noopener noreferrer">شاهنامهٔ فردوسی در گنجور</a></li>}
      </ul>
      <p className="rt-note">معنا و ریشه از همین منبع‌هاست و برنامهٔ ساخت داده بررسی می‌کند که واژه‌های منبع در متن آن آمده باشد؛ نامی که منبعش معنا یا ریشه‌ای نداشت، در این فهرست نیامده است. <a href={`${NAME_HOME}#how`} className="underline underline-offset-4">این فهرست چگونه ساخته شده؟</a></p>
    </section>
  )
}

export function NamePage({ data }: { data: NamePageData }) {
  const { entry, people } = data
  return (
    <div className="bd-root">
      <div className="bd-sky" aria-hidden="true" />
      <nav className="nm-crumbs" aria-label="مسیر"><a href={NAME_HOME}>نام تو در تاریخ</a><span aria-hidden="true">›</span><span>{entry.name}</span></nav>
      <header className="nm-hero">
        <p className="bd-hero-kicker">نام تو در تاریخ</p>
        <h1 className="nm-name">{entry.name}</h1>
        <p className="nm-latin" dir="ltr" lang="en">{entry.latin.join(' · ')}</p>
        <div className="nm-tags">
          {entry.gender && <span className="nm-tag">{GENDER[entry.gender]}</span>}
          {entry.cuneiform && <span className="nm-tag">گواهی پارسی باستان</span>}
          {entry.pahlavi && <span className="nm-tag">گواهی پهلوی</span>}
          {entry.shahnameh && <span className="nm-tag">در شاهنامه</span>}
        </div>
      </header>
      <div className="nm-stack">
        <Meaning entry={entry} />
        <Roots entry={entry} />
        <Shahnameh entry={entry} />
        <PeopleNamed people={people} name={entry.name} />
        <NameShare entry={entry} />
        <Sources entry={entry} />
        <section className="bd-card" aria-label="نامی دیگر">
          <p className="bd-kicker">نامی دیگر</p>
          <div style={{ marginTop: '.9rem' }}><NameSearch /></div>
        </section>
      </div>
    </div>
  )
}
