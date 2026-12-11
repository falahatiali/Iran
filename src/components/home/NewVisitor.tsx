/* The first visit: the hero (the gift-bearers of the Apadana stairs, the site's live counts), and «سفرت را از کجا آغاز کنیم؟». Server-rendered as is; the
 * first stop is loaded only once a path is chosen. */
import { lazy, Suspense, useEffect, useState } from 'react'
import { choosePath } from '../../lib/home/caravan'
import { PATH_IDS, PATHS, type PathId } from '../../lib/home/caravanPaths'
import { localDay } from '../../lib/home/localDay'
import { count, type GatewayCounts } from '../../lib/home/gateway'
import { trackEvent } from '../../lib/metrics'
import { caravanStore } from './caravanStore'
import { PathIcon } from './PathIcon'

const FirstStop = lazy(() => import('./FirstStop'))

/** the hero's live counts: each a door into its part of the site */
const STATS: readonly [keyof GatewayCounts, string, string][] = [
  ['dynasties', 'دودمان', '/explore'], ['rulers', 'فرمانروا', '/kings'], ['events', 'رویداد', '/timeline'],
  ['dossiers', 'پرونده', '/kings'], ['cities', 'شهر', '/city'], ['names', 'نام', '/name'],
]

export function NewVisitor({ counts }: { counts: GatewayCounts }) {
  const [chosen, setChosen] = useState<PathId | null>(null)
  const [locked, setLocked] = useState(false)
  // a path picked on an earlier visit and left half-way: keep it
  useEffect(() => { const c = caravanStore.get(); if (c.path && !c.firstStop) setChosen(c.path) }, [])
  useEffect(() => caravanStore.subscribe(() => setLocked(!!caravanStore.get().firstStop)), [])

  function choose(id: PathId) {
    if (locked) return
    setChosen(id)
    caravanStore.set(choosePath(caravanStore.get(), id, localDay()))
    trackEvent('journey_start', { path: id })
  }

  return (
    <div className="hm-new" data-testid="home-new">
      <section className="hm-hero" aria-labelledby="hm-title">
        <picture className="hm-hero-photo">
          <source type="image/avif" srcSet="/media/home/apadana-720.avif 720w, /media/home/apadana-1200.avif 1200w" sizes="100vw" />
          <img src="/media/home/apadana-1200.webp" srcSet="/media/home/apadana-720.webp 720w, /media/home/apadana-1200.webp 1200w" sizes="100vw" alt="" fetchPriority="high" decoding="async" width={1200} height={640} />
        </picture>
        <div className="hm-hero-in">
          <p className="hm-hero-kicker">دانشنامهٔ منبع‌دار تاریخ ایران</p>
          <h1 id="hm-title" className="hm-title">پنج هزار سال تاریخ ایران، روزی پنج دقیقه</h1>
          <p className="hm-sub">مسافر کاروانی شو که از شوش راه افتاده است. هر روز یک منزل، یک داستان، یک مُهر.</p>
          <div className="hm-hero-cta">
            <a className="hm-btn" href="#hm-choose" onClick={() => trackEvent('home_section_click', { section: 'hero', to: '#hm-choose' })}>سفرت را آغاز کن</a>
            <a className="hm-btn hm-btn-ghost" href="#road" onClick={() => trackEvent('home_section_click', { section: 'hero', to: '#road' })}>راه شاهی را ببین</a>
          </div>
          <p className="hm-cuneiform" lang="peo" dir="ltr" aria-hidden="true">𐎠𐎭𐎶 𐏐 𐎤𐎢𐎽𐎢𐏁 𐏐 𐎧𐏁𐎠𐎹𐎰𐎡𐎹 𐏐 𐏃𐎧𐎠𐎶𐎴𐎡𐏁𐎡𐎹</p>
          <p className="hm-cuneiform-fa">«من کوروش شاه، هخامنشی» · کتیبهٔ CMa، پاسارگاد</p>
        </div>
        <ul className="hm-stats" aria-label="آنچه در این سایت هست">
          {STATS.map(([key, label, href]) => (
            <li key={key}><a href={href} onClick={() => trackEvent('home_section_click', { section: 'hero', to: href })}><b>{count(counts[key])}</b><span>{label}</span></a></li>
          ))}
        </ul>
        <p className="hm-hero-credit">هدیه‌آوران بر پلکان آپادانا، تخت‌جمشید · عکس: Phillip Maiwald، CC BY-SA 3.0</p>
      </section>

      <section id="hm-choose" className="hm-choose" aria-labelledby="hm-choose-h">
        <p className="hm-kicker">نخستین منزل، همین‌جا و در یک دقیقه</p>
        <h2 id="hm-choose-h" className="hm-h2">سفرت را از کجا آغاز کنیم؟</h2>
        <div className={`hm-paths ${chosen ? 'has-choice' : ''}`}>
          {PATH_IDS.map((id) => {
            const p = PATHS[id]
            return (
              <button key={id} type="button" className={`hm-path ${chosen === id ? 'is-chosen' : ''}`} aria-pressed={chosen === id}
                disabled={locked && chosen !== id} onClick={() => choose(id)} data-path={id}>
                <PathIcon kind={p.icon} />
                <span className="hm-path-title">{p.title}</span>
                <span className="hm-path-tag">{p.tagline}</span>
              </button>
            )
          })}
        </div>
      </section>

      {chosen && (
        <Suspense fallback={<div className="hm-stop-wait" aria-busy="true" />}>
          <FirstStop key={chosen} path={chosen} />
        </Suspense>
      )}
    </div>
  )
}
