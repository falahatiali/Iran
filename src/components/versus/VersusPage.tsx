import { Link, useNavigate } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { fa, range, shRange, year } from '../../lib/format'
import { reignLength, relation } from '../../lib/versus/versus'
import type { VersusIndex, VersusPage as Data, VersusSide } from '../../server/versus'
import './versus.css'

const len = (s: VersusSide) => {
  const n = reignLength(s)
  return n == null ? 'تا امروز' : n === 0 ? 'کمتر از یک سال' : `${fa(n)} سال`
}

function relationText(a: VersusSide, b: VersusSide): string {
  const r = relation(a, b)
  if (r.kind === 'overlap') return `این دو فرمانروا ${fa(r.to - r.from)} سال هم‌زمان بودند (از ${year(r.from, { circa: false })} تا ${year(r.to, { circa: false })}).`
  if (r.kind === 'gap') return r.years === 0 ? 'دومی بی‌درنگ پس از اولی آمد.' : `میان پایان فرمانروایی «${a.name}» و آغاز «${b.name}» ${fa(r.years)} سال فاصله است.`
  return 'سال‌های این دو برای سنجش هم‌زمانی کافی نیست.'
}

function Row({ label, a, b }: { label: string; a: React.ReactNode; b: React.ReactNode }) {
  return (
    <section className="vs-row" aria-label={label}>
      <h3>{label}</h3>
      <div className="vs-cell">{a}</div>
      <div className="vs-cell">{b}</div>
    </section>
  )
}

export function VersusResult({ data }: { data: Data }) {
  const { a, b } = data
  const labels = [...new Set([...a.facts.map((f) => f.label), ...b.facts.map((f) => f.label)])]
  const fact = (s: VersusSide, label: string) => s.facts.find((f) => f.label === label)?.value ?? '—'
  return (
    <div className="vs mx-auto max-w-5xl px-4 py-12">
      <header>
        <p className="vs-kicker"><Link to="/versus">رویاروی</Link></p>
        <h1 className="vs-h1">{a.name} و {b.name}</h1>
        {data.curated && <p className="vs-lede">{data.curated.why}</p>}
        <p className="vs-rel">{relationText(a, b)}</p>
      </header>

      <div className="vs-grid">
        <div className="vs-heads" aria-hidden="true"><span /><b>{a.name}</b><b>{b.name}</b></div>
        <Row label="دودمان" a={<Link to="/dynasty/$slug" params={{ slug: a.dynastySlug }}>{a.dynastyName}</Link>} b={<Link to="/dynasty/$slug" params={{ slug: b.dynastySlug }}>{b.dynastyName}</Link>} />
        <Row label="پایتخت دودمان" a={a.capital || '—'} b={b.capital || '—'} />
        <Row label="فرمانروایی" a={<>{range(a.start, a.end)}{shRange(a.start, a.end) && <small>{shRange(a.start, a.end)}</small>}</>} b={<>{range(b.start, b.end)}{shRange(b.start, b.end) && <small>{shRange(b.start, b.end)}</small>}</>} />
        <Row label="مدت" a={len(a)} b={len(b)} />
        <Row label="در یک جمله" a={a.description} b={b.description} />
        {labels.map((l) => <Row key={l} label={l} a={fact(a, l)} b={fact(b, l)} />)}
        {(a.lens || b.lens) && (
          <Row label="نگاه ما: مالکیت و آزادی"
            a={a.lens ? <>{a.lens.text}<small><Link to="/king/$slug" params={{ slug: a.id }}>ادامه در صفحهٔ او</Link></small></> : '—'}
            b={b.lens ? <>{b.lens.text}<small><Link to="/king/$slug" params={{ slug: b.id }}>ادامه در صفحهٔ او</Link></small></> : '—'} />
        )}
        <Row label="پروندهٔ کامل"
          a={<Link to="/king/$slug" params={{ slug: a.id }}>{a.hasDossier ? 'خواندن پروندهٔ ' : 'صفحهٔ '}{a.name}</Link>}
          b={<Link to="/king/$slug" params={{ slug: b.id }}>{b.hasDossier ? 'خواندن پروندهٔ ' : 'صفحهٔ '}{b.name}</Link>} />
      </div>
      <p className="vs-foot">سال‌ها و توضیح‌ها از دادهٔ خود صفحه‌های فرمانروایان آمده است؛ هر ردیف که برای یکی از دو نفر خالی است یعنی سایت دربارهٔ آن چیزی ندارد. سال‌های پیش از ۵۶۰ پ.م. تقریبی‌اند.</p>
      <p className="vs-foot"><Link to="/versus">جفت دیگری بسنج</Link></p>
    </div>
  )
}

export function VersusIndexPage({ data }: { data: VersusIndex }) {
  const idA = useId(); const idB = useId()
  const nav = useNavigate()
  const [a, setA] = useState(''); const [b, setB] = useState('')
  const groups = [...data.rulers.reduce((m, r) => m.set(r.dynasty, [...(m.get(r.dynasty) ?? []), r]), new Map<string, VersusIndex['rulers']>())]
  const ready = a && b && a !== b
  const options = <>{groups.map(([d, rs]) => <optgroup key={d} label={d}>{rs.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</optgroup>)}</>
  return (
    <div className="vs mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="vs-kicker">رویاروی</p>
        <h1 className="vs-h1">دو فرمانروا، کنار هم</h1>
        <p className="vs-lede">دو نام را برگزین تا سال‌ها، دودمان و آنچه سایت دربارهٔ هر کدام دارد، ردیف‌به‌ردیف کنار هم بنشیند.</p>
      </header>
      <form className="vs-pick" onSubmit={(e) => { e.preventDefault(); if (ready) void nav({ to: '/versus/$a/$b', params: { a, b } }) }}>
        <div><label htmlFor={idA}>نخستین</label><select id={idA} value={a} onChange={(e) => setA(e.target.value)}><option value="">برگزین…</option>{options}</select></div>
        <div><label htmlFor={idB}>دومین</label><select id={idB} value={b} onChange={(e) => setB(e.target.value)}><option value="">برگزین…</option>{options}</select></div>
        <button type="submit" className="vs-go" disabled={!ready}>بسنج</button>
      </form>
      <section className="vs-pairs">
        <h2>جفت‌های برگزیده</h2>
        <ul>
          {data.pairs.map((p) => (
            <li key={p.a + p.b}>
              <Link to="/versus/$a/$b" params={{ a: p.a, b: p.b }}><b>{p.an} و {p.bn}</b><span>{p.why}</span></Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
