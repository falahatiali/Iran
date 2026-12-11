/* «همهٔ سایت در یک نگاه»: the part of the home page every reader gets, server-rendered from the gateway
 * (server/homeApi): the river of dynasties, ways to start, picked dossiers beside today's leaf, every room of the
 * site with its own count and samples, and the photo rows. Every number is counted from the data; every photo is
 * credited where it is shown. */
import type { CSSProperties } from 'react'
import { fa, range, year } from '../../lib/format'
import { count, type Gateway as GatewayData, type GatewayCard, type GatewayLink, type GatewayPhoto } from '../../lib/home/gateway'
import { trackEvent } from '../../lib/metrics'
import { sitePage } from '../../lib/sitePages'
import { TodayLeaf } from './TodayLeaf'

const click = (section: string, to: string) => () => trackEvent('home_section_click', { section, to })

function Photo({ p, sizes }: { p: GatewayPhoto; sizes?: string }) {
  return <img src={p.src} alt={p.alt} loading="lazy" decoding="async" sizes={sizes} width={500} height={375} />
}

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

function DynastyRiver({ g }: { g: GatewayData }) {
  return (
    <section className="gw-sec gw-river" aria-labelledby="gw-river-h">
      <SectionHead id="gw-river-h" kicker={`${count(g.counts.dynasties)} دودمان، به ترتیب زمان`} title="رود دودمان‌ها" more={{ href: '/explore', label: 'همه با فرمانروایانشان', section: 'river' }} />
      <ol className="gw-river-list">
        {g.dynasties.map((d, i) => (
          <li key={d.slug} style={{ '--c': d.accent } as CSSProperties}>
            <a href={`/dynasty/${d.slug}`} onClick={click('river', `/dynasty/${d.slug}`)}>
              <span className="gw-river-n">{fa(i + 1)}</span>
              <span className="gw-river-name">{d.name}</span>
              <span className="gw-river-years">{range(d.start, d.end)}</span>
              {d.rulers > 0 && <span className="gw-river-rulers">{fa(d.rulers)} فرمانروا</span>}
            </a>
          </li>
        ))}
      </ol>
    </section>
  )
}

function Journeys({ g }: { g: GatewayData }) {
  return (
    <section className="gw-sec" aria-labelledby="gw-start-h">
      <SectionHead id="gw-start-h" kicker="تازه رسیده‌ای؟" title="از اینجا شروع کن" more={{ href: '/start', label: sitePage('start').fa.label, section: 'start' }} />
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

function Mosaic({ g }: { g: GatewayData }) {
  return (
    <section className="gw-sec gw-mosaic-sec" aria-labelledby="gw-mosaic-h">
      <SectionHead id="gw-mosaic-h" kicker={`${count(g.counts.dossiers)} پروندهٔ فرمانروا، با نقشه و منبع`} title="پرونده‌های برگزیده، از هر دودمان یکی" more={{ href: '/kings', label: 'همهٔ فرمانروایان', section: 'mosaic' }} />
      <ul className="gw-mosaic">
        {g.dossiers.map((d) => (
          <li key={d.slug}>
            <a href={`/king/${d.slug}`} onClick={click('mosaic', `/king/${d.slug}`)}>
              <Photo p={d.photo} />
              <span className="gw-m-text">
                <span className="gw-m-dyn">{d.dynasty}</span>
                <span className="gw-m-name">{d.name}</span>
                <span className="gw-m-reign">{d.reign}</span>
              </span>
            </a>
            <span className="gw-credit">عکس: {d.photo.credit}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

function Aside({ g }: { g: GatewayData }) {
  return (
    <aside className="gw-aside" aria-label="امروز و راه‌های کوتاه">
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
      <Shortcut href="/chistan" k="chistan" />
      <Shortcut href="/passport" k="passport" />
      <Shortcut href="/birthday" k="birthday" />
    </aside>
  )
}

function Shortcut({ href, k }: { href: string; k: string }) {
  const p = sitePage(k).fa
  return (
    <a className="gw-card gw-short" href={href} onClick={click('aside', href)}>
      <span className="gw-short-title">{p.label}</span>
      <span className="gw-short-sub">{p.sub}</span>
    </a>
  )
}

interface Room { key: string; count?: string; links?: GatewayLink[]; accent: string }

function Rooms({ g }: { g: GatewayData }) {
  const c = g.counts
  const rooms: Room[] = [
    { key: 'kings', accent: '#d9b45a', count: `${count(c.dynasties)} دودمان · ${count(c.rulers)} فرمانروا`, links: g.dynasties.filter((d) => d.rulers >= 8).slice(0, 4).map((d) => ({ href: `/dynasty/${d.slug}`, title: d.name })) },
    { key: 'timeline', accent: '#c8402a', count: `${count(c.events)} رویداد`, links: g.events.slice(0, 3).map((e) => ({ href: `/timeline?ev=${encodeURIComponent(e.id)}`, title: e.title })) },
    { key: 'civilizations', accent: '#8fbf6a', count: `${count(c.civilizations)} تمدن`, links: g.civilizations.slice(0, 4) },
    { key: 'festivals', accent: '#ffb35c', count: `${count(c.festivals)} جشن`, links: g.festivals },
    { key: 'shahnameh', accent: '#2ec4b6', count: `${count(c.stories)} داستان`, links: g.stories.slice(0, 4) },
    { key: 'library', accent: '#b9a7ff', count: `${count(c.books)} کتاب`, links: g.books.slice(0, 4) },
    { key: 'name', accent: '#e8c766', count: `${count(c.names)} نام`, links: g.names.slice(0, 5) },
    { key: 'cities', accent: '#62c6ff', count: `${count(c.cities)} شهر`, links: g.cities.slice(0, 5) },
    { key: 'provinces', accent: '#4fd1c5', count: `${count(c.provinces)} استان` },
    { key: 'cylinder', accent: '#d9b45a' },
    { key: 'today', accent: '#c8402a' },
    { key: 'journeys', accent: '#2ec4b6', count: `${count(g.journeys.length)} سفر` },
  ]
  return (
    <section className="gw-sec" id="hm-all" aria-labelledby="gw-rooms-h">
      <SectionHead id="gw-rooms-h" kicker="هر بخش با شمار خودش" title="همهٔ سایت در یک نگاه" more={{ href: '/explore', label: 'کاوش در همه', section: 'rooms' }} />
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

function PhotoRow({ id, kicker, title, more, cards, section }: { id: string; kicker: string; title: string; more: { href: string; label: string }; cards: GatewayCard[]; section: string }) {
  return (
    <section className="gw-sec" aria-labelledby={id}>
      <SectionHead id={id} kicker={kicker} title={title} more={{ ...more, section }} />
      <ul className="gw-photos">
        {cards.map((c) => (
          <li key={c.href}>
            <a href={c.href} onClick={click(section, c.href)}>
              {c.photo && <Photo p={c.photo} />}
              <span className="gw-p-title">{c.title}</span>
              <span className="gw-p-sub">{c.sub}</span>
            </a>
            {c.photo && <span className="gw-credit">عکس: {c.photo.credit}</span>}
          </li>
        ))}
      </ul>
    </section>
  )
}

export function Gateway({ g }: { g: GatewayData }) {
  return (
    <div className="gw" data-testid="home-gateway">
      <DynastyRiver g={g} />
      <div className="gw-main">
        <Mosaic g={g} />
        <Aside g={g} />
      </div>
      <Rooms g={g} />
      <div className="gw-pair">
        <PhotoRow id="gw-civ-h" section="civ" kicker="پیش از دودمان‌ها" title={sitePage('civilizations').fa.label} more={{ href: '/civilizations', label: `هر ${count(g.counts.civilizations)} تمدن` }} cards={g.civilizations} />
        <PhotoRow id="gw-fest-h" section="festivals" kicker="گاه‌شمار شادی" title={sitePage('festivals').fa.label} more={{ href: '/festivals', label: `هر ${count(g.counts.festivals)} جشن` }} cards={g.festivals} />
      </div>
      <Journeys g={g} />
    </div>
  )
}
