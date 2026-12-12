import { Link } from '@tanstack/react-router'
import { GROUPS, WORDS, type Word } from '../../data/words'
import { fa } from '../../lib/format'
import './words.css'

export function WordsIndex() {
  return (
    <div className="wd mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="wd-kicker">واژه‌نامهٔ تاریخ</p>
        <h1 className="wd-h1">واژه‌هایی که در تاریخ ایران می‌شنوی</h1>
        <p className="wd-lede">ساتراپ، اتابک، تیول، وقف، کاروانسرا … {fa(WORDS.length)} واژه، هر کدام در یک جملهٔ ساده و با راه به صفحه‌هایی که آن را به کار برده‌اند.</p>
      </header>
      {GROUPS.map((g) => {
        const list = WORDS.filter((w) => w.group === g.id)
        return (
          <section key={g.id} className="wd-group" aria-labelledby={`wd-${g.id}`}>
            <h2 id={`wd-${g.id}`}>{g.title}</h2>
            <p className="wd-blurb">{g.blurb}</p>
            <ul className="wd-list">
              {list.map((w) => (
                <li key={w.slug}>
                  <Link to="/words/$slug" params={{ slug: w.slug }}><b>{w.term}</b><span>{w.meaning}</span></Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function WordPage({ word: w }: { word: Word }) {
  const group = GROUPS.find((g) => g.id === w.group)
  const same = WORDS.filter((x) => x.group === w.group && x.slug !== w.slug)
  return (
    <article className="wd wd-one mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="wd-kicker"><Link to="/words">واژه‌نامهٔ تاریخ</Link> · {group?.title}</p>
        <h1 className="wd-h1">{w.term}</h1>
        <p className="wd-meaning">{w.meaning}</p>
      </header>
      <div className="read wd-more">{w.more.map((t) => <p key={t}>{t}</p>)}</div>
      {w.ours && <aside className="wd-ours" aria-label="نگاه ما"><h2>نگاه ما</h2><p>{w.ours}</p></aside>}
      {w.see.length > 0 && (
        <section className="wd-see"><h2>کجا می‌آید</h2><ul>{w.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></section>
      )}
      {same.length > 0 && (
        <section className="wd-see"><h2>واژه‌های هم‌خانواده</h2><ul>{same.slice(0, 6).map((x) => <li key={x.slug}><Link to="/words/$slug" params={{ slug: x.slug }}>{x.term}</Link></li>)}</ul></section>
      )}
    </article>
  )
}
