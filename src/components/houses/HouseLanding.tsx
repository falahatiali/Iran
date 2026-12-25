import { Link } from '@tanstack/react-router'
import { useEffect } from 'react'
import { AGES, LANDING_KICKER, LANDING_LEDE, LANDING_TITLE, LANDING_VIEW, LISTS, LISTS_NOTE, POWER } from '../../data/houses/landing'
import { EVIDENCE, type HousePhoto, type HouseSummary } from '../../data/houses/types'
import { logStep } from '../../lib/featureSteps'
import { fa } from '../../lib/format'
import { Breadcrumbs } from '../Breadcrumbs'
import { Shamseh } from '../Ornament'
import { PageTransition, Reveal } from '../Reveal'
import { HouseEmblem } from './HouseEmblem'
import { HouseMap, HouseMapKey } from './HouseMap'
import { Cites, Figure, OurView, SourceList, citedSources } from './parts'

export interface HousesLandingData {
  items: readonly (HouseSummary & { cover?: HousePhoto })[]
  photo?: HousePhoto
  stats: { houses: number; photos: number; sources: number }
}

export function HouseLanding({ data }: { data: HousesLandingData }) {
  const { items, stats, photo } = data
  const sources = citedSources([...AGES, ...POWER, ...LISTS])
  const order = new Map(sources.map((s, i) => [s.id, i + 1]))
  useEffect(() => { logStep('houses', 'open') }, [])

  return (
    <PageTransition>
      <article data-book="houses" data-section="landing">
        <header className="relative overflow-hidden border-b border-gold/15 girih-bg">
          <Shamseh className="absolute -top-28 -start-28 w-[28rem] h-[28rem] opacity-10" spin />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-night/60 to-night" aria-hidden="true" />
          <div className="relative mx-auto max-w-7xl px-4 py-12 md:py-20 grid gap-10 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] lg:items-center">
            <div>
              <Breadcrumbs items={[{ label: 'خاندان‌های بزرگ ایران' }]} />
              <p className="text-turquoise-soft font-bold">{LANDING_KICKER}</p>
              <h1 className="civ-title mt-3 text-4xl md:text-6xl font-black leading-tight">{LANDING_TITLE}</h1>
              {LANDING_LEDE.map((p, i) => <p key={i} className={`read mt-5 ${i === 0 ? 'read-lede text-ivory/90' : 'text-ivory/75'}`}>{p}</p>)}
              <dl className="mt-8 grid grid-cols-3 gap-3 max-w-xl">
                {([['خاندان', stats.houses], ['تصویر آزاد', stats.photos], ['منبع', stats.sources]] as const).map(([l, n]) => (
                  <div key={l} className="glass rounded-2xl p-4 text-center"><dt className="text-xs text-ivory/55">{l}</dt><dd className="text-3xl font-black text-gold-bright mt-1">{fa(n)}</dd></div>
                ))}
              </dl>
              <p className="mt-6"><a href="#seven" className="inline-flex min-h-11 items-center rounded-full bg-gold px-6 font-black text-night hover:bg-gold-bright">هفت خاندان را ببینید ↓</a></p>
            </div>
            <div className="glass rounded-[2rem] p-3 md:p-4">
              <HouseMap items={items} className="w-full h-auto rounded-[1.5rem]" />
              <HouseMapKey items={items} />
            </div>
          </div>
        </header>

        <div className="mx-auto max-w-7xl px-4 py-14 grid gap-20">
          <section id="seven" aria-labelledby="seven-h" className="scroll-mt-24">
            <Reveal>
              <p className="text-turquoise-soft font-bold text-sm">هفت نام</p>
              <h2 id="seven-h" className="text-3xl md:text-4xl font-black text-gilded">روی هر خاندان بزنید</h2>
              <p className="read mt-3 text-ivory/70">برچسب هر کارت می‌گوید از آن خاندان چه اندازه سند در دست است. از سه خاندان نخست بسیار می‌دانیم و از سه خاندان آخر بسیار کم.</p>
            </Reveal>
            <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-12">
              {items.map((h, i) => {
                const ev = EVIDENCE[h.evidence]
                return (
                  <li key={h.slug} className={i < 3 ? 'lg:col-span-4' : 'lg:col-span-3'}>
                    <Reveal delay={i * 0.05} className="h-full">
                      <Link to="/houses/$slug" params={{ slug: h.slug }} className="house-card civ-card group glass relative flex h-full flex-col overflow-hidden rounded-3xl" style={{ ['--civ-accent' as string]: h.accent }}>
                        <div className={`relative overflow-hidden ${i < 3 ? 'h-52' : 'h-40'}`}>
                          {h.cover
                            ? <img src={h.cover.src} alt="" loading="lazy" decoding="async" className="civ-card-img h-full w-full object-cover" />
                            : <div className="h-full w-full" style={{ background: `radial-gradient(circle at 30% 30%, ${h.accent}, #070d1f)` }} />}
                          <div className="absolute inset-0 bg-gradient-to-t from-night via-night/40 to-transparent" aria-hidden="true" />
                          <span className="absolute top-3 start-3 rounded-full bg-night/75 px-3 py-1 text-xs font-bold backdrop-blur" style={{ color: ev.color }}>{ev.label}</span>
                          <HouseEmblem name={h.emblem} className="absolute -bottom-1 end-3 size-16 drop-shadow-[0_0_12px_rgba(0,0,0,.9)]" style={{ color: h.accent }} />
                          <span className="absolute bottom-3 start-4 text-5xl font-black text-ivory/15" aria-hidden="true">{fa(i + 1)}</span>
                        </div>
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="text-2xl font-black group-hover:text-gold-bright" style={{ color: h.accent }}>خاندان {h.name}</h3>
                          <p dir="ltr" className="text-right text-xs text-ivory/45">{h.latin}</p>
                          <p className="mt-3 text-sm leading-7 text-ivory/80">{h.tagline}</p>
                          <p className="mt-auto pt-4 text-xs leading-6 text-ivory/50">{h.seat} · {h.spanLabel}</p>
                        </div>
                      </Link>
                    </Reveal>
                  </li>
                )
              })}
            </ul>
            <p className="mt-4 text-xs leading-6 text-ivory/50">نشان گوشهٔ هر کارت طرح خود سایت است، نه نشان تاریخی. از این خاندان‌ها هیچ درفش یا نشانی به ما نرسیده است.</p>
          </section>

          <section aria-labelledby="ages-h">
            <Reveal>
              <p className="text-turquoise-soft font-bold text-sm">داستان در چهار پرده</p>
              <h2 id="ages-h" className="text-3xl md:text-4xl font-black text-gilded">از یاران داریوش تا کوه‌های طبرستان</h2>
            </Reveal>
            <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_22rem]">
              <ol className="relative border-s-2 border-gold/25 ps-6 grid gap-10">
                {AGES.map((a) => (
                  <li key={a.id} id={`age-${a.id}`} className="relative">
                    <span className="absolute -start-[2.05rem] top-2 size-4 rounded-full border-2 border-night bg-gold" aria-hidden="true" />
                    <Reveal>
                      <p className="text-sm font-bold text-gold-bright">{a.span}</p>
                      <h3 className="mt-1 text-2xl font-black text-ivory">{a.title}</h3>
                      <div className="mt-3 grid gap-3">
                        {a.body.map((p, j) => <p key={j} className="read text-ivory/85">{p}{j === a.body.length - 1 && <Cites ids={a.sources} order={order} />}</p>)}
                      </div>
                    </Reveal>
                  </li>
                ))}
              </ol>
              {photo && <div className="lg:sticky lg:top-24 lg:self-start"><Figure p={photo} /></div>}
            </div>
          </section>

          <section aria-labelledby="power-h">
            <Reveal>
              <p className="text-turquoise-soft font-bold text-sm">چهار ستون</p>
              <h2 id="power-h" className="text-3xl md:text-4xl font-black text-gilded">قدرتشان از کجا می‌آمد؟</h2>
            </Reveal>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {POWER.map((b, i) => (
                <li key={b.id}>
                  <Reveal delay={i * 0.05} className="h-full">
                    <div className="glass h-full rounded-3xl p-5">
                      <p className="text-4xl font-black text-gold/40" aria-hidden="true">{fa(i + 1)}</p>
                      <h3 className="mt-1 text-xl font-black text-gold-bright">{b.title}</h3>
                      {b.body.map((p, j) => <p key={j} className="mt-2 text-sm leading-7 text-ivory/80">{p}<Cites ids={b.sources} order={order} /></p>)}
                    </div>
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>

          <section aria-labelledby="lists-h">
            <Reveal>
              <p className="text-turquoise-soft font-bold text-sm">فهرست‌ها یکی نیستند</p>
              <h2 id="lists-h" className="text-3xl md:text-4xl font-black text-gilded">چرا هفت؟ و کدام هفت؟</h2>
            </Reveal>
            <ul className="mt-8 grid gap-4 md:grid-cols-2">
              {LISTS.map((l) => (
                <li key={l.who} className="glass rounded-3xl p-5">
                  <h3 className="text-lg font-black text-ivory">{l.who}<Cites ids={l.sources} order={order} /></h3>
                  <p className="mt-1 text-xs text-ivory/55">{l.note}</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {l.names.map((n) => <li key={n} className="rounded-full border border-gold/25 px-3 py-1 text-sm text-ivory/85">{n}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
            <div className="mt-6 grid gap-3 max-w-3xl">{LISTS_NOTE.map((p, i) => <p key={i} className="read text-ivory/80">{p}</p>)}</div>
          </section>

          <OurView paras={LANDING_VIEW} />

          <section aria-labelledby="method-h" className="glass rounded-3xl p-6 md:p-8">
            <h2 id="method-h" className="text-2xl font-black text-gilded">روش این صفحه‌ها</h2>
            <p className="read mt-3 text-ivory/80">
              در هر صفحه سه چیز از هم جداست و برچسب دارد: «سند» (آنچه کتیبه، سکه، مُهر یا تاریخ‌نگار کهن می‌گوید)، «افسانه و تبارنامه» (آنچه خاندان دربارهٔ خودش می‌گفت یا دیگران درباره‌اش ساختند) و «نگاه ما». هر جا چیزی نمی‌دانیم، در بخش «آنچه نمی‌دانیم» همان را نوشته‌ایم. عکس‌ها همه آزادند و نام پدیدآور و پروانه زیرشان آمده است.
            </p>
            <p className="mt-4 flex flex-wrap gap-3">
              <a href="/dynasty/parthians" className="text-gold hover:underline">اشکانیان ←</a>
              <a href="/dynasty/sasanians" className="text-gold hover:underline">ساسانیان ←</a>
              <a href="/battle/carrhae" className="text-gold hover:underline">نبرد حران ←</a>
            </p>
          </section>

          <SourceList sources={sources} />
        </div>
        <div data-track-view="story_complete" data-section="landing" aria-hidden="true" className="h-px" />
      </article>
    </PageTransition>
  )
}
