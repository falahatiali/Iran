import { Link, useNavigate, useSearch } from '@tanstack/react-router'
import { motion } from 'motion/react'
import { lazy, Suspense, useEffect, useState, type ReactNode } from 'react'
import { catalog, eras, isStory, neighbors, photoById, sourcesFor, storyPhoto, type CatalogEntry, type Story } from '../../data/shahnameh'
import { storyViewFromLocation, type StoryView } from '../../data/shahnameh/storyView'
import { poemCtaLabel, poemTabLabel } from '../../data/shahnameh/poemLabel'
import { storyThumbSrc, storyVisualFor } from '../../data/shahnameh/storyVisuals'
import { loadStoryPoem } from '../../data/shahnameh/poems/load'
import { loadCommentary } from '../../data/shahnameh/commentary/load'
import type { StoryPoemCommentary } from '../../data/shahnameh/commentary/types'
import type { StoryPoemText } from '../../data/shahnameh/poems/types'
import { hasSecrets, loadSecrets } from '../../data/shahnameh/secrets/load'
import type { StorySecrets as StorySecretsData } from '../../data/shahnameh/secrets/types'
import { Reveal } from '../Reveal'
import { FolioLightbox } from './FolioLightbox'
import { StoryVisual } from './StoryVisual'
import { InteractiveChoice } from './InteractiveChoice'
import { Miniature, PhotoCredit } from './Miniature'
import { PoemReader } from './PoemReader'
import { ShahnamehShell } from './ShahnamehShell'
import { TazhibFrame } from './ornament'
import { Shamseh } from './reader/ornaments'

// the «رازها» tab (carpet, doors, banners) is its own chunk: a story page that never opens it pays nothing
const StorySecrets = lazy(() => import('./secrets/StorySecrets'))

/** Epic pages whose name matches a historical ruler page. The note keeps the poem and the evidence apart. */
const STORY_HISTORY: Record<string, { id: string; name: string }> = {
  anushirvan: { id: 'khosrow-i', name: 'خسرو یکم' },
  'bahram-gur': { id: 'bahram-v', name: 'بهرام پنجم' },
}

function ShahnamehTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 0.8, 0.2, 1] }}
    >
      {children}
    </motion.div>
  )
}

function crumb(entry: CatalogEntry) {
  return (
    <nav aria-label="مسیر صفحه" className="text-sm text-ivory/70 flex flex-wrap items-center gap-2">
      <Link to="/" className="hover:text-gold min-h-11 inline-flex items-center">خانه</Link>
      <span aria-hidden="true">/</span>
      <Link to="/shahnameh" className="hover:text-gold min-h-11 inline-flex items-center">شاهنامه</Link>
      <span aria-hidden="true">/</span>
      <span className="text-gold-bright">{entry.title}</span>
    </nav>
  )
}

export function ComingSoonPage({ entry }: { entry: CatalogEntry }) {
  const photo = storyPhoto(entry) ?? photoById['baysonghor-page']
  const { prev, next } = neighbors(entry.slug)
  return (
    <ShahnamehShell>
      <ShahnamehTransition>
        <article className="mx-auto max-w-3xl px-4 py-12">
          {crumb(entry)}
          <TazhibFrame className="mt-8 overflow-hidden">
            {photo && <Miniature photo={photo} className="w-full aspect-[4/5] object-cover shn-soon" sizes="720px" />}
            <div className="p-8 text-center">
              <p className="text-gold text-sm font-bold tracking-widest">به‌زودی</p>
              <h1 className="mt-3 text-4xl font-black text-gilded">{entry.title}</h1>
              <p className="read mt-5 mx-auto no-justify text-ivory/80">{entry.summary}</p>
              <p className="read mt-4 mx-auto text-ivory/70">این داستان را با همان دقت بیت و منبع می‌نویسیم. تا آن روز، داستان‌های آماده را از نقشه بخوانید.</p>
              <Link to="/shahnameh" className="mt-8 inline-flex min-h-11 items-center rounded-full border border-gold/50 px-6 py-2 text-gold-bright hover:bg-gold/10">بازگشت به شاهنامه</Link>
            </div>
          </TazhibFrame>
          <Neighbors prev={prev} next={next} />
        </article>
      </ShahnamehTransition>
    </ShahnamehShell>
  )
}

function Neighbors({ prev, next }: { prev?: CatalogEntry; next?: CatalogEntry }) {
  return (
    <nav aria-label="داستان پیش و بعد" className="mt-14 grid gap-4 sm:grid-cols-2">
      {prev ? (
        isStory(prev) ? (
          <Link to="/shahnameh/$slug" params={{ slug: prev.slug }} className="shn-frame rounded-3xl px-5 py-4 hover:border-gold/50 min-h-11">
            <span className="block text-xs text-ivory/50">داستان پیشین</span>
            <span className="block mt-1 font-black text-gold-bright">{prev.title}</span>
          </Link>
        ) : (
          <div className="shn-frame rounded-3xl px-5 py-4 opacity-80">
            <span className="block text-xs text-ivory/50">داستان پیشین · به‌زودی</span>
            <span className="block mt-1 font-black text-gold/80">{prev.title}</span>
          </div>
        )
      ) : <span />}
      {next ? (
        isStory(next) ? (
          <Link to="/shahnameh/$slug" params={{ slug: next.slug }} className="shn-frame rounded-3xl px-5 py-4 hover:border-gold/50 min-h-11 sm:text-left">
            <span className="block text-xs text-ivory/50">داستان بعد</span>
            <span className="block mt-1 font-black text-gold-bright">{next.title}</span>
          </Link>
        ) : (
          <div className="shn-frame rounded-3xl px-5 py-4 opacity-80 sm:text-left">
            <span className="block text-xs text-ivory/50">داستان بعد · به‌زودی</span>
            <span className="block mt-1 font-black text-gold/80">{next.title}</span>
          </div>
        )
      ) : <span />}
    </nav>
  )
}

function OpenPoemCard({ coupletCount, onOpen }: { coupletCount?: number; onOpen: () => void }) {
  return (
    <button type="button" onClick={onOpen} className="shn-poem-cta mt-8">
      <p className="text-[0.7rem] font-bold tracking-[0.22em] text-gold">شعر کامل فردوسی</p>
      <p className="mt-2 text-2xl md:text-3xl font-black text-gold-bright leading-snug">
        {coupletCount != null ? poemCtaLabel(coupletCount) : 'شعر کامل این داستان را بخوانید'}
      </p>
      <p className="read mt-3 text-ivory/80 no-justify">همهٔ بیت‌های این داستان را با معنی به زبان امروز بخوانید. نقل از گنجور، چاپ مسکو.</p>
      <span className="mt-5 inline-flex min-h-11 items-center rounded-full bg-gold px-5 py-2 font-bold text-night">رفتن به شعر کامل</span>
    </button>
  )
}

function StoryMap({ current }: { current: string }) {
  return (
    <section className="shn-map" aria-labelledby="map-h">
      <p className="shn-kicker">همهٔ داستان‌ها</p>
      <h2 id="map-h" className="text-2xl font-black text-gold-bright">نقشهٔ خواندن شاهنامه</h2>
      {eras.map((era) => {
        const list = catalog.filter((e) => e.era === era.id)
        return (
          <div key={era.id} className="shn-map-era">
            <p className="shn-map-era-t">{era.title}<small>{era.kicker}</small></p>
            <ol>
              {list.map((e) => (
                <li key={e.slug}>
                  {e.slug === current ? <span aria-current="page">{e.title}</span> : isStory(e) ? <Link to="/shahnameh/$slug" params={{ slug: e.slug }}>{e.title}</Link> : <span className="is-soon">{e.title}</span>}
                </li>
              ))}
            </ol>
          </div>
        )
      })}
    </section>
  )
}

export function StoryPage({ story }: { story: Story }) {
  const photo = storyPhoto(story)
  const visual = storyVisualFor(story.slug)
  const era = eras.find((e) => e.id === story.era)
  const { prev, next } = neighbors(story.slug)
  const sources = sourcesFor(story.sources)
  const [commentary, setCommentary] = useState<StoryPoemCommentary | null>(null)
  const [open, setOpen] = useState(false)
  const search = useSearch({ from: '/shahnameh/$slug' })
  const navigate = useNavigate({ from: '/shahnameh/$slug' })
  const secretsTab = hasSecrets(story.slug)
  const [tab, setTab] = useState<StoryView>(search.view === 'poem' ? 'poem' : search.view === 'secrets' && secretsTab ? 'secrets' : 'tale')
  const [secrets, setSecrets] = useState<StorySecretsData | null>(null)
  const [poem, setPoem] = useState<StoryPoemText | null>(null)
  const [scrollToPoem, setScrollToPoem] = useState(false)

  useEffect(() => {
    const next = storyViewFromLocation(window.location.search, window.location.hash)
    setTab(next === 'secrets' && !secretsTab ? 'tale' : next)
    if (window.location.hash === '#poem') setScrollToPoem(true)
  }, [secretsTab])

  useEffect(() => {
    if (search.view === 'poem') setTab('poem')
    if (search.view === 'secrets' && secretsTab) setTab('secrets')
  }, [search.view, secretsTab])

  useEffect(() => {
    if (tab !== 'poem' || !scrollToPoem) return
    document.getElementById('poem')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    setScrollToPoem(false)
  }, [tab, scrollToPoem])

  const selectTab = (next: StoryView, opts?: { scroll?: boolean }) => {
    setTab(next)
    if (opts?.scroll && next === 'poem') setScrollToPoem(true)
    void navigate({
      search: next === 'tale' ? {} : { view: next },
      replace: true,
      resetScroll: false,
    })
  }

  useEffect(() => {
    let cancelled = false
    void loadStoryPoem(story.slug).then((data) => {
      if (!cancelled && data) setPoem(data)
    })
    return () => { cancelled = true }
  }, [story.slug])

  // the verse-by-verse commentary is the heaviest part of a story (up to ~100 KB); fetch it only for the poem view
  useEffect(() => {
    if (tab !== 'poem' || commentary?.slug === story.slug) return
    let cancelled = false
    void loadCommentary(story.slug).then((data) => { if (!cancelled) setCommentary(data) })
    return () => { cancelled = true }
  }, [tab, story.slug, commentary?.slug])

  useEffect(() => {
    if (tab !== 'secrets' || secrets?.slug === story.slug) return
    let cancelled = false
    void loadSecrets(story.slug).then((data) => { if (!cancelled && data) setSecrets(data) })
    return () => { cancelled = true }
  }, [tab, story.slug, secrets?.slug])

  return (
    <ShahnamehShell>
      <ShahnamehTransition>
        <div className="shn-folio shn-story-folio">
          <article className="shn-reading">
            <header className={photo ? 'shn-story-hero shn-story-hero-has-art' : 'shn-story-hero'}>
              <div className="shn-hero-atmos" aria-hidden="true">
                <Shamseh className="shn-hero-mark" />
              </div>
              <div className="shn-hero-crumb">{crumb(story)}</div>
              <div className="shn-hero-grid">
                <div className="shn-story-hero-copy">
                  <p className="shn-hero-eyebrow">
                    <span>{era?.kicker}</span>
                    <span>{era?.title}</span>
                    <span>حدود {story.readingMinutes.toLocaleString('fa-IR')} دقیقه مطالعه</span>
                    {visual ? <span>{visual.panels.length.toLocaleString('fa-IR')} صحنهٔ تصویری</span> : null}
                  </p>
                  <h1 className="shn-hero-title font-black text-gilded">{story.title}</h1>
                  <p className="shn-hero-epithet">
                    <span className="shn-hero-epithet-rule" aria-hidden="true" />
                    {story.epithet}
                  </p>
                  <p className="read read-lede shn-hero-lede text-ivory/90">{story.lede}</p>
                  {story.verses[0] ? (
                    <figure className="shn-hero-couplet">
                      <blockquote>
                        <p>{story.verses[0].lines[0]}</p>
                        <p>{story.verses[0].lines[1]}</p>
                      </blockquote>
                      <figcaption>فردوسی</figcaption>
                    </figure>
                  ) : null}
                  <div className="shn-hero-actions">
                    {visual ? (
                      <a href={`#${visual.headingId}`} className="shn-hero-cta">
                        <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 5.5h16v13H4zM4 9h16M4 15h16M8 5.5v13M16 5.5v13" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" /></svg>
                        تماشای داستان تصویری
                      </a>
                    ) : null}
                    <a href={`#${story.sections[0]?.id ?? 'panel-tale'}`} className={visual ? 'shn-hero-cta-ghost' : 'shn-hero-cta'}>خواندن متن شاهنامه</a>
                  </div>
                  {STORY_HISTORY[story.slug] && (
                    <p className="mt-4 text-sm leading-7 text-ivory/70">
                      این صفحه روایت شاهنامه است، جدا از شواهد تاریخی.
                      {' '}
                      <Link to="/king/$slug" params={{ slug: STORY_HISTORY[story.slug].id }} className="text-gold hover:underline">صفحهٔ تاریخی {STORY_HISTORY[story.slug].name}</Link>
                    </p>
                  )}
                {tab === 'tale' && story.sections.length > 1 && (
                  <nav className="shn-toc shn-hero-index" aria-label="بخش‌های این داستان">
                    <span className="shn-toc-k">در این داستان</span>
                    <ol>
                      {story.sections.map((sec, i) => (
                        <li key={sec.id}><a href={`#${sec.id}`}><b>{(i + 1).toLocaleString('fa-IR')}</b>{sec.title}</a></li>
                      ))}
                    </ol>
                  </nav>
                )}
                </div>

                <div className="shn-hero-showcase">
                  {photo ? (
                    <figure className="shn-plate">
                      <div className="shn-plate-frame">
                        <span className="shn-plate-corner is-tr" aria-hidden="true" />
                        <span className="shn-plate-corner is-tl" aria-hidden="true" />
                        <span className="shn-plate-corner is-br" aria-hidden="true" />
                        <span className="shn-plate-corner is-bl" aria-hidden="true" />
                        <button type="button" onClick={() => setOpen(true)} className="shn-plate-open" aria-label={`بزرگ کردن نگارهٔ ${photo.titleFa}`}>
                          <Miniature photo={photo} priority className="shn-story-hero-img" sizes="(max-width: 959px) 88vw, (max-width: 1399px) 30vw, 420px" />
                          <span className="shn-folio-btn" aria-hidden="true">
                          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="m16 16 4.5 4.5M11 8.5v5M8.5 11h5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" /></svg>
                          نگاه نزدیک
                          </span>
                        </button>
                      </div>
                      <figcaption className="shn-plate-caption">
                        <span className="shn-plate-caption-k">نگارهٔ نسخه</span>
                        <span className="shn-plate-caption-t">{photo.titleFa}</span>
                        <span className="shn-plate-caption-m">{photo.manuscript}</span>
                      </figcaption>
                    </figure>
                  ) : (
                    <div className="shn-story-emblem" aria-hidden="true">
                      <p className="shn-rail-kicker">{era?.title}</p>
                      <p className="mt-3 text-3xl font-black text-gold-bright">{story.title}</p>
                    </div>
                  )}
                  {visual ? (
                    <nav className="shn-hero-scenes" aria-label="صحنه‌های تصویری این داستان">
                      <p className="shn-hero-scenes-k">
                        <span>داستان تصویری</span>
                        <a href={`#${visual.headingId}`}>همهٔ {visual.panels.length.toLocaleString('fa-IR')} صحنه</a>
                      </p>
                      <ol>
                        {visual.panels.slice(0, 4).map((panel, i) => (
                          <li key={panel.id}>
                            <a href={`#${panel.id}`}>
                              <span className="shn-hero-scene-thumb" aria-hidden="true">
                                <picture className="contents">
                                  <source type="image/avif" srcSet={storyThumbSrc(visual.slug, panel.images[0].id, 'avif')} />
                                  <img src={storyThumbSrc(visual.slug, panel.images[0].id, 'webp')} width={480} height={270} alt="" loading="lazy" decoding="async" />
                                </picture>
                              </span>
                              <span className="shn-hero-scene-n">{(i + 1).toLocaleString('fa-IR')}</span>
                              <span className="shn-hero-scene-t">{panel.label}</span>
                            </a>
                          </li>
                        ))}
                      </ol>
                    </nav>
                  ) : null}
                </div>
              </div>

            </header>
            {photo ? <FolioLightbox photo={photo} open={open} onClose={() => setOpen(false)} /> : null}

            <div id="poem" className={secretsTab ? 'shn-tabs is-three' : 'shn-tabs'} role="tablist" aria-label={secretsTab ? 'روایت، شعر کامل یا رازها' : 'روایت یا شعر کامل'}>
              <button type="button" role="tab" id="tab-tale" aria-controls="panel-tale" aria-selected={tab === 'tale'} onClick={() => selectTab('tale')}>روایت</button>
              <button type="button" role="tab" id="tab-poem" aria-controls="panel-poem" aria-selected={tab === 'poem'} onClick={() => selectTab('poem')}>
                {poem ? poemTabLabel(poem.coupletCount) : 'شعر کامل'}
              </button>
              {secretsTab && (
                <button type="button" role="tab" id="tab-secrets" aria-controls="panel-secrets" aria-selected={tab === 'secrets'} onClick={() => selectTab('secrets')}>رازها</button>
              )}
            </div>

            {tab === 'tale' ? (
              <div id="panel-tale" role="tabpanel" aria-labelledby="tab-tale" className="shn-codex mt-10">
                {storyVisualFor(story.slug) && <StoryVisual story={storyVisualFor(story.slug)!} />}
                <aside className="shn-read-rail" aria-label="راهنمای خواندن این داستان">
                  <div className="shn-read-rail-card">
                    <p className="shn-read-rail-k">بخش‌های روایت</p>
                    <ol className="shn-read-rail-list">
                      {story.sections.map((sec, i) => (
                        <li key={sec.id}>
                          <a href={`#${sec.id}`}><b>{(i + 1).toLocaleString('fa-IR')}</b><span>{sec.title}</span></a>
                        </li>
                      ))}
                      <li><a href="#verses-h"><b aria-hidden="true">۞</b><span>از زبان فردوسی</span></a></li>
                    </ol>
                    {story.characters.length > 0 && (
                      <>
                        <p className="shn-read-rail-k shn-read-rail-k2">کسان داستان</p>
                        <ul className="shn-read-rail-cast">
                          {story.characters.map((c) => (
                            <li key={c.id}>
                              <a href="#cast-h" title={c.role}>
                                <span className="shn-read-rail-seal" aria-hidden="true">{c.name.trim().charAt(0)}</span>
                                <span className="shn-read-rail-name">{c.name}<small>{c.role}</small></span>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    <button type="button" className="shn-read-rail-poem" onClick={() => selectTab('poem', { scroll: true })}>
                      {poem ? poemTabLabel(poem.coupletCount) : 'شعر کامل فردوسی'}
                    </button>
                  </div>
                </aside>
                {story.sections.map((section) => (
                  <Reveal key={section.id}>
                    <section aria-labelledby={section.id}>
                      <h2 id={section.id} className="text-2xl md:text-3xl font-black text-gold-bright">{section.title}</h2>
                      {section.paragraphs.map((p) => (
                        <p key={p.slice(0, 28)} className="read mt-4 text-ivory/88">{p}</p>
                      ))}
                    </section>
                  </Reveal>
                ))}

                <Reveal>
                  <section aria-labelledby="verses-h" className="mt-14">
                    <h2 id="verses-h" className="text-2xl font-black text-gold-bright text-center">از زبان فردوسی</h2>
                    <p className="read mx-auto mt-3 text-center text-ivory/70 no-justify text-sm">چند بیت شاخص؛ متن کامل را در زبانهٔ «شعر کامل» بخوانید. نقل از گنجور، چاپ مسکو.</p>
                    <div className="mt-6 space-y-5">
                      {story.verses.map((v) => (
                        <figure key={`${v.poemUrl}-${v.n}`} className="shn-verse rounded-3xl px-5 py-6 md:px-8">
                          <blockquote>
                            <p className="text-xl md:text-2xl font-black leading-relaxed">{v.lines[0]}</p>
                            <p className="text-xl md:text-2xl font-black leading-relaxed mt-1">{v.lines[1]}</p>
                          </blockquote>
                          <figcaption className="mt-4 text-sm leading-7 opacity-80">{v.meaning}</figcaption>
                          <p className="mt-3 text-xs opacity-65">
                            <a href={v.poemUrl} className="underline decoration-current/30 hover:opacity-100" target="_blank" rel="noopener noreferrer">{v.poemTitle}</a>
                            {' · '}بیت {v.n.toLocaleString('fa-IR')}
                          </p>
                        </figure>
                      ))}
                    </div>
                    <OpenPoemCard coupletCount={poem?.coupletCount} onOpen={() => selectTab('poem', { scroll: true })} />
                  </section>
                </Reveal>

                <Reveal>
                  <section aria-labelledby="cast-h" className="mt-14">
                    <p className="shn-kicker">تالار شخصیت‌ها</p>
                    <h2 id="cast-h" className="text-2xl font-black text-gold-bright">چه کسانی در این داستان‌اند؟</h2>
                    <ul className="shn-cast">
                      {story.characters.map((c) => (
                        <li key={c.id} className="shn-cast-card">
                          <span className="shn-cast-seal" aria-hidden="true">{c.name.trim().charAt(0)}</span>
                          <div>
                            <p className="shn-cast-name">{c.name}</p>
                            <p className="shn-cast-role">{c.role}</p>
                            <p className="shn-cast-blurb">{c.blurb}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </section>
                </Reveal>

                <div className="mt-14">
                  <InteractiveChoice item={story.interactive} />
                </div>

                {secretsTab && (
                  <button type="button" onClick={() => { selectTab('secrets'); document.getElementById('poem')?.scrollIntoView({ block: 'start' }) }} className="shn-poem-cta mt-14">
                    <p className="text-[0.7rem] font-bold tracking-[0.22em] text-gold">رازهای این داستان</p>
                    <p className="mt-2 text-2xl md:text-3xl font-black text-gold-bright leading-snug">هفت بار می‌شد سهراب نمیرد</p>
                    <p className="read mt-3 text-ivory/80 no-justify">فرش بیت‌های داستان، درهایی که بسته شد، و درفش‌هایی که سهراب از بلندی دید.</p>
                    <span className="mt-5 inline-flex min-h-11 items-center rounded-full bg-gold px-5 py-2 font-bold text-night">دیدن رازها</span>
                  </button>
                )}

                <Reveal>
                  <section aria-labelledby="view-h" className="mt-14 rounded-[2rem] border border-gold/25 bg-gradient-to-br from-gold/10 to-transparent p-6 md:p-8">
                    <p className="text-[0.7rem] font-bold tracking-[0.22em] text-gold">این برداشت ماست</p>
                    <h2 id="view-h" className="mt-2 text-2xl font-black text-gold-bright">نگاه ما</h2>
                    {story.ourView.map((p) => (
                      <p key={p.slice(0, 28)} className="read mt-4 text-ivory/88">{p}</p>
                    ))}
                  </section>
                </Reveal>

                <section aria-labelledby="src-h" className="mt-14">
                  <h2 id="src-h" className="text-xl font-black text-gold">منابع</h2>
                  <ol className="mt-4 space-y-2 list-decimal pr-5 text-sm text-ivory/75">
                    {sources.map((s) => (
                      <li key={s.id} className="leading-7">
                        {s.url ? (
                          <a href={s.url} className="underline decoration-gold/40 hover:text-gold" target="_blank" rel="noopener noreferrer">{s.title}</a>
                        ) : <cite className="not-italic">{s.title}</cite>}
                        {s.author ? <span className="text-ivory/50"> — {s.author}</span> : null}
                      </li>
                    ))}
                  </ol>
                  {photo ? (
                  <div className="mt-6">
                    <PhotoCredit photo={photo} />
                  </div>
                  ) : null}
                </section>

                <OpenPoemCard coupletCount={poem?.coupletCount} onOpen={() => selectTab('poem', { scroll: true })} />
              </div>
            ) : tab === 'secrets' ? (
              <div id="panel-secrets" role="tabpanel" aria-labelledby="tab-secrets">
                {poem && secrets?.slug === story.slug ? (
                  <Suspense fallback={<p className="read mt-10 text-ivory/70">در حال گشودن رازها…</p>}>
                    <StorySecrets slug={story.slug} title={story.title} poem={poem} secrets={secrets} />
                  </Suspense>
                ) : (
                  <p className="read mt-10 text-ivory/70">در حال گشودن رازها…</p>
                )}
              </div>
            ) : poem && commentary?.slug === story.slug ? (
              <div id="panel-poem" role="tabpanel" aria-labelledby="tab-poem" className="mt-10">
                <PoemReader slug={story.slug} title={story.title} poem={poem} commentary={commentary} characters={story.characters} next={next && isStory(next) ? { slug: next.slug, title: next.title } : undefined} />
              </div>
            ) : (
              <p id="panel-poem" role="tabpanel" aria-labelledby="tab-poem" className="read mt-10 text-ivory/70">در حال آوردن متن کامل از گنجور…</p>
            )}

            <Neighbors prev={prev} next={next} />
            <StoryMap current={story.slug} />
          </article>
        </div>

      </ShahnamehTransition>
    </ShahnamehShell>
  )
}
