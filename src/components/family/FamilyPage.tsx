/* «طومار خاندان»: the reader's family tree drawn as a scroll, generation by generation, with the ruler or dynasty of
 * the site's records beside each birth year. The family is the reader's own and never leaves this browser (shared
 * keepsake module: lib/keepsake). Model: lib/family. Only anonymous steps are logged. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { loadCityIndex } from '../../lib/city/indexClient'
import { fa } from '../../lib/format'
import { fileTooBig, loadKeep, packKeep, saveKeep, saveToFile, unpackKeep } from '../../lib/keepsake/store'
import { cleanPeople, FAMILY_KIND, FAMILY_STORE, inOffice, layoutScroll, LIMITS, newId, problems, reignLink, type Person, type Reign } from '../../lib/family/model'
import { reignsOf } from '../../lib/family/reigns'
import { step } from '../../lib/share/steps'
import type { Place } from '../../lib/corners/model'
import { catalogOf, CitySlot, type Catalog } from '../corners/CitySlot'
import '../corners/corners.css'
import './family.css'

const THIS_YEAR = 1405
const DIGITS: Record<string, string> = { '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9', '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' }
const num = (s: string): number | undefined => { const n = Number(s.replace(/[۰-۹٠-٩]/g, (c) => DIGITS[c]).trim()); return s.trim() && Number.isInteger(n) ? n : undefined }
const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1)}…` : s)
const INK = '#2a1c0c', PAPER = '#f1e3c0', GOLD = '#a8741a', LINE = '#7a5a2a'

function Scroll({ svgRef, people, reigns }: { svgRef: React.RefObject<SVGSVGElement | null>; people: readonly Person[]; reigns: readonly Reign[] | null }) {
  const lay = useMemo(() => layoutScroll(people, (y) => (reigns ? inOffice(y, reigns).slice(0, 2) : [])), [people, reigns])
  const W = lay.width + 60, H = lay.height + 90
  return (
    <svg ref={svgRef} xmlns="http://www.w3.org/2000/svg" viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="fs-svg" role="group" aria-label="طومار خاندان" fontFamily="Vazirmatn, Tahoma, system-ui, sans-serif">
      <rect x="0" y="0" width={W} height={H} rx="18" fill={PAPER} />
      <rect x="10" y="22" width={W - 20} height={H - 44} fill="none" stroke={GOLD} strokeWidth="2" strokeDasharray="2 6" />
      <rect x="6" y="2" width={W - 12} height="20" rx="10" fill={GOLD} /><rect x="6" y={H - 22} width={W - 12} height="20" rx="10" fill={GOLD} />
      <text x={W / 2} y="46" textAnchor="middle" fontSize="15" fontWeight="700" fill={GOLD} direction="rtl">طومار خاندان، کنار خطِ تاریخ ایران</text>
      <g transform="translate(30 30)">
        {lay.links.map((l) => <path key={`${l.from}>${l.to}`} d={l.d} fill="none" stroke={LINE} strokeWidth="2" />)}
        {lay.nodes.map((n) => (
          <g key={n.id} transform={`translate(${n.x} ${n.y + 10})`}>
            <rect width={lay.boxW} height={lay.boxH} rx="10" fill="#fbf3dc" stroke={LINE} strokeWidth="1.5" />
            <text x={lay.boxW / 2} y="26" textAnchor="middle" fontSize="15" fontWeight="700" fill={INK} direction="rtl">{cut(n.person.name, 20)}</text>
            <text x={lay.boxW / 2} y="46" textAnchor="middle" fontSize="12" fill={INK} direction="rtl">
              {`${fa(n.person.born)}${n.person.died ? ` تا ${fa(n.person.died)}` : ''}${n.person.town ? ` · ${cut(n.person.town.name, 12)}` : ''}`}
            </text>
            <line x1="14" x2={lay.boxW - 14} y1="56" y2="56" stroke={GOLD} strokeOpacity=".6" />
            {reigns ? (n.rulers.length ? n.rulers.map((r, i) => (
              <a key={r.id} href={reignLink(r)}><text x={lay.boxW / 2} y={74 + i * 18} textAnchor="middle" fontSize="11.5" fill="#0f5e63" direction="rtl" textDecoration="underline">{cut(`${r.name}${r.kind === 'ruler' ? ` · ${r.dynastyName}` : ''}`, 30)}</text></a>
            )) : <text x={lay.boxW / 2} y="74" textAnchor="middle" fontSize="11" fill={INK} fillOpacity=".7" direction="rtl">در دادهٔ سایت فرمانروایی ثبت نشده</text>) : <text x={lay.boxW / 2} y="74" textAnchor="middle" fontSize="11" fill={INK} fillOpacity=".7" direction="rtl">…</text>}
          </g>
        ))}
      </g>
    </svg>
  )
}

export function FamilyPage() {
  const [people, setPeople] = useState<Person[]>([])
  const [loaded, setLoaded] = useState(false)
  const [reigns, setReigns] = useState<Reign[] | null>(null)
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [name, setName] = useState(''); const [born, setBorn] = useState(''); const [died, setDied] = useState('')
  const [town, setTown] = useState<Place | null>(null)
  const [p1, setP1] = useState(''); const [p2, setP2] = useState('')
  const [msg, setMsg] = useState('')
  const [sure, setSure] = useState(false)
  const svgRef = useRef<SVGSVGElement | null>(null)

  useEffect(() => {
    setPeople(loadKeep(FAMILY_STORE, (r) => cleanPeople(r, THIS_YEAR)) ?? [])
    setLoaded(true)
    step('family-scroll', 'open')
    void import('../../data/dynasties').then((m) => setReigns(reignsOf(m.dynasties)))
  }, [])
  useEffect(() => { if (loaded) saveKeep(FAMILY_STORE, people.length ? people : null) }, [people, loaded])
  const loadTowns = () => { if (!catalog) loadCityIndex().then((rows) => setCatalog(catalogOf(rows)), () => undefined) }

  const bornN = num(born), diedN = num(died)
  const valid = name.trim().length > 0 && bornN !== undefined && bornN >= 1 && bornN <= THIS_YEAR && (died.trim() === '' || (diedN !== undefined && diedN >= bornN && diedN <= THIS_YEAR))
  const add = (e: React.FormEvent) => {
    e.preventDefault()
    if (!valid || people.length >= LIMITS.people) return
    const parents = [p1, p2].filter(Boolean)
    const person: Person = { id: newId(new Set(people.map((p) => p.id))), name: name.trim().slice(0, LIMITS.name), born: bornN!, ...(diedN !== undefined && died.trim() ? { died: diedN } : {}), ...(town ? { town: { slug: town.slug, name: town.name } } : {}), parents: [...new Set(parents)] }
    setPeople(cleanPeople([...people, person], THIS_YEAR))
    setName(''); setBorn(''); setDied(''); setTown(null); setP1(''); setP2(''); setMsg('')
    step('family-scroll', 'add', { parents: person.parents.length, town: !!person.town })
  }
  const remove = (id: string) => setPeople(cleanPeople(people.filter((p) => p.id !== id).map((p) => ({ ...p, parents: p.parents.filter((x) => x !== id) })), THIS_YEAR))
  const exportFile = () => { saveToFile('tomar-khandan.json', packKeep(FAMILY_KIND, people), 'application/json'); step('family-scroll', 'export') }
  const importFile = async (f: File | undefined) => {
    if (!f || fileTooBig(f.size)) { setMsg('این پرونده خیلی بزرگ است یا انتخاب نشد.'); return }
    const got = unpackKeep(await f.text(), FAMILY_KIND, (r) => cleanPeople(r, THIS_YEAR))
    if (!got || !got.length) { setMsg('این پرونده از همین صفحه نیست یا خراب است.'); return }
    setPeople(got); setMsg('پرونده خوانده شد.'); step('family-scroll', 'import')
  }
  const svgText = () => (svgRef.current ? new XMLSerializer().serializeToString(svgRef.current) : '')
  const downloadSvg = () => { saveToFile('tomar-khandan.svg', svgText(), 'image/svg+xml'); step('family-scroll', 'svg') }
  const downloadPng = () => {
    const el = svgRef.current; if (!el) return
    const w = el.viewBox.baseVal.width, h = el.viewBox.baseVal.height
    const k = Math.min(2, 4096 / Math.max(w, h))
    const img = new Image()
    img.onload = () => {
      const c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k)
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      c.toBlob((b) => { if (b) saveToFile('tomar-khandan.png', b, 'image/png') })
      URL.revokeObjectURL(img.src)
    }
    img.src = URL.createObjectURL(new Blob([svgText()], { type: 'image/svg+xml' }))
    step('family-scroll', 'png')
  }
  const wipe = () => { setPeople([]); setSure(false); setMsg('همه‌چیز از این مرورگر پاک شد.') }
  const warn = useMemo(() => problems(people), [people])

  return (
    <main className="fs-root">
      <header className="fs-hero fs-noprint">
        <p className="fs-kicker">طومار خاندان</p>
        <h1>خانواده‌ات را کنار خط تاریخ ایران بنویس</h1>
        <p>هر که را می‌افزایی روی طومار می‌نشیند، نسل به نسل، و کنار سال تولدش می‌بینی در آن سال چه فرمانروایی یا دودمانی بر ایران بود. ستون تاریخ از ثبت‌های سایت است و ستون خانواده از خودت. هر آنچه می‌نویسی فقط در همین مرورگر می‌ماند و جایی فرستاده نمی‌شود؛ سال‌ها شمسی‌اند.</p>
      </header>

      <form className="fs-form fs-noprint" onSubmit={add}>
        <div className="fs-grid">
          <label>نام<input value={name} maxLength={LIMITS.name} onChange={(e) => setName(e.target.value)} autoComplete="off" /></label>
          <label>سال تولد (شمسی)<input value={born} inputMode="numeric" onChange={(e) => setBorn(e.target.value)} autoComplete="off" /></label>
          <label>سال درگذشت (اگر هست)<input value={died} inputMode="numeric" onChange={(e) => setDied(e.target.value)} autoComplete="off" /></label>
          <label>پدر یا مادر (اگر در طومار هست)
            <select value={p1} onChange={(e) => setP1(e.target.value)}><option value="">—</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name} ({fa(p.born)})</option>)}</select></label>
          <label>پدر یا مادر دوم
            <select value={p2} onChange={(e) => setP2(e.target.value)}><option value="">—</option>{people.map((p) => <option key={p.id} value={p.id}>{p.name} ({fa(p.born)})</option>)}</select></label>
          <div className="fs-town"><CitySlot label="شهر یا روستا (اگر می‌دانی)" number={1} value={town} catalog={catalog} onOpen={loadTowns} onPick={setTown} /></div>
        </div>
        <div className="fs-row">
          <button type="submit" className="fs-btn" disabled={!valid || people.length >= LIMITS.people}>به طومار بیفزا</button>
          {!valid && (name || born) ? <span className="fs-fine" role="status">نام و سال تولد (۱ تا {fa(THIS_YEAR)}) لازم است؛ سال درگذشت نباید پیش از تولد باشد.</span> : null}
        </div>
      </form>

      {warn.length ? <ul className="fs-warn fs-noprint">{warn.map((w) => <li key={w}>{w}</li>)}</ul> : null}

      {people.length ? (
        <>
          <section className="fs-people fs-noprint" aria-label="افراد طومار">
            <ul>{people.map((p) => <li key={p.id}>{p.name} ({fa(p.born)}) <button type="button" className="fs-link" onClick={() => remove(p.id)} aria-label={`${p.name} را بردار`}>بردار</button></li>)}</ul>
          </section>
          <div className="fs-scroll"><Scroll svgRef={svgRef} people={people} reigns={reigns} /></div>
          <p className="fs-fine fs-noprint">ستون تاریخ (زیر هر نام) از ثبت‌های سایت است؛ سال شمسی با افزودن ۶۲۱ به سال میلادی تبدیل شده و ممکن است در سال‌های دگرگونی یک سال جابه‌جا باشد. ستون خانواده را خودت نوشته‌ای.</p>
          <div className="fs-row fs-noprint">
            <button type="button" className="fs-btn" onClick={downloadPng}>دریافت تصویر (PNG)</button>
            <button type="button" className="fs-btn2" onClick={downloadSvg}>دریافت SVG</button>
            <button type="button" className="fs-btn2" onClick={() => { step('family-scroll', 'print'); window.print() }}>چاپ یا PDF</button>
            <button type="button" className="fs-btn2" onClick={exportFile}>ذخیرهٔ پرونده</button>
          </div>
        </>
      ) : <p className="fs-fine fs-noprint">هنوز کسی در طومار نیست. نخست یکی از بزرگ‌ترین‌ها را بنویس، بعد فرزندانش را با انتخاب پدر یا مادر.</p>}

      <div className="fs-row fs-noprint">
        <label className="fs-btn2">برگرداندن پرونده<input type="file" accept="application/json,.json" hidden onChange={(e) => { void importFile(e.target.files?.[0]); e.target.value = '' }} /></label>
        {people.length ? (sure
          ? <><button type="button" className="fs-btn2" onClick={wipe}>بله، همه را پاک کن</button><button type="button" className="fs-link" onClick={() => setSure(false)}>نه</button></>
          : <button type="button" className="fs-link" onClick={() => setSure(true)}>پاک کردن همه</button>) : null}
        <span className="fs-fine" role="status">{msg}</span>
      </div>
      <p className="fs-fine fs-noprint"><Link to="/ask-elders">برای نوشتن زندگی بزرگ‌ترها: از خودش بپرس</Link></p>
    </main>
  )
}
