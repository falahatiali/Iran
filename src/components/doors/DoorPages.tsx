import { Link } from '@tanstack/react-router'
import { entriesInOrder } from '../../data/doors/order'
import type { Door, DoorEntry } from '../../data/doors/types'
import type { DoorLite } from '../../data/doors/load'
import { fa } from '../../lib/format'
import { Glossed } from '../glossary/Glossed'
import './doors.css'

export function DoorIndex({ door }: { door: Door }) {
  const entries = entriesInOrder(door)
  const groups = door.groups?.length ? door.groups : [{ id: '', title: '' }]
  return (
    <div className="dr mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="dr-kicker">{door.kicker}</p>
        <h1 className="dr-h1">{door.h1}</h1>
        <p className="dr-lede">{door.lede.replace('{n}', fa(entries.length))}</p>
      </header>
      {groups.map((g) => {
        const items = g.id ? entries.filter((e) => e.group === g.id) : entries
        if (!items.length) return null
        return (
          <section className="dr-group" key={g.id}>
            {g.title && <h2>{g.title}</h2>}
            <ul className="dr-list">
              {items.map((e) => (
                <li key={e.slug}>
                  <Link to={`${door.path}/$slug` as never} params={{ slug: e.slug } as never}>
                    <b>{e.name}</b>
                    <span className="dr-meta">{e.line}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
    </div>
  )
}

export function DoorEntryPage({ door, entry: e }: { door: DoorLite; entry: DoorEntry }) {
  const order = entriesInOrder(door)
  const i = order.findIndex((x) => x.slug === e.slug)
  const prev = order[i - 1]
  const next = order[i + 1]
  return (
    <article className="dr dr-one mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="dr-kicker"><Link to={door.path as never}>{door.label}</Link></p>
        <h1 className="dr-h1">{e.name}</h1>
        <p className="dr-lede">{e.line}</p>
      </header>
      {e.facts.length > 0 && (
        <dl className="dr-facts">
          {e.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
      )}
      <div className="read dr-text"><Glossed paragraphs={e.text} /></div>
      {e.debate && <aside className="dr-debate" aria-label="جای بحث"><h2>جای بحث</h2><p>{e.debate}</p></aside>}
      {e.ours && <aside className="dr-ours" aria-label="نگاه ما"><h2>نگاه ما</h2><p>{e.ours}</p></aside>}
      {e.see.length > 0 && <section className="dr-see"><h2>در همین سایت</h2><ul>{e.see.map((s) => <li key={s.href}><a href={s.href}>{s.label}</a></li>)}</ul></section>}
      <section className="dr-refs"><h2>منبع‌ها</h2>
        <ul>{e.refs.map((r) => <li key={r} dir="auto">{r}</li>)}</ul>
        <p>نوشتهٔ بالا چکیده‌ای به زبان ساده است. هر جا سایت برداشتی دارد، زیر «نگاه ما» جدا آمده است.</p>
      </section>
      <nav className="dr-pn" aria-label="پیشین و پسین">
        {prev ? <Link to={`${door.path}/$slug` as never} params={{ slug: prev.slug } as never}>‹ {prev.name}</Link> : <span />}
        {next ? <Link to={`${door.path}/$slug` as never} params={{ slug: next.slug } as never}>{next.name} ›</Link> : <span />}
      </nav>
    </article>
  )
}
