/* «راه شاهی»: the spine of the home page. Every dynasty of the site in the order of time, as one road: the great
 * ones are stations, the smaller ones are named between them. Server-rendered from the gateway, the same for every
 * reader; after hydration the reader's own reading log marks the stations already seen and points at the next one
 * (lib/home/road). The log lives in this browser and follows a signed-in reader through the account. */
import { Fragment, type CSSProperties } from 'react'
import { eraNames, fa, range } from '../../lib/format'
import { count } from '../../lib/home/gateway'
import { FIRST_STATION, roadLegs, roadProgress, stopHref, type RoadLeg, type RoadProgress, type RoadStop } from '../../lib/home/road'
import { trackEvent } from '../../lib/metrics'
import { EMPTY_READING, type ReadingState } from '../../lib/progress/reading'
import { useProgress } from '../../lib/progress/useProgress'
import { useSession } from '../comments/session'

const click = (to: string) => () => trackEvent('home_section_click', { section: 'road', to })

/** the photo of the station a first-time reader is sent to (the others get theirs as their pages are rewritten) */
const GATE = { src: '/media/persepolis/gate-640.webp', wide: '/media/persepolis/gate-1200.webp', alt: 'دروازهٔ ملل در تخت‌جمشید', credit: 'Skot، CC BY-SA 4.0' }

function Guide({ stops, p }: { stops: readonly RoadStop[]; p: RoadProgress | null }) {
  const session = useSession()
  const first = stops.find((s) => s.slug === FIRST_STATION) ?? stops[0]
  const fresh = !p || p.fresh
  const target = fresh ? first : p.next
  return (
    <div className="rd-guide" data-testid="road-guide" data-fresh={fresh || undefined}>
      <div className="rd-guide-text">
        {fresh ? (
          <>
            <p className="rd-guide-k">نمی‌دانی از کجا آغاز کنی؟</p>
            <p className="rd-guide-t">از منزل {first.name}؛ پربارترین منزل راه.</p>
          </>
        ) : target ? (
          <>
            <p className="rd-guide-k">{fa(p.done)} منزل از {fa(p.total)} منزل بزرگ را دیده‌ای</p>
            <p className="rd-guide-t">منزل بعدی تو: {target.name}</p>
          </>
        ) : (
          <>
            <p className="rd-guide-k">هر {fa(p.total)} منزل بزرگ را دیده‌ای</p>
            <p className="rd-guide-t">راه را تا پایان آمده‌ای. منزل‌های میان‌راه هنوز مانده‌اند.</p>
          </>
        )}
        {p && !fresh && (
          <div className="rd-bar" role="progressbar" aria-label="پیشرفت در راه شاهی" aria-valuemin={0} aria-valuemax={p.total} aria-valuenow={p.done} aria-valuetext={`${fa(p.done)} منزل از ${fa(p.total)}`}>
            <span style={{ transform: `scaleX(${p.done / p.total})` }} />
          </div>
        )}
        <p className="rd-guide-note">
          {/* p is null until the browser's log is read, so the server's HTML and the first render agree */}
          {p && session.loaded && session.me ? 'راهت در حساب تو می‌ماند و روی هر دستگاهی ادامه دارد.' : <>راهت در همین مرورگر می‌ماند. با <a href="/account/login">ورود به حساب</a> روی هر دستگاهی ادامه دارد.</>}
        </p>
      </div>
      {target && (
        <a className="hm-btn rd-guide-go" href={stopHref(target.slug)} onClick={() => trackEvent('continue_click', { to: stopHref(target.slug), path: 'road' })}>
          {fresh ? `ورود به منزل ${target.name}` : `ادامهٔ راه: ${target.name}`}
        </a>
      )}
    </div>
  )
}

function Station({ s, n, seen, next }: { s: RoadStop; n: number; seen: boolean; next: boolean }) {
  // stations alternate sides of the road on wide screens
  const side = n % 2 ? 'a' : 'b'
  const href = stopHref(s.slug)
  const gate = s.slug === FIRST_STATION
  return (
    <li className={`rd-st ${gate ? 'has-photo' : ''}`} data-slug={s.slug} data-side={side} data-seen={seen || undefined} data-next={next || undefined} style={{ '--c': s.accent } as CSSProperties}>
      <span className="rd-seal" aria-hidden="true">{seen ? <svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" /></svg> : fa(n)}</span>
      <article className="rd-card">
        {gate && (
          <a className="rd-photo" href={href} onClick={click(href)} tabIndex={-1} aria-hidden="true">
            <img src={GATE.src} srcSet={`${GATE.src} 640w, ${GATE.wide} 1200w`} sizes="(min-width: 900px) 34rem, 92vw" alt="" loading="lazy" decoding="async" width={640} height={427} />
          </a>
        )}
        <div className="rd-body">
          <p className="rd-when">
            <span>منزل {fa(n)}</span><span>{range(s.start, s.end)}</span>
            {next && <span className="rd-here">منزل بعدی تو</span>}
            {seen && <span className="rd-done">دیده‌ای</span>}
          </p>
          <h4 className="rd-name"><a href={href} onClick={click(href)}>{s.name}</a></h4>
          <p className="rd-line">{s.line}</p>
          <p className="rd-meta">
            {s.rulers > 0 && <span>{fa(s.rulers)} فرمانروا</span>}
            <span>پایتخت: {s.capital}</span>
          </p>
          {s.kings.length > 0 && (
            <ul className="rd-kings" aria-label={`پرونده‌های ${s.name}`}>
              {s.kings.slice(0, 3).map((k) => <li key={k.href}><a href={k.href} onClick={click(k.href)}>{k.title}</a></li>)}
              {s.kings.length > 3 && <li className="rd-more-kings">و {fa(s.kings.length - 3)} پروندهٔ دیگر</li>}
            </ul>
          )}
          <a className="rd-enter" href={href} onClick={click(href)} aria-label={`ورود به منزل ${s.name}`}>ورود به منزل</a>
          {gate && <span className="rd-credit">عکس: {GATE.alt}، {GATE.credit}</span>}
        </div>
      </article>
      <span className="rd-ghost" aria-hidden="true">{s.name}<small>{range(s.start, s.end)}</small></span>
    </li>
  )
}

function Between({ stops, seen }: { stops: RoadStop[]; seen: Set<string> | null }) {
  return (
    <li className="rd-between">
      <span className="rd-dot" aria-hidden="true" />
      <p className="rd-between-k">میان‌راه</p>
      <ul>
        {stops.map((s) => (
          <li key={s.slug} data-seen={seen?.has(s.slug) || undefined}>
            <a href={stopHref(s.slug)} onClick={click(stopHref(s.slug))}><b>{s.name}</b><span>{range(s.start, s.end)}</span></a>
          </li>
        ))}
      </ul>
    </li>
  )
}

function Leg({ leg, numbers, p }: { leg: RoadLeg; numbers: Map<string, number>; p: RoadProgress | null }) {
  // great stations one by one; the smaller stops between two of them as one group
  const rows: (RoadStop | RoadStop[])[] = []
  for (const s of leg.stops) {
    const last = rows.at(-1)
    if (s.great) rows.push(s)
    else if (Array.isArray(last)) last.push(s)
    else rows.push([s])
  }
  const from = leg.stops[0].start
  const to = leg.stops.reduce<number | null>((m, s) => (m === null || s.end === null ? null : Math.max(m, s.end)), leg.stops[0].end)
  return (
    <section className="rd-leg" aria-labelledby={`rd-era-${leg.era}`}>
      <h3 id={`rd-era-${leg.era}`} className="rd-era"><span>{leg.name}</span><small>{range(from, to)}</small></h3>
      <ol className="rd-list">
        {rows.map((r) => Array.isArray(r)
          ? <Between key={r[0].slug} stops={r} seen={p?.seen ?? null} />
          : <Station key={r.slug} s={r} n={numbers.get(r.slug)!} seen={!!p?.seen.has(r.slug)} next={!!p && !p.fresh && p.next?.slug === r.slug} />)}
      </ol>
    </section>
  )
}

export function Road({ stops }: { stops: RoadStop[] }) {
  const [reading] = useProgress<ReadingState>('reading', EMPTY_READING)
  // null until the browser's log is read: the first render is the server's
  const p = reading ? roadProgress(stops, reading.seen) : null
  const legs = roadLegs(stops, eraNames)
  const numbers = new Map(stops.filter((s) => s.great).map((s, i) => [s.slug, i + 1]))
  return (
    <section id="road" className="rd" aria-labelledby="rd-h" data-testid="home-road">
      <header className="rd-head">
        <p className="hm-kicker">راه شاهی</p>
        <h2 id="rd-h" className="rd-h2">از ایلام تا امروز، منزل به منزل</h2>
        <p className="rd-lead">هر {count(stops.length)} دودمان ایران به ترتیب زمان، بر یک راه. {fa(numbers.size)} منزل بزرگ دارد و منزل‌های کوچک‌تر میان آنهاست. از هر جا خواستی وارد شو؛ راه گم نمی‌شود.</p>
        <Guide stops={stops} p={p} />
        <nav className="rd-eras" aria-label="دوران‌های راه">
          {legs.map((l) => <a key={l.era} href={`#rd-era-${l.era}`}>{l.name}</a>)}
        </nav>
      </header>
      <div className="rd-road">
        {legs.map((l) => <Fragment key={l.era}><Leg leg={l} numbers={numbers} p={p} /></Fragment>)}
      </div>
      <p className="rd-end"><a className="hm-link" href="/timeline" onClick={click('/timeline')}>همین راه در گاه‌شمار سراسری، با همهٔ رویدادها</a></p>
    </section>
  )
}
