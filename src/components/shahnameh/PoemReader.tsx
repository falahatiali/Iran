import { useEffect, useMemo, useState } from 'react'
import type { StoryPoemCommentary } from '../../data/shahnameh/commentary'
import { noteKey, verseAnchor } from '../../data/shahnameh/poems/load'
import type { StoryPoemText } from '../../data/shahnameh/poems/types'
import { VerseExplanation } from '../verse/VerseExplanation'
import { VerseReader } from '../verse/VerseReader'
import { Bayt } from '../verse/Bayt'
import { trackSearch } from '../../lib/engagement'

function sceneTitle(title: string) {
  return title.replace(/^بخش\s+[\d۰-۹]+\s*[-–]\s*/, '').replace(/^بخش\s+[\d۰-۹]+\s*/, '')
}

export function PoemReader({
  slug,
  title,
  poem,
  commentary,
  onVisibleKeys,
}: {
  slug: string
  title: string
  poem: StoryPoemText
  commentary: StoryPoemCommentary
  onVisibleKeys?: (keys: string[]) => void
}) {
  const [q, setQ] = useState('')
  const [showAll, setShowAll] = useState(false)
  const complete = commentary.status === 'complete'
  const query = q.trim()

  const scenes = useMemo(() => {
    return poem.poems.map((section) => {
      const couplets = query
        ? section.couplets.filter((c) => {
            const hay = `${c.a} ${c.b} ${commentary.notes[noteKey(section.ganjoorId, c.n)]?.meaning ?? ''}`
            return hay.includes(query)
          })
        : section.couplets
      return { section, couplets, title: sceneTitle(section.title) }
    }).filter((s) => s.couplets.length > 0)
  }, [poem, query, commentary.notes])

  useEffect(() => {
    const id = decodeURIComponent(window.location.hash.replace(/^#/, ''))
    if (!id.startsWith('v-')) return
    const el = document.getElementById(id)
    el?.scrollIntoView({ block: 'center' })
  }, [poem.slug, scenes.length])

  useEffect(() => {
    if (!onVisibleKeys) return
    const nodes = Array.from(document.querySelectorAll<HTMLElement>('[data-note-key]'))
    const io = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).map((e) => (e.target as HTMLElement).dataset.noteKey).filter((k): k is string => Boolean(k))
      if (visible.length) onVisibleKeys(visible)
    }, { rootMargin: '-20% 0px -45% 0px', threshold: 0.2 })
    for (const n of nodes) io.observe(n)
    return () => io.disconnect()
  }, [onVisibleKeys, scenes])

  return (
    <div>
      <header className="rounded-[1.6rem] border border-gold/25 bg-night/30 px-5 py-5 md:px-7">
        <p className="text-[0.7rem] font-bold tracking-[0.2em] text-gold">شعر کامل فردوسی</p>
        <p className="read mt-3 text-ivory/80">
          متن عیناً از گنجور آمده است، بر پایهٔ چاپ مسکو: {poem.coupletCount.toLocaleString('fa-IR')} بیت در {poem.poemCount.toLocaleString('fa-IR')} بخش.
          {!complete ? ' توضیح بیت‌به‌بیت این داستان هنوز در کار است؛ شعر را می‌توانید همین حالا بخوانید.' : ' توضیح هر بیت برداشت این سایت است، نه سخن فردوسی.'}
        </p>
        <p className="mt-2 text-xs text-ivory/55">منبع: {poem.edition} · {poem.source}</p>
        <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center">
          <label className="flex-1">
            <span className="sr-only">جست‌وجو در شعر</span>
            <input
              value={q}
              onChange={(e) => { setQ(e.target.value); trackSearch(e.target.value, 'shahnameh') }}
              placeholder="جست‌وجو در بیت‌ها…"
              className="w-full rounded-full border border-gold/25 bg-night/40 px-4 py-2.5 outline-none focus:border-gold min-h-11"
            />
          </label>
          <button type="button" className="glass rounded-full px-5 py-2.5 text-sm min-h-11" onClick={() => setShowAll((v) => !v)} aria-pressed={showAll}>
            {showAll ? 'بستن توضیح‌ها' : 'نمایش همهٔ توضیح‌ها'}
          </button>
        </div>
      </header>

      {scenes.length === 0 && (
        <p className="read mt-8 text-ivory/70">در این داستان بیتی با این جست‌وجو پیدا نشد.</p>
      )}

      <div className="mt-8">
        <VerseReader cite={`فردوسی، شاهنامه، ${title}`} path={`/shahnameh/${slug}`} book="shahnameh" native="night">
          {scenes.map(({ section, couplets, title: sceneName }) => (
            <section key={section.ganjoorId} id={`scene-${section.ganjoorId}`} className="vr-scene" aria-labelledby={`scene-h-${section.ganjoorId}`}>
              <h3 id={`scene-h-${section.ganjoorId}`} className="vr-scene-h">{sceneName}</h3>
              <p className="vr-scene-src">
                <a href={section.url} target="_blank" rel="noopener noreferrer">{section.title}</a>
                {' · '}بیت {section.range.from.toLocaleString('fa-IR')} تا {section.range.to.toLocaleString('fa-IR')}
              </p>
              <ol className="vr-list">
                {couplets.map((c) => {
                  const key = noteKey(section.ganjoorId, c.n)
                  const note = commentary.notes[key]
                  const id = verseAnchor(section.ganjoorId, c.n)
                  return (
                    <Bayt
                      key={id}
                      id={id}
                      n={c.n}
                      noteKey={key}
                      lines={[c.a, c.b]}
                      open={showAll}
                      note={note && <VerseExplanation note={note} bare />}
                    />
                  )
                })}
              </ol>
            </section>
          ))}
        </VerseReader>
      </div>
    </div>
  )
}
