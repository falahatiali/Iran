import { Link } from '@tanstack/react-router'
import { KIND_LABEL, SEASON_LABEL } from '../../data/festivals/catalog'
import { SOURCE_BY_ID } from '../../data/festivals/sources'
import type { Cite, Festival, FestivalPhoto, FestivalSource, FestivalSummary } from '../../data/festivals/types'
import { gregorianLabel } from '../../data/festivals/upcoming'
import { fa } from '../../lib/format'
import { Breadcrumbs } from '../Breadcrumbs'
import { PageTransition, Reveal } from '../Reveal'
import { SEASON_COLOR } from './CalendarWheel'
import { FestivalIcon } from './FestivalIcon'
import { DaysLeft } from './NextFestival'
import './festivals.css'

const KIND: Record<FestivalSource['kind'], string> = { primary: 'متن کهن', encyclopedia: 'دانشنامه', unesco: 'یونسکو', official: 'برگهٔ رسمی' }
const small = (src: string) => src.replace(/\.webp$/, '-640.webp')

/** The page's bibliography in order of first citation, with every locator the page uses in each source. */
export function bibliography(f: Festival) {
  const verses: Cite[] = (f.verses ?? []).map((v) => ({ id: 'shahnameh', at: v.ref.replace(/^شاهنامه، /, '') }))
  const all: Cite[] = [...f.ledeCites, ...f.name_meaning.cites, ...f.sections.flatMap((s) => s.cites), ...f.history.flatMap((h) => h.cites), ...verses]
  const order = new Map<string, { n: number; source: FestivalSource; at: string[] }>()
  for (const c of all) {
    const source = SOURCE_BY_ID.get(c.id)
    if (!source) continue
    const e = order.get(c.id) ?? { n: order.size + 1, source, at: [] }
    if (!e.at.includes(c.at)) e.at.push(c.at)
    order.set(c.id, e)
  }
  return order
}
type Bib = ReturnType<typeof bibliography>

function Cites({ cites, bib, className = '' }: { cites: Cite[]; bib: Bib; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-1.5 text-xs ${className}`}>
      <span className="text-ivory/45">منبع:</span>
      {cites.map((c) => {
        const e = bib.get(c.id)
        if (!e) return null
        return (
          <a key={c.id + c.at} href={`#src-${c.id}`} className="fest-cite" title={`${e.source.author}، ${e.source.title}، ${c.at}`}>
            <span className="font-black">{fa(e.n)}</span><span className="text-ivory/60">{c.at}</span>
          </a>
        )
      })}
    </p>
  )
}

function Contested() {
  return <span className="fest-contested" title="منبع‌ها در این باره هم‌داستان نیستند یا سخن فرضیهٔ پژوهشگری است؛ هر دو سو در متن آمده است.">محل اختلاف</span>
}

function Photo({ p, className = '' }: { p: FestivalPhoto; className?: string }) {
  return (
    <figure className={className}>
      <a href={p.src} className="block overflow-hidden rounded-2xl border border-gold/15">
        <img src={small(p.src)} alt={p.caption} loading="lazy" decoding="async" width={640} height={Math.round(640 / p.ratio)} className="fest-photo h-auto w-full" />
      </a>
      <figcaption className="mt-2 text-xs leading-6 text-ivory/60">
        {p.caption} <span className="text-ivory/40">· {p.author} · <a href={p.page} target="_blank" rel="noopener" className="underline decoration-gold/30 hover:text-gold" dir="ltr">{p.license}</a></span>
      </figcaption>
    </figure>
  )
}

export function FestivalPage({ f, all }: { f: Festival; all: readonly FestivalSummary[] }) {
  const bib = bibliography(f)
  const cover = f.photos[0]
  const photoById = new Map(f.photos.map((p) => [p.id, p]))
  const inSections = new Set(f.sections.flatMap((s) => (s.photo ? [s.photo] : [])))
  const gallery = f.photos.filter((p) => p !== cover && !inSections.has(p.id))
  const related = f.related.festivals.flatMap((s) => all.find((x) => x.slug === s) ?? [])
  const i = all.findIndex((x) => x.slug === f.slug)
  const prev = i > 0 ? all[i - 1] : undefined
  const next = i >= 0 && i < all.length - 1 ? all[i + 1] : undefined
  const greg = gregorianLabel(f)

  return (
    <PageTransition>
      <article data-book="festivals" data-section={f.slug} className="fest" style={{ ['--c' as string]: f.accent }}>
        <header className="fest-page-hero relative overflow-hidden border-b border-gold/15">
          {cover && <img src={cover.src} alt="" className="fest-hero-img absolute inset-0 h-full w-full object-cover" fetchPriority="high" decoding="async" />}
          <div className="fest-hero-shade absolute inset-0" aria-hidden="true" />
          <FestivalIcon name={f.icon} className="fest-hero-emblem pointer-events-none absolute -bottom-10 -end-10 size-72 md:size-96" />
          <div className="relative mx-auto max-w-6xl px-4 pb-12 pt-8 md:pb-20 md:pt-12">
            <Breadcrumbs items={[{ label: 'جشن‌های ایرانی', to: '/festivals' }, { label: f.name }]} />
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <span className="rounded-full bg-night/70 px-3 py-1 backdrop-blur" style={{ color: SEASON_COLOR[f.season] }}>{SEASON_LABEL[f.season]}</span>
              <span className="rounded-full bg-night/70 px-3 py-1 text-ivory/75 backdrop-blur">{KIND_LABEL[f.kind]}</span>
              {f.unesco && <a href={f.unesco.url} target="_blank" rel="noopener" className="rounded-full bg-turquoise/20 px-3 py-1 text-turquoise-soft backdrop-blur hover:bg-turquoise/30">ثبت جهانی {fa(f.unesco.year)}</a>}
            </div>
            <h1 className="fest-title mt-4 flex items-center gap-4 text-5xl font-black leading-tight md:text-7xl">
              <FestivalIcon name={f.icon} className="fest-h1-icon size-16 shrink-0 md:size-20" />
              <span>{f.name}</span>
            </h1>
            {f.aka && <p className="mt-2 text-sm text-ivory/60">نام‌های دیگر: {f.aka.join('، ')}</p>}
            <p className="mt-4 text-xl font-bold text-ivory md:text-2xl">{f.dateLabel}{greg && <span className="ms-2 text-base font-normal text-ivory/60">(حدود {greg})</span>}</p>
            <p className="mt-3 max-w-2xl text-lg leading-8 text-ivory/80">{f.tagline}</p>
            <div className="mt-6 min-h-9"><DaysLeft festival={f} /></div>
          </div>
        </header>

        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="min-w-0">
            <div className="grid gap-4">
              {f.lede.map((p, k) => <p key={k} className={`read text-ivory/90 ${k === 0 ? 'read-lede fest-dropcap' : ''}`}>{p}</p>)}
            </div>
            <Cites cites={f.ledeCites} bib={bib} className="mt-4" />

            <nav aria-label="در این صفحه" className="mt-10 flex flex-wrap gap-2 text-sm">
              {f.sections.map((s) => <a key={s.id} href={`#${s.id}`} className="rounded-full border border-gold/20 px-3 py-1.5 text-ivory/75 hover:border-gold hover:text-gold">{s.title}</a>)}
              <a href="#history" className="rounded-full border border-gold/20 px-3 py-1.5 text-ivory/75 hover:border-gold hover:text-gold">در گذر تاریخ</a>
              <a href="#sources" className="rounded-full border border-gold/20 px-3 py-1.5 text-ivory/75 hover:border-gold hover:text-gold">منابع</a>
            </nav>

            {f.sections.map((s) => {
              const photo = s.photo ? photoById.get(s.photo) : undefined
              return (
                <section key={s.id} id={s.id} aria-labelledby={`${s.id}-h`} className="mt-14 scroll-mt-32">
                  <Reveal>
                    <h2 id={`${s.id}-h`} className="flex flex-wrap items-center gap-3 text-2xl font-black text-gilded md:text-3xl">{s.title}{s.contested && <Contested />}</h2>
                    <div className={`mt-4 ${photo ? 'grid gap-6 md:grid-cols-[minmax(0,1fr)_16rem] md:items-start' : ''}`}>
                      <div className="grid gap-4">{s.body.map((p, k) => <p key={k} className="read text-ivory/85">{p}</p>)}</div>
                      {photo && <Photo p={photo} />}
                    </div>
                    <Cites cites={s.cites} bib={bib} className="mt-4" />
                  </Reveal>
                </section>
              )
            })}

            {f.verses && f.verses.length > 0 && (
              <section aria-label="از شعر فارسی" className="fest-verses mt-16 rounded-[2rem] p-6 md:p-10">
                {f.verses.map((v, k) => (
                  <figure key={k} className={k > 0 ? 'mt-8' : ''}>
                    <blockquote className="fest-nastaliq grid gap-1 text-center text-2xl leading-[2.3] text-gold-bright sm:grid-cols-2 sm:gap-8 md:text-3xl">
                      <p className="sm:text-start">{v.a}</p><p className="sm:text-end">{v.b}</p>
                    </blockquote>
                    <figcaption className="mt-2 text-center text-xs text-ivory/55">{v.poet}، <a href={v.url} target="_blank" rel="noopener" className="underline decoration-gold/30 hover:text-gold">{v.ref}</a></figcaption>
                  </figure>
                ))}
              </section>
            )}

            {(f.slug === 'yalda' || f.slug === 'nowruz') && (
              <a href={`/greeting/${f.slug}`} className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-gold/30 bg-gold/[.06] p-5 no-underline transition hover:border-gold/60">
                <span>
                  <strong className="block text-lg font-black text-gold-bright">کارت تبریک {f.slug === 'yalda' ? 'یلدا' : 'نوروز'} بساز</strong>
                  <span className="mt-1 block text-sm leading-7 text-ivory/70">بیتی از حافظ یا فردوسی، یک طرح ایرانی و نام خودت؛ آمادهٔ فرستادن و استوری.</span>
                </span>
                <span className="rounded-full bg-gold px-5 py-2.5 text-sm font-black text-night">ساختن کارت</span>
              </a>
            )}

            <section id="history" aria-labelledby="history-h" className="mt-16 scroll-mt-32">
              <h2 id="history-h" className="text-2xl font-black text-gilded md:text-3xl">در گذر تاریخ</h2>
              <ol className="fest-timeline mt-6 grid gap-6">
                {f.history.map((h, k) => (
                  <li key={k} className="relative ps-8">
                    <span className="fest-timeline-dot" aria-hidden="true" />
                    <p className="text-sm font-black text-gold">{h.era} <span className="font-normal text-ivory/50">· {h.when}</span>{h.contested && <Contested />}</p>
                    <p className="read mt-1 text-ivory/85">{h.text}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <Cites cites={h.cites} bib={bib} />
                      {h.link && <a href={h.link.href} className="text-xs font-bold text-turquoise-soft hover:underline">{h.link.label} ←</a>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>

            {gallery.length > 0 && (
              <section aria-labelledby="gallery-h" className="mt-16">
                <h2 id="gallery-h" className="text-2xl font-black text-gilded md:text-3xl">نگارخانه</h2>
                <div className="mt-6 grid gap-6 sm:grid-cols-2">{gallery.map((p) => <Photo key={p.id} p={p} />)}</div>
              </section>
            )}

            <aside id="our-view" aria-labelledby="our-view-h" className="mt-16 scroll-mt-32 rounded-3xl border border-dashed border-turquoise-soft/40 bg-turquoise-soft/[.04] p-6">
              <p className="text-xs font-bold text-turquoise-soft">برداشت ما · جدا از متن مستند</p>
              <h2 id="our-view-h" className="mt-1 text-2xl font-black text-ivory">نگاه ما</h2>
              <div className="mt-3 grid gap-3">{f.view.map((p, k) => <p key={k} className="read text-ivory/80">{p}</p>)}</div>
            </aside>

            <section id="sources" aria-labelledby="sources-h" className="mt-16 scroll-mt-32">
              <h2 id="sources-h" className="text-2xl font-black text-gilded md:text-3xl">منابع</h2>
              <ol className="mt-6 grid gap-3">
                {[...bib.entries()].map(([id, e]) => (
                  <li key={id} id={`src-${id}`} className="flex scroll-mt-32 gap-3 rounded-xl border border-gold/10 p-3 target:border-gold target:bg-gold/10">
                    <span className="font-black text-gold">{fa(e.n)}</span>
                    <span className="min-w-0 text-sm leading-7 text-ivory/80">
                      {e.source.author}، <a href={e.source.url} target="_blank" rel="noopener" className="font-bold text-ivory underline decoration-gold/40 hover:text-gold" dir="auto">{e.source.title}</a>، {e.source.year}
                      <span className="ms-2 rounded-full bg-gold/10 px-2 py-0.5 text-[0.7rem] text-gold">{KIND[e.source.kind]}</span>
                      <span className="block text-xs text-ivory/50">جاهای استفاده‌شده: {e.at.join('؛ ')}</span>
                    </span>
                  </li>
                ))}
              </ol>
            </section>
          </div>

          <aside className="grid content-start gap-6 lg:sticky lg:top-32 lg:self-start">
            <dl className="glass grid gap-3 rounded-3xl p-5">
              {f.facts.map(([k, v]) => (
                <div key={k} className="border-b border-gold/10 pb-3 last:border-0 last:pb-0">
                  <dt className="text-xs text-ivory/50">{k}</dt>
                  <dd className="mt-0.5 text-sm font-bold leading-7 text-ivory">{v}</dd>
                </div>
              ))}
            </dl>
            <section aria-labelledby="name-h" className="fest-name-card rounded-3xl p-5">
              <h2 id="name-h" className="text-sm font-black text-gold">معنای نام</h2>
              <p className="mt-2 text-sm leading-7 text-ivory/85">{f.name_meaning.text}</p>
              <Cites cites={f.name_meaning.cites} bib={bib} className="mt-3" />
            </section>
            {f.unesco && (
              <a href={f.unesco.url} target="_blank" rel="noopener" className="glass block rounded-3xl p-5 hover:border-turquoise">
                <p className="text-xs font-bold text-turquoise-soft">میراث فرهنگی ناملموس بشری · یونسکو</p>
                <p className="mt-1 font-black text-ivory">{f.unesco.title}</p>
                <p className="mt-1 text-xs text-ivory/60">{f.unesco.states} · {fa(f.unesco.year)}</p>
              </a>
            )}
          </aside>
        </div>

        <div className="mx-auto grid max-w-6xl gap-12 px-4 pb-16">
          {(related.length > 0 || f.related.links.length > 0) && (
            <section aria-labelledby="related-h">
              <h2 id="related-h" className="text-2xl font-black text-gilded">پیوندها</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                {related.map((r) => (
                  <li key={r.slug}>
                    <Link to="/festivals/$slug" params={{ slug: r.slug }} className="fest-row glass flex min-h-14 items-center gap-3 rounded-2xl p-4" style={{ ['--c' as string]: r.accent }}>
                      <FestivalIcon name={r.icon} className="size-10 shrink-0" />
                      <span><span className="block font-black text-ivory">{r.name}</span><span className="text-xs text-ivory/55">{r.dateLabel}</span></span>
                    </Link>
                  </li>
                ))}
                {f.related.links.map((l) => (
                  <li key={l.href}>
                    <a href={l.href} className="glass flex min-h-14 flex-col justify-center rounded-2xl p-4 hover:border-gold">
                      <span className="font-black text-ivory">{l.label}</span><span className="text-xs text-ivory/55">{l.note}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <nav aria-label="جشن پیشین و پسین" className="grid gap-3 sm:grid-cols-2">
            {prev ? <Link to="/festivals/$slug" params={{ slug: prev.slug }} className="glass min-h-11 rounded-2xl p-4 hover:border-gold"><span className="block text-xs text-ivory/50">→ جشن پیشین</span><span className="font-black">{prev.name}</span></Link> : <span />}
            {next && <Link to="/festivals/$slug" params={{ slug: next.slug }} className="glass min-h-11 rounded-2xl p-4 text-end hover:border-gold"><span className="block text-xs text-ivory/50">جشن پسین ←</span><span className="font-black">{next.name}</span></Link>}
          </nav>
          <p className="text-center"><Link to="/festivals" className="text-gold hover:underline">همهٔ جشن‌های ایرانی ←</Link></p>
        </div>
        <div data-track-view="story_complete" data-section={f.slug} aria-hidden="true" className="h-px" />
      </article>
    </PageTransition>
  )
}

