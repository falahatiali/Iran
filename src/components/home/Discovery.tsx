/* Three blocks that help a reader meet the rest of the site (lib/home/discovery): «قفسهٔ کتاب» (the library's ready
 * books, standing on a shelf), «امروز این را کشف کن» (one door of the site a day, and «یکی دیگر» for the next) and
 * «روزهای سرنوشت» (two turning points that are always there and three that change every day). All of it is in the
 * server's HTML; which cards show is decided in the browser by a mark on <html>. */
import { useEffect, type CSSProperties } from 'react'
import { DISCOVERY_BOOT_SCRIPT, DOOR_ATTR, DOORS, PINNED_MOMENTS, ROTATING_MOMENTS, discoveryCss, markDay, type Moment } from '../../lib/home/discovery'
import { count, type GatewayBook } from '../../lib/home/gateway'
import { trackEvent } from '../../lib/metrics'

const click = (section: string, to: string) => () => trackEvent('home_section_click', { section, to })

/** the day's mark: an inline script before the first paint, and again after hydration for an in-site arrival */
export function DiscoveryBoot() {
  useEffect(() => markDay(document.documentElement), [])
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: discoveryCss() }} />
      <script dangerouslySetInnerHTML={{ __html: DISCOVERY_BOOT_SCRIPT }} />
    </>
  )
}

export function Shelf({ books }: { books: readonly GatewayBook[] }) {
  if (!books.length) return null
  return (
    <section className="sh" aria-labelledby="sh-h" data-testid="home-shelf">
      <div className="sh-text">
        <p className="gw-kicker">کتابخانهٔ ادبیات</p>
        <h2 id="sh-h" className="gw-h2">یک کتاب از قفسه بردار</h2>
        <p>{count(books.length)} کتاب بزرگ ادب پارسی، با متن کامل و معنی. روی هر کتاب بزن تا گشوده شود.</p>
        <a className="hm-btn" href="/library" onClick={click('shelf', '/library')}>به کتابخانه برو</a>
      </div>
      <ul className="sh-row">
        {books.map((b, i) => (
          <li key={b.href} style={{ '--i': i } as CSSProperties}>
            <a href={b.href} onClick={click('shelf', b.href)}>
              <picture>
                <source srcSet={`/media/home/shelf/${b.cover}.avif`} type="image/avif" />
                <img src={`/media/home/shelf/${b.cover}.webp`} alt="" loading="lazy" decoding="async" width={300} height={400} />
              </picture>
              <span className="sh-title">{b.title}</span>
              <span className="sh-author">{b.author}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="sh-board" aria-hidden="true" />
    </section>
  )
}

/** the eight-pointed star of Iranian tilework */
function Star() {
  return (
    <svg className="dv-star" viewBox="0 0 100 100" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="2.5">
        <rect x="20" y="20" width="60" height="60" /><rect x="20" y="20" width="60" height="60" transform="rotate(45 50 50)" />
        <circle cx="50" cy="50" r="14" />
      </g>
      <circle cx="50" cy="50" r="5" fill="currentColor" />
    </svg>
  )
}

export function Discover() {
  function another() {
    const root = document.documentElement
    const next = (Number(root.getAttribute(DOOR_ATTR) ?? 0) + 1) % DOORS.length
    root.setAttribute(DOOR_ATTR, String(next))
    trackEvent('home_section_click', { section: 'discover', to: 'another' })
  }
  return (
    <section className="dv" aria-labelledby="dv-h" data-testid="home-discover">
      <Star />
      <div className="dv-body">
        <p className="gw-kicker" id="dv-h">امروز این را کشف کن</p>
        <ul className="dv-list" aria-live="polite">
          {DOORS.map((d, i) => (
            <li key={d.href} data-door={i}>
              <h2 className="dv-title">{d.title}</h2>
              <p className="dv-line">{d.line}</p>
              <a className="hm-btn" href={d.href} onClick={click('discover', d.href)}>{d.go}</a>
            </li>
          ))}
        </ul>
      </div>
      <button type="button" className="dv-next" onClick={another}>یکی دیگر نشانم بده</button>
    </section>
  )
}

function Tulip() {
  return (
    <svg className="mo-tulip" viewBox="0 0 64 96" aria-hidden="true">
      <path d="M32 92C31 74 30 62 32 50" stroke="#2f6b3a" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M31 72C20 66 14 58 12 48 22 52 28 60 31 72Z" fill="#2f6b3a" />
      <path d="M32 52C18 50 10 38 12 20 18 26 22 28 26 26 27 16 29 10 32 4 35 10 37 16 38 26 42 28 46 26 52 20 54 38 46 50 32 52Z" fill="#d4203a" />
      <path d="M32 52C27 44 26 34 32 18 38 34 37 44 32 52Z" fill="#14010a" opacity=".5" />
    </svg>
  )
}

function MomentCard({ m, rot }: { m: Moment; rot?: number }) {
  return (
    <li className={`mo-card${m.tone ? ` is-${m.tone}` : ''}${m.img ? '' : ' no-photo'}`} data-rot={rot} data-moment={m.id}>
      <a href={m.href} onClick={click('moments', m.href)}>
        <span className="mo-arch">
          {m.img ? (
            <picture>
              <source srcSet={`/media/home/moments/${m.img}.avif`} type="image/avif" />
              <img src={`/media/home/moments/${m.img}.webp`} alt={m.alt ?? ''} loading="lazy" decoding="async" width={560} height={420} />
            </picture>
          ) : m.tone === 'memorial' ? <Tulip /> : <span className="mo-mark" aria-hidden="true">{m.mark}</span>}
        </span>
        <span className="mo-when">{m.when}</span>
        <span className="mo-title">{m.title}</span>
        <span className="mo-line">{m.line}</span>
        <span className="mo-go">{m.tone === 'memorial' ? 'یادنامه را ببین' : 'بخوان'}</span>
        {m.credit && <span className="mo-credit">عکس: {m.credit}</span>}
      </a>
    </li>
  )
}

export function Moments() {
  return (
    <section className="gw-sec mo" aria-labelledby="mo-h" data-testid="home-moments">
      <div className="gw-head">
        <div>
          <p className="gw-kicker">دو رویداد همیشه اینجاست، سه رویداد هر روز تازه می‌شود</p>
          <h2 id="mo-h" className="gw-h2">روزهای سرنوشت</h2>
        </div>
        <a className="gw-more" href="/explore#ex-events" onClick={click('moments', '/explore')}>همهٔ رویدادها</a>
      </div>
      <ul className="mo-list">
        {PINNED_MOMENTS.map((m) => <MomentCard key={m.id} m={m} />)}
        {ROTATING_MOMENTS.map((m, i) => <MomentCard key={m.id} m={m} rot={i} />)}
      </ul>
    </section>
  )
}
