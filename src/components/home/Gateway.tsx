/* What follows the road on the home page, server-rendered from the gateway (server/homeApi): the lens the site
 * reads history through, today's leaf beside the daily doors, the library's shelf, one door to discover a day, every
 * other room of the site with its own count, the guided journeys and the turning points (./Discovery). Every number is counted from the data. */
import type { CSSProperties } from 'react'
import { fa, year } from '../../lib/format'
import { count, type Gateway as GatewayData, type GatewayLink } from '../../lib/home/gateway'
import { trackEvent } from '../../lib/metrics'
import { sitePage } from '../../lib/sitePages'
import { Discover, DiscoveryBoot, Moments, Shelf } from './Discovery'
import { Road } from './Road'
import { TodayLeaf } from './TodayLeaf'

const click = (section: string, to: string) => () => trackEvent('home_section_click', { section, to })

function SectionHead({ id, kicker, title, more }: { id: string; kicker: string; title: string; more?: { href: string; label: string; section: string } }) {
  return (
    <div className="gw-head">
      <div>
        <p className="gw-kicker">{kicker}</p>
        <h2 id={id} className="gw-h2">{title}</h2>
      </div>
      {more && <a className="gw-more" href={more.href} onClick={click(more.section, more.href)}>{more.label}</a>}
    </div>
  )
}

/** the site's lens, said once and plainly: a question the reader can carry down the road */
function Lens() {
  return (
    <section className="gw-lens" aria-labelledby="gw-lens-h">
      <picture className="gw-lens-photo">
        <source srcSet="/media/cyrus-cylinder-daderot-cc0.avif" type="image/avif" />
        <img src="/media/cyrus-cylinder-daderot-cc0.jpg" alt="استوانهٔ کوروش در موزهٔ بریتانیا" loading="lazy" decoding="async" width={1200} height={800} />
      </picture>
      <div className="gw-lens-text">
        <p className="gw-kicker">عینک ما</p>
        <h2 id="gw-lens-h" className="gw-h2">تاریخ ایران از چشم آزادی و مالکیت</h2>
        <p>ما تاریخ را با یک پرسش می‌خوانیم: در هر دوره، خانه و زمین و دسترنج مردم چقدر در امان بود؟ به باور ما آزادی از همین‌جا آغاز می‌شود.</p>
        <p>در هر صفحه سه چیز را جدا از هم می‌بینی: شواهد تاریخی، تفسیر ما، و معنای امروزی. داوری با توست.</p>
        <div className="gw-lens-links">
          <a className="hm-btn" href="/property" onClick={click('lens', '/property')}>{sitePage('property').fa.label}</a>
          <a className="hm-btn hm-btn-ghost" href="/cylinder" onClick={click('lens', '/cylinder')}>{sitePage('cylinder').fa.label}</a>
        </div>
        <span className="gw-credit">عکس: Daderot، CC0</span>
      </div>
    </section>
  )
}

function Shortcut({ href, k }: { href: string; k: string }) {
  const p = sitePage(k).fa
  return (
    <a className="gw-card gw-short" href={href} onClick={click('today', href)}>
      <span className="gw-short-title">{p.label}</span>
      <span className="gw-short-sub">{p.sub}</span>
    </a>
  )
}

function Today({ g }: { g: GatewayData }) {
  return (
    <section className="gw-sec" aria-labelledby="gw-today-h">
      <SectionHead id="gw-today-h" kicker="هر روز یک برگ تازه" title="امروز در این سایت" more={{ href: '/today', label: sitePage('today').fa.label, section: 'today' }} />
      <div className="gw-today">
        <TodayLeaf />
        <section className="gw-card gw-events" aria-labelledby="gw-ev-h">
          <p className="gw-kicker" id="gw-ev-h">نقطه‌های عطف، از {count(g.counts.events)} رویداد</p>
          <ol>
            {g.events.map((e) => (
              <li key={e.id}>
                <a href={`/timeline?ev=${encodeURIComponent(e.id)}`} onClick={click('events', '/timeline')}>
                  <span className="gw-ev-year">{year(e.year)}</span>
                  <span className="gw-ev-title">{e.title}</span>
                  <span className="gw-ev-dyn">{e.dynasty}</span>
                </a>
              </li>
            ))}
          </ol>
          <a className="gw-more" href="/timeline" onClick={click('events', '/timeline')}>{sitePage('timeline').fa.label}</a>
        </section>
        <div className="gw-shorts">
          <Shortcut href="/chistan" k="chistan" />
          <Shortcut href="/passport" k="passport" />
          <Shortcut href="/birthday" k="birthday" />
        </div>
      </div>
    </section>
  )
}

interface Room { key: string; count?: string; links?: GatewayLink[]; accent: string }

function Rooms({ g }: { g: GatewayData }) {
  const c = g.counts
  const rooms: Room[] = [
    { key: 'shahnameh', accent: '#2ec4b6', count: `${count(c.stories)} داستان`, links: g.stories.slice(0, 4) },
    { key: 'library', accent: '#b9a7ff', count: `${count(c.books)} کتاب`, links: g.books.slice(0, 4) },
    { key: 'kings', accent: '#d9b45a', count: `${count(c.rulers)} فرمانروا · ${count(c.dossiers)} پرونده` },
    { key: 'timeline', accent: '#c8402a', count: `${count(c.events)} رویداد` },
    { key: 'civilizations', accent: '#8fbf6a', count: `${count(c.civilizations)} تمدن`, links: g.civilizations },
    { key: 'festivals', accent: '#ffb35c', count: `${count(c.festivals)} جشن`, links: g.festivals },
    { key: 'name', accent: '#e8c766', count: `${count(c.names)} نام`, links: g.names.slice(0, 5) },
    { key: 'cities', accent: '#62c6ff', count: `${count(c.cities)} شهر`, links: g.cities.slice(0, 5) },
    { key: 'provinces', accent: '#4fd1c5', count: `${count(c.provinces)} استان` },
    { key: 'cylinder', accent: '#d9b45a' },
    { key: 'archives', accent: '#c9962c' },
    { key: 'journeys', accent: '#2ec4b6', count: `${count(g.journeys.length)} سفر` },
  ]
  return (
    <section className="gw-sec" id="hm-all" aria-labelledby="gw-rooms-h">
      <SectionHead id="gw-rooms-h" kicker="بیرون از راه شاهی" title="تالارهای دیگر سایت" more={{ href: '/explore', label: 'کاوش در همه', section: 'rooms' }} />
      <ul className="gw-rooms">
        {rooms.map((r) => {
          const p = sitePage(r.key).fa
          return (
            <li key={r.key} className="gw-room" style={{ '--c': r.accent } as CSSProperties}>
              <a className="gw-room-main" href={p.path} onClick={click('rooms', p.path)}>
                <span className="gw-room-title">{p.label}</span>
                {r.count && <span className="gw-room-count">{r.count}</span>}
                <span className="gw-room-sub">{p.sub}</span>
              </a>
              {r.links && r.links.length > 0 && (
                <ul className="gw-chips">
                  {r.links.map((l) => <li key={l.href}><a href={l.href} onClick={click('rooms', l.href)}>{l.title}</a></li>)}
                </ul>
              )}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

function Journeys({ g }: { g: GatewayData }) {
  return (
    <section className="gw-sec" aria-labelledby="gw-start-h">
      <SectionHead id="gw-start-h" kicker="راه کوتاه می‌خواهی؟" title="سفرهای گام‌به‌گام" more={{ href: '/start', label: sitePage('start').fa.label, section: 'start' }} />
      <ul className="gw-journeys">
        {g.journeys.map((j) => (
          <li key={j.slug} style={{ '--c': j.accent } as CSSProperties}>
            <a href={`/journeys#${j.slug}`} onClick={click('journey', `/journeys#${j.slug}`)}>
              <span className="gw-j-count">{fa(j.steps)} {j.unit}</span>
              <span className="gw-j-title">{j.title}</span>
              <span className="gw-j-pitch">{j.pitch}</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Gateway({ g }: { g: GatewayData }) {
  return (
    <div className="gw" data-testid="home-gateway">
      <Road stops={g.road} />
      <Lens />
      <Today g={g} />
      <DiscoveryBoot />
      <Shelf books={g.shelf} />
      <Discover />
      <Rooms g={g} />
      <Journeys g={g} />
      <Moments />
    </div>
  )
}
