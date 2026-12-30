/* «چهار گوشهٔ من»: the reader picks the home town of each of their four grandparents (any may stay empty) and gets a
 * page and a picture of the four places. Nothing is stored on the server: the picks travel in the link's code.
 * The model is lib/corners/model.ts; steps go to the step log as `corners`. */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { loadCityIndex } from '../../lib/city/indexClient'
import type { CityIndexRow } from '../../lib/city/search'
import { countWord, decodeCorners, encodeCorners, placeOf, SLOT_COUNT, SLOTS, type Picks, type Place } from '../../lib/corners/model'
import { step } from '../../lib/share/steps'
import { CitySlot, type Catalog } from './CitySlot'
import './corners.css'

function catalogOf(rows: readonly CityIndexRow[]): Catalog {
  const withCoords = rows.filter((r) => placeOf(r))
  return { rows: withCoords, bySlug: new Map(withCoords.map((r) => [r[0], placeOf(r)!])) }
}

export function CornersPage({ edit }: { edit?: string }) {
  const [picks, setPicks] = useState<(Place | null)[]>(() => Array<Place | null>(SLOT_COUNT).fill(null))
  const [catalog, setCatalog] = useState<Catalog | null>(null)
  const [failed, setFailed] = useState(false)
  const touched = useRef(false)

  const load = useCallback(() => {
    if (catalog) return
    loadCityIndex().then((rows) => setCatalog(catalogOf(rows)), () => setFailed(true))
  }, [catalog])

  useEffect(() => { step('corners', 'open', { edit: !!edit }); if (edit) load() }, []) // eslint-disable-line react-hooks/exhaustive-deps

  // a link to change an earlier pick: fill the slots once the towns have arrived
  const filled = useRef(false)
  useEffect(() => {
    if (!edit || !catalog || filled.current) return
    filled.current = true
    const byId = new Map([...catalog.bySlug.values()].map((p) => [p.id, p]))
    const old = decodeCorners(edit, (id) => byId.has(id))
    if (old) setPicks(old.map((id) => (id === null ? null : byId.get(id)!)))
  }, [edit, catalog])

  const pick = (slot: number, place: Place | null) => {
    if (place && !touched.current) { touched.current = true; step('corners', 'first-town', { slot, province: place.province ?? 'none' }) }
    setPicks((all) => all.map((p, i) => (i === slot ? place : p)))
  }

  const count = picks.filter(Boolean).length
  const code = count ? encodeCorners(picks.map((p) => p?.id ?? null) as unknown as Picks) : null

  return (
    <div className="cn-root">
      <header className="cn-hero">
        <p className="cn-kicker">چهار گوشهٔ من</p>
        <h1>پدربزرگ‌ها و مادربزرگ‌هایت از کجا آمده‌اند؟</h1>
        <p>برای هر کدام شهر یا روستایی را که از آن آمده‌اند بنویس. بعد چهار رشته روی نقشهٔ ایران به یک گره می‌رسند و چند چیز دربارهٔ هر جا می‌بینی. هر کدام را که نمی‌دانی، خالی بگذار.</p>
      </header>

      <form className="cn-form" onSubmit={(e) => e.preventDefault()} aria-label="زادگاه چهار پدربزرگ و مادربزرگ">
        {SLOTS.map((s, i) => (
          <CitySlot key={s.key} label={s.label} number={i + 1} value={picks[i]} catalog={catalog} onOpen={load} onPick={(p) => pick(i, p)} />
        ))}
        {failed && <p className="cn-note" role="alert">فهرست شهرها بارگیری نشد؛ صفحه را دوباره باز کن.</p>}
        <div className="cn-make">
          {code
            ? <Link to="/corners/r/$code" params={{ code }} className="cn-cta" onClick={() => step('corners', 'made', { towns: count, provinces: new Set(picks.map((p) => p?.province).filter(Boolean)).size })}>نقشهٔ چهار گوشه‌ام را بساز</Link>
            : <button type="button" className="cn-cta" disabled>نقشهٔ چهار گوشه‌ام را بساز</button>}
          <p className="cn-hint">{count ? `${countWord(count)} جا انتخاب شده. می‌توانی بقیه را هم بنویسی.` : 'دست‌کم یک شهر یا روستا را بنویس.'}</p>
        </div>
      </form>

      <section className="cn-about">
        <h2>این تصویر چه می‌گوید؟</h2>
        <p>فقط جاها را نشان می‌دهد: هر جا روی نقشه، چند عدد (استان‌ها، فاصلهٔ هوایی) و چند خط از داده‌های ثبت‌شدهٔ همین سایت دربارهٔ آن شهر. سند تبار نیست و چیزی را دربارهٔ خانوادهٔ تو ثابت نمی‌کند. نام کسی را نمی‌پرسیم و چیزی از تو روی سایت ذخیره نمی‌شود؛ همهٔ انتخاب‌هایت فقط در نشانی همان صفحه‌ای است که برای دوستانت می‌فرستی.</p>
      </section>
    </div>
  )
}
