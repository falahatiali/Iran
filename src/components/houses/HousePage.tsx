import { Link } from '@tanstack/react-router'
import { useEffect, useRef } from 'react'
import { EVIDENCE, type House, type HouseSummary } from '../../data/houses/types'
import { logStep } from '../../lib/featureSteps'
import { Breadcrumbs } from '../Breadcrumbs'
import { PageTransition, Reveal } from '../Reveal'
import { SectionNav } from '../SectionNav'
import { HouseEmblem } from './HouseEmblem'
import { HouseMap, HouseMapKey } from './HouseMap'
import { Cites, Figure, OurView, SourceList, citedSources } from './parts'

const LAYER = {
  evidence: { label: 'سند', cls: 'border-turquoise-soft/40 text-turquoise-soft' },
  legend: { label: 'افسانه و تبارنامه', cls: 'border-gold/40 text-gold-bright' },
} as const

export function HousePage({ house, all }: { house: House; all: readonly HouseSummary[] }) {
  const ev = EVIDENCE[house.evidence]
  const sources = citedSources([...house.sections, ...house.figures, ...house.timeline])
  const order = new Map(sources.map((s, i) => [s.id, i + 1]))
  const photo = new Map(house.photos.map((p) => [p.id, p]))
  const inSections = new Set(house.sections.flatMap((s) => (s.photo ? [s.photo] : [])))
  const gallery = house.photos.filter((p) => !inSections.has(p.id))
  const cover = house.photos[0]
  const idx = all.findIndex((h) => h.slug === house.slug)
  const prev = idx > 0 ? all[idx - 1] : undefined
  const next = idx >= 0 && idx < all.length - 1 ? all[idx + 1] : undefined
  const timeline = [...house.timeline].sort((a, b) => a.year - b.year)
  const nav: [string, string][] = [
    ...house.sections.map((s) => [s.id, s.title] as [string, string]),
    ...(house.figures.length ? [['figures', 'چهره‌ها'] as [string, string]] : []),
    ...(timeline.length ? [['timeline', 'گاه‌نگار'] as [string, string]] : []),
    ['gaps', 'آنچه نمی‌دانیم'],
    ['our-view', 'نگاه ما'],
    ['today', 'امروز'],
    ['sources', 'منابع'],
  ]

  // steps for the admin's report: the page was opened, and the reader reached its end
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => {
    logStep('houses', 'house', { slug: house.slug })
    const el = end.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver((es) => {
      if (es.some((e) => e.isIntersecting)) { logStep('houses', 'read-end', { slug: house.slug }); obs.disconnect() }
    })
    obs.observe(el)
    return () => obs.disconnect()
  }, [house.slug])

  return (
    <PageTransition>
      <article data-book="houses" data-section={house.slug} style={{ ['--civ-accent' as string]: house.accent }}>
        <header className="relative overflow-hidden border-b border-gold/15">
          {cover && <img src={cover.src} alt="" className="absolute inset-0 h-full w-full object-cover opacity-30" fetchPriority="high" />}
          <div className="absolute inset-0 bg-gradient-to-b from-night/40 via-night/75 to-night" aria-hidden="true" />
          <div className="absolute inset-0" style={{ background: `radial-gradient(60% 70% at 80% 20%, ${house.accent}33, transparent 70%)` }} aria-hidden="true" />
          <div className="relative mx-auto max-w-6xl px-4 pt-8 pb-14 md:pb-20">
            <Breadcrumbs items={[{ label: 'خاندان‌های بزرگ ایران', to: '/houses' }, { label: `خاندان ${house.name}` }]} />
            <div className="grid gap-8 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <div>
                <p className="flex flex-wrap items-center gap-2 font-bold">
                  <span className="rounded-full bg-night/70 px-3 py-1 text-xs" style={{ color: ev.color }} title={ev.note}>{ev.label}</span>
                  <span className="text-ivory/75">{house.spanLabel}</span>
                </p>
                <h1 className="civ-title mt-3 text-5xl md:text-7xl font-black leading-tight">خاندان {house.name}</h1>
                <p className="mt-1 text-ivory/50"><span dir="ltr">{house.latin}</span> · {house.alias}</p>
                <p className="mt-4 max-w-2xl text-lg leading-8 text-ivory/85">{house.tagline}</p>
              </div>
              <figure className="mx-auto text-center">
                <HouseEmblem name={house.emblem} className="mx-auto size-32 md:size-44 drop-shadow-[0_0_30px_var(--civ-accent)]" style={{ color: house.accent }} />
                <figcaption className="mt-2 text-[0.7rem] text-ivory/50">طرح سایت، نه نشان تاریخی</figcaption>
              </figure>
            </div>
          </div>
        </header>

        <SectionNav items={nav} label={`بخش‌های صفحهٔ خاندان ${house.name}`} />

        <div className="mx-auto max-w-6xl px-4 py-12 grid gap-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <div className="grid gap-4">
              {house.lede.map((p, i) => <p key={i} className={`read ${i === 0 ? 'read-lede text-ivory' : 'text-ivory/85'}`}>{p}</p>)}
            </div>
            <p className="mt-6 rounded-2xl border border-gold/15 p-4 text-sm leading-7 text-ivory/70"><b style={{ color: ev.color }}>{ev.label}:</b> {ev.note}</p>

            {house.sections.map((s) => {
              const ph = s.photo ? photo.get(s.photo) : undefined
              const layer = LAYER[s.layer]
              return (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} data-layer={s.layer} className="scroll-mt-32 mt-14">
                  <Reveal>
                    <p><span className={`house-layer inline-block rounded-full border px-3 py-0.5 text-xs font-bold ${layer.cls}`}>{layer.label}</span></p>
                    <h2 id={`${s.id}-h`} className="mt-2 text-2xl md:text-3xl font-black text-gilded">{s.title}</h2>
                    <div className={`mt-4 grid gap-4 ${s.layer === 'legend' ? 'border-s-2 border-gold/30 ps-4' : ''}`}>
                      {s.body.map((p, j) => (
                        <p key={j} className="read text-ivory/85">{p}{j === s.body.length - 1 && <Cites ids={s.sources} order={order} />}</p>
                      ))}
                    </div>
                    {ph && <Figure p={ph} className="mt-6" />}
                  </Reveal>
                </section>
              )
            })}

            {house.figures.length > 0 && (
              <section id="figures" aria-labelledby="figures-h" className="scroll-mt-32 mt-16">
                <h2 id="figures-h" className="text-2xl md:text-3xl font-black text-gilded">چهره‌های خاندان</h2>
                <ul className="mt-6 grid gap-4 sm:grid-cols-2">
                  {house.figures.map((f) => (
                    <li key={f.name} className="glass rounded-3xl p-5">
                      <h3 className="text-xl font-black text-ivory">{f.href ? <a href={f.href} className="underline decoration-gold/40 hover:text-gold-bright">{f.name}</a> : f.name}</h3>
                      <p className="mt-1 text-xs font-bold" style={{ color: house.accent }}>{f.role} · {f.when}</p>
                      <p className="mt-3 text-sm leading-7 text-ivory/80">{f.text}<Cites ids={f.sources} order={order} /></p>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {timeline.length > 0 && (
              <section id="timeline" aria-labelledby="timeline-h" className="scroll-mt-32 mt-16">
                <h2 id="timeline-h" className="text-2xl md:text-3xl font-black text-gilded">گاه‌نگار خاندان {house.name}</h2>
                <ol className="mt-6 relative border-s-2 border-gold/25 ps-6 grid gap-6">
                  {timeline.map((m, i) => (
                    <li key={i} className="relative">
                      <span className="absolute -start-[2.05rem] top-1.5 size-4 rounded-full border-2 border-night" style={{ background: house.accent }} aria-hidden="true" />
                      <p className="font-black text-gold-bright">{m.when}</p>
                      <p className="read mt-1 text-ivory/85">{m.text}<Cites ids={m.sources} order={order} /></p>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {gallery.length > 0 && (
              <section aria-labelledby="gallery-h" className="mt-16">
                <h2 id="gallery-h" className="text-2xl md:text-3xl font-black text-gilded">تصویرها</h2>
                <div className="mt-6 columns-1 sm:columns-2 gap-4 [&>figure]:mb-4 [&>figure]:break-inside-avoid">
                  {gallery.map((p) => <Figure key={p.id} p={p} />)}
                </div>
              </section>
            )}

            <section id="gaps" aria-labelledby="gaps-h" className="scroll-mt-32 mt-16 rounded-3xl border border-ivory/15 bg-ivory/[.03] p-6">
              <p className="text-xs font-bold text-ivory/55">مرز دانسته‌ها</p>
              <h2 id="gaps-h" className="mt-1 text-2xl font-black text-ivory">آنچه نمی‌دانیم</h2>
              <ul className="mt-4 grid gap-3">
                {house.gaps.map((g, i) => <li key={i} className="read flex gap-3 text-ivory/80"><span className="text-gold" aria-hidden="true">؟</span><span>{g}</span></li>)}
              </ul>
            </section>

            <div className="mt-16"><OurView paras={house.view} /></div>

            <section id="today" aria-labelledby="today-h" className="scroll-mt-32 mt-16">
              <p className="text-xs font-bold text-gold">معنای امروزی · جدا از سند</p>
              <h2 id="today-h" className="mt-1 text-2xl md:text-3xl font-black text-gilded">امروز</h2>
              <div className="mt-4 grid gap-3">{house.today.map((p, i) => <p key={i} className="read text-ivory/85">{p}</p>)}</div>
            </section>

            {house.see.length > 0 && (
              <nav aria-label="بیشتر بخوانید" className="mt-10 flex flex-wrap gap-3">
                {house.see.map((l) => <a key={l.href} href={l.href} className="glass rounded-full px-5 py-2 min-h-11 inline-flex items-center hover:border-gold">{l.label}</a>)}
              </nav>
            )}

            <div className="mt-16"><SourceList sources={sources} /></div>
          </div>

          <aside className="grid content-start gap-6 lg:sticky lg:top-32 lg:self-start">
            <dl className="glass rounded-3xl p-5 grid gap-3">
              {house.facts.map(([k, v]) => (
                <div key={k} className="border-b border-gold/10 pb-3 last:border-0 last:pb-0">
                  <dt className="text-xs text-ivory/50">{k}</dt>
                  <dd className="mt-0.5 text-sm font-bold leading-7 text-ivory">{v}</dd>
                </div>
              ))}
            </dl>
            <div className="glass rounded-3xl p-2">
              <HouseMap items={all} highlight={house.slug} className="w-full h-auto rounded-2xl" />
              <HouseMapKey items={all} />
            </div>
          </aside>
        </div>

        <div className="mx-auto max-w-6xl px-4 pb-16 grid gap-10">
          <section aria-labelledby="others-h">
            <h2 id="others-h" className="text-2xl font-black text-gilded">خاندان‌های دیگر</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {all.filter((h) => h.slug !== house.slug).map((h) => (
                <li key={h.slug}>
                  <Link to="/houses/$slug" params={{ slug: h.slug }} className="civ-card glass flex min-h-11 items-center gap-3 rounded-2xl p-4" style={{ ['--civ-accent' as string]: h.accent }}>
                    <HouseEmblem name={h.emblem} className="size-12 shrink-0" style={{ color: h.accent }} />
                    <span><span className="block font-black" style={{ color: h.accent }}>خاندان {h.name}</span><span className="text-xs text-ivory/55">{EVIDENCE[h.evidence].label} · {h.spanLabel}</span></span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <nav aria-label="خاندان پیشین و پسین" className="grid gap-3 sm:grid-cols-2">
            {prev ? <Link to="/houses/$slug" params={{ slug: prev.slug }} className="glass rounded-2xl p-4 min-h-11 hover:border-gold"><span className="block text-xs text-ivory/50">→ پیشین</span><span className="font-black">خاندان {prev.name}</span></Link> : <Link to="/houses" className="glass rounded-2xl p-4 min-h-11 hover:border-gold"><span className="block text-xs text-ivory/50">→ بازگشت</span><span className="font-black">همهٔ خاندان‌ها</span></Link>}
            {next ? <Link to="/houses/$slug" params={{ slug: next.slug }} className="glass rounded-2xl p-4 min-h-11 text-end hover:border-gold"><span className="block text-xs text-ivory/50">پسین ←</span><span className="font-black">خاندان {next.name}</span></Link> : <Link to="/houses" className="glass rounded-2xl p-4 min-h-11 text-end hover:border-gold"><span className="block text-xs text-ivory/50">بازگشت ←</span><span className="font-black">همهٔ خاندان‌ها</span></Link>}
          </nav>
        </div>
        <div ref={end} data-track-view="story_complete" data-section={house.slug} aria-hidden="true" className="h-px" />
      </article>
    </PageTransition>
  )
}
