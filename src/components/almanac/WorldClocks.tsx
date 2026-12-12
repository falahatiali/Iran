/* The clocks of ten cities, each from the browser's zone database, with how far each stands from Tehran and a band
 * that shows where in its own day the city is. */
import { useMemo } from 'react'
import { CITIES, type City } from '../../lib/almanac/cities'
import { dayAt, dayShift, hm, isDay, offsetFromTehran, wallIn } from '../../lib/almanac/clock'
import { gregorianText, weekdayName } from '../../lib/almanac/convert'

function Sun() { return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="4.2" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M18.7 5.3l-2.1 2.1M7.4 16.6l-2.1 2.1" /></svg> }
function Moon() { return <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M19.5 14.6A8 8 0 0 1 9.4 4.5a8 8 0 1 0 10.1 10.1z" /></svg> }

const SHIFT = { '-1': 'دیروز', '0': '', '1': 'فردا' } as const

function Card({ city, now }: { city: City; now: Date }) {
  const w = wallIn(city.tz, now)
  const off = offsetFromTehran(city.tz, now)
  const shift = dayShift(city.tz, now)
  const day = isDay(w)
  const d = dayAt(city.tz, now)
  return (
    <li className={`al-city${day ? ' is-day' : ' is-night'}`}>
      <div className="al-city-top">
        <span className="al-city-name">{city.name}<small>{city.country}</small></span>
        <span className="al-city-ico">{day ? <Sun /> : <Moon />}</span>
      </div>
      <p className="al-city-time" dir="ltr">{hm(w)}</p>
      <div className="al-band" aria-hidden="true"><i style={{ insetInlineStart: `${((w.h * 60 + w.mi) / 1440) * 100}%` }} /></div>
      <p className="al-city-date">{shift !== 0 && <b>{SHIFT[String(shift) as '-1' | '1']}، </b>}{weekdayName(d)} {gregorianText(d.g, false)}</p>
      <p className="al-city-off">{off.text}</p>
    </li>
  )
}

export function WorldClocks({ now }: { now: Date }) {
  // the reader's own zone first, when it is none of the cities below
  const own = useMemo<City | null>(() => {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone
    if (!tz || tz === 'Asia/Tehran' || CITIES.some((c) => c.tz === tz)) return null
    return { id: 'own', name: 'ساعت دستگاه تو', country: tz.replace(/_/g, ' '), tz }
  }, [])
  return (
    <section className="al-world" aria-labelledby="al-world-h">
      <div className="al-world-head">
        <div><p className="al-kicker">ساعت جهان</p><h3 id="al-world-h">همین لحظه در شهرهای دیگر</h3></div>
        <p className="al-fine">ساعت تابستانی و زمستانی هر شهر خودکار است.</p>
      </div>
      <ul className="al-cities">
        {own && <Card city={own} now={now} />}
        {CITIES.map((c) => <Card key={c.id} city={c} now={now} />)}
      </ul>
    </section>
  )
}
