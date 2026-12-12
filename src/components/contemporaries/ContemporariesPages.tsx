import { Link, useNavigate } from '@tanstack/react-router'
import { useId, useState } from 'react'
import { REGION_NAMES } from '../../data/world/events'
import { WORLD_EVENTS } from '../../data/world/events'
import { anchorYears, MAX_YEAR, MIN_YEAR, validYear, worldNear, yearParam } from '../../lib/contemporaries/contemporaries'
import { fa, year as fmtYear } from '../../lib/format'
import type { IranThen } from '../../server/contemporaries'
import './contemporaries.css'

const label = (y: number) => fmtYear(y, { circa: false })

export function ContemporariesIndex() {
  const id = useId()
  const nav = useNavigate()
  const [text, setText] = useState('')
  const [bce, setBce] = useState(false)
  const n = Number(text.replace(/[۰-۹]/g, (c) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c))))
  const y = bce ? -n : n
  const ok = text.trim() !== '' && validYear(y)
  const anchors = anchorYears()
  return (
    <div className="ct mx-auto max-w-4xl px-4 py-12">
      <header>
        <p className="ct-kicker">هم‌روزگاران</p>
        <h1 className="ct-h1">آن سال، ایران و جهان</h1>
        <p className="ct-lede">سالی را بنویس تا ببینی ایران را چه کسی در دست داشت و در همان روزگار، در رم و چین و هند و اروپا چه می‌گذشت.</p>
      </header>
      <form className="ct-form" onSubmit={(e) => { e.preventDefault(); if (ok) void nav({ to: '/contemporaries/$year', params: { year: yearParam(y) } }) }}>
        <label htmlFor={id}>سال</label>
        <input id={id} inputMode="numeric" autoComplete="off" placeholder="مثلاً ۱۴۹۲" value={text} onChange={(e) => setText(e.target.value)} />
        <label className="ct-check"><input type="checkbox" checked={bce} onChange={(e) => setBce(e.target.checked)} /> پیش از میلاد</label>
        <button type="submit" className="ct-go" disabled={!ok}>ببین</button>
      </form>
      {text.trim() !== '' && !ok && <p className="ct-warn" role="status">سال باید میان {fa(-MIN_YEAR)} پیش از میلاد و {fa(MAX_YEAR)} میلادی باشد.</p>}
      <section className="ct-anchors">
        <h2>سال‌های نشان‌دار</h2>
        <ul>{anchors.map((a) => <li key={a}><Link to="/contemporaries/$year" params={{ year: yearParam(a) }}>{label(a)}</Link></li>)}</ul>
        <p className="ct-foot">{fa(WORLD_EVENTS.length)} رویداد جهانی در فهرست است. جایی که سال سنتی یا تقریبی است، «حدود» نوشته می‌شود.</p>
      </section>
    </div>
  )
}

export function ContemporariesYear({ data }: { data: IranThen }) {
  const y = data.year
  const near = worldNear(y)
  return (
    <div className="ct mx-auto max-w-3xl px-4 py-12">
      <header>
        <p className="ct-kicker"><Link to="/contemporaries">هم‌روزگاران</Link></p>
        <h1 className="ct-h1">سال {label(y)}</h1>
      </header>
      <section className="ct-box" aria-labelledby="ct-iran">
        <h2 id="ct-iran">در ایران</h2>
        {data.dynasties.length === 0 ? <p>در دادهٔ سایت دودمانی برای این سال نیست.</p> : (
          <ul className="ct-iran">
            {data.dynasties.map((d) => (
              <li key={d.slug}>
                <Link to="/dynasty/$slug" params={{ slug: d.slug }}>{d.name}</Link>
                <small> · پایتخت: {d.capital}</small>
                <p>
                  {data.rulers.filter((r) => r.dynastySlug === d.slug).map((r, i) => <span key={r.id}>{i > 0 && '، '}<Link to="/king/$slug" params={{ slug: r.id }}>{r.name}</Link></span>)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="ct-box" aria-labelledby="ct-world">
        <h2 id="ct-world">در جهان، در یک نگاه سی‌ساله</h2>
        {near.length === 0 ? <p>در فهرست ما رویداد جهانی‌ای در سی سال پیرامون این سال نیست.</p> : (
          <ul className="ct-world">
            {near.map((e) => (
              <li key={e.year + e.title}>
                <b>{e.approx && 'حدود '}{label(e.year)}</b>
                <span className="ct-region">{REGION_NAMES[e.region]}</span>
                <span>{e.title}</span>
                <small>{e.delta === 0 ? 'همان سال' : `${fa(Math.abs(e.delta))} سال ${e.delta < 0 ? 'پیش' : 'پس'}`}</small>
              </li>
            ))}
          </ul>
        )}
      </section>
      <p className="ct-foot">دودمان‌ها و فرمانروایان از دادهٔ همین سایت‌اند، با سال‌های آغاز و پایان آن‌ها (در سال تحویل دو فرمانروا هر دو آمده‌اند). رویدادهای جهانی را از دانشنامه‌های عمومی سنجیده‌ایم و سال‌های سنتی را «حدود» می‌نویسیم.</p>
      <p className="ct-foot"><Link to="/atlas">ایران همین سال را روی نقشه ببین (اطلس زمان)</Link></p>
    </div>
  )
}
