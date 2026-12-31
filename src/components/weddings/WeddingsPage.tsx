/* «عروسی در هفت اقلیم»: landing (regions, the stages of a wedding, compare two regions, sources, what is missing) and one page per region.
 * Data: data/weddings (three Iranica articles); model: lib/weddings. Every custom carries its source label and locator. */
import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { HONEST, LABELS, MOTIF_NOTE, REGIONS, SOURCES, STAGES, source, type Custom, type Region } from '../../data/weddings/weddings'
import { byStage, compare, regionPath, sharedStages } from '../../lib/weddings/model'
import { faNum } from '../../lib/safarnameh/model'
import { step } from '../../lib/share/steps'
import { MirrorAndCandles, Tile } from './Ornament'
import './weddings.css'

const Label = ({ id }: { id: string }) => { const s = source(id); return <span className="wd-label" data-kind={s.kind} title={LABELS[s.kind].how}>{LABELS[s.kind].name}</span> }

function CustomItem({ c }: { c: Custom }) {
  const s = source(c.src)
  return (
    <li className="wd-custom">
      <p>{c.text}</p>
      <p className="wd-src"><Label id={c.src} /> <a href={s.url} rel="noopener noreferrer" target="_blank">{s.short}</a> · {c.where}</p>
      {c.caveat ? <p className="wd-caveat">{c.caveat}</p> : null}
    </li>
  )
}

function Legend() {
  return (
    <ul className="wd-legend" aria-label="برچسب‌های منبع">
      {(Object.keys(LABELS) as (keyof typeof LABELS)[]).map((k) => (
        <li key={k}><span className="wd-label" data-kind={k}>{LABELS[k].name}</span> {LABELS[k].how}</li>
      ))}
    </ul>
  )
}

function Compare() {
  const [a, setA] = useState(REGIONS[0].slug)
  const [b, setB] = useState(REGIONS[3].slug)
  const ra = REGIONS.find((r) => r.slug === a)!, rb = REGIONS.find((r) => r.slug === b)!
  const rows = compare(ra, rb)
  const pick = (set: (v: string) => void) => (e: React.ChangeEvent<HTMLSelectElement>) => { set(e.target.value); step('weddings', 'compare') }
  return (
    <section className="wd-compare" aria-labelledby="wd-cmp">
      <h2 id="wd-cmp">دو اقلیم را کنار هم بگذار</h2>
      <div className="wd-pick">
        <label>این<select value={a} onChange={pick(setA)} aria-label="اقلیم نخست">{REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select></label>
        <label>و این<select value={b} onChange={pick(setB)} aria-label="اقلیم دوم">{REGIONS.map((r) => <option key={r.slug} value={r.slug}>{r.name}</option>)}</select></label>
      </div>
      <p className="wd-fine" data-testid="wd-shared">در {faNum(sharedStages(ra, rb))} مرحله هر دو چیزی ثبت شده؛ جاهای خالی یعنی «در منبع‌ها نیامده»، نه «رسمی وجود ندارد».</p>
      <div className="wd-table" role="table" aria-label={`مقایسهٔ ${ra.name} و ${rb.name}`}>
        <div role="row" className="wd-row wd-head"><span role="columnheader">مرحله</span><span role="columnheader">{ra.name}</span><span role="columnheader">{rb.name}</span></div>
        {rows.map((r) => (
          <div role="row" className="wd-row" key={r.stage.id}>
            <b role="rowheader">{r.stage.name}</b>
            {[r.a, r.b].map((cs, k) => (
              <div role="cell" key={k}>{cs.length ? <ul>{cs.map((c, j) => <CustomItem key={j} c={c} />)}</ul> : <p className="wd-none">در منبع‌ها نیامده</p>}</div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

export function WeddingsPage() {
  useEffect(() => { step('weddings', 'open') }, [])
  return (
    <main className="wd-root">
      <header className="wd-hero">
        <MirrorAndCandles className="wd-art" />
        <p className="wd-kicker">عروسی در هفت اقلیم</p>
        <h1>از خواستگاری تا پاگشا، در شیراز و گیلان و کردستان و جاهای دیگر</h1>
        <p>رسم‌های عروسی را ناحیه به ناحیه و مرحله به مرحله می‌آوریم. هر رسم را از متنی بیرون کشیده‌ایم که می‌توانی باز کنی، و هر رسم برچسب می‌خورد که بگوید بر چه تکیه دارد.</p>
      </header>

      <section aria-labelledby="wd-lab"><h2 id="wd-lab">سه برچسب، سه پایهٔ نابرابر</h2><Legend /></section>

      <section aria-labelledby="wd-reg">
        <h2 id="wd-reg">هفت جا</h2>
        <ul className="wd-cards">
          {REGIONS.map((r) => (
            <li key={r.slug}>
              <Link to="/weddings/$region" params={{ region: r.slug }} className="wd-card">
                <Tile motif={r.motif} className="wd-tile" />
                <b>{r.name}</b>
                <span>{r.line}</span>
                <small>{faNum(r.customs.length)} رسم از {faNum(byStage(r).length)} مرحله</small>
              </Link>
            </li>
          ))}
        </ul>
        <p className="wd-fine">{MOTIF_NOTE}</p>
      </section>

      <section aria-labelledby="wd-stg">
        <h2 id="wd-stg">نه مرحله، به ترتیب</h2>
        <ol className="wd-stages">
          {STAGES.map((s) => (
            <li key={s.id}><b>{s.name}</b><span>{s.gloss}</span><small>{faNum(REGIONS.filter((r) => r.customs.some((c) => c.stage === s.id)).length)} از {faNum(REGIONS.length)} ناحیه</small></li>
          ))}
        </ol>
      </section>

      <Compare />

      <section aria-labelledby="wd-src">
        <h2 id="wd-src">منبع‌ها</h2>
        <ul className="wd-sources">
          {SOURCES.map((s) => <li key={s.id}><a href={s.url} rel="noopener noreferrer" target="_blank">{s.title}</a> — {s.author}{s.year ? `، ${s.year}` : ''}؛ <Label id={s.id} />؛ خوانده‌شده ۱۰ دی ۱۴۰۵</li>)}
        </ul>
        <p className="wd-honest" data-testid="wd-honest">{HONEST}</p>
      </section>
    </main>
  )
}

export function RegionPage({ region, prev, next }: { region: Region; prev: Region; next: Region }) {
  useEffect(() => { step('weddings', 'region', { r: region.slug }) }, [region.slug])
  return (
    <main className="wd-root">
      <nav aria-label="مسیر" className="wd-crumb"><Link to="/weddings">عروسی در هفت اقلیم</Link></nav>
      <header className="wd-hero wd-hero-sm">
        <Tile motif={region.motif} className="wd-tile wd-tile-lg" />
        <h1>عروسی در {region.name}</h1>
        <p>{region.line}.</p>
        <p className="wd-scope"><b>این صفحه از کجا می‌گوید:</b> {region.scope}</p>
      </header>
      {byStage(region).map((g) => (
        <section key={g.stage.id} aria-labelledby={`st-${g.stage.id}`}>
          <h2 id={`st-${g.stage.id}`}>{g.stage.name}</h2>
          <ul className="wd-customs">{g.customs.map((c, i) => <CustomItem key={i} c={c} />)}</ul>
        </section>
      ))}
      <p className="wd-fine">{MOTIF_NOTE} هیچ عکسی نیاورده‌ایم؛ هنوز عکسی با پروانهٔ آزاد و نام مشخص برای این رسم‌ها وارسی نکرده‌ایم.</p>
      <p className="wd-pager">
        <Link to="/weddings/$region" params={{ region: prev.slug }} rel="prev">← {prev.name}</Link>
        <Link to="/weddings">همهٔ ناحیه‌ها و مقایسه</Link>
        <Link to="/weddings/$region" params={{ region: next.slug }} rel="next">{next.name} →</Link>
      </p>
    </main>
  )
}
export { regionPath }
