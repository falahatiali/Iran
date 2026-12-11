/* The first visit: the hero with the caravan's road and the site's live counts, and «سفرت را از کجا آغاز کنیم؟». Server-rendered as is; the
 * first stop is loaded only once a path is chosen. */
import { lazy, Suspense, useEffect, useState } from 'react'
import { choosePath } from '../../lib/home/caravan'
import { PATH_IDS, PATHS, type PathId } from '../../lib/home/caravanPaths'
import { localDay } from '../../lib/home/localDay'
import { fa } from '../../lib/format'
import type { GatewayCounts } from '../../lib/home/gateway'
import { trackEvent } from '../../lib/metrics'
import { CaravanRoute } from './CaravanRoute'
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
        <div className="hm-hero-in">
          <div className="hm-hero-text">
            <p className="hm-hero-kicker">دانشنامهٔ منبع‌دار تاریخ ایران</p>
            <h1 id="hm-title" className="hm-title">پنج هزار سال تاریخ ایران، روزی پنج دقیقه</h1>
            <p className="hm-sub">مسافر کاروانی شو که از شوش راه افتاده است. هر روز یک منزل، یک داستان، یک مُهر.</p>
            <ul className="hm-stats" aria-label="آنچه در این سایت هست">
              {STATS.map(([key, label, href]) => (
                <li key={key}><a href={href} onClick={() => trackEvent('home_section_click', { section: 'hero', to: href })}><b>{fa(counts[key])}</b><span>{label}</span></a></li>
              ))}
            </ul>
            <div className="hm-hero-cta">
              <a className="hm-btn" href="#hm-choose" onClick={() => trackEvent('home_section_click', { section: 'hero', to: '#hm-choose' })}>سفرت را آغاز کن</a>
              <a className="hm-btn hm-btn-ghost" href="#hm-all" onClick={() => trackEvent('home_section_click', { section: 'hero', to: '#hm-all' })}>همهٔ سایت را ببین</a>
            </div>
          </div>
          <CaravanRoute />
        </div>
        <a className="hm-down" href="#hm-choose" aria-label="رفتن به انتخاب راه">
          <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M6 9l6 6 6-6" /></svg>
        </a>
      </section>

      <section id="hm-choose" className="hm-choose" aria-labelledby="hm-choose-h">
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
