import { useNavigate, useRouterState } from '@tanstack/react-router'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { getOverview, type Overview } from '../server/api'
import { normalize } from '../lib/search'
import { localeFromPath } from '../lib/i18n'
import { range, year } from '../lib/format'
import { placeForEventTitle, places } from '../data/places'
import { epithetSearchText, nicknamesFor } from '../data/epithets'
import { isFeaturedKing } from '../data/featured/slugs'
import { SITE_PAGES } from '../lib/sitePages'
import { trackSearch } from '../lib/engagement'
import type { CharacterAnswer } from '../lib/shahnameh/searchCard'

// the Shahnameh people index: a small chunk of its own, asked for when the dialog first opens
let answerer: Promise<(q: string) => CharacterAnswer | null> | undefined
const loadAnswerer = () => (answerer ??= import('../lib/shahnameh/searchCard').then((m) => m.characterAnswer).catch((e: unknown) => { answerer = undefined; throw e }))
const faNum = (n: number) => n.toLocaleString('fa-IR')

type Hit =
  | { kind: 'dynasty'; key: string; label: string; sub: string; slug: string }
  | { kind: 'ruler'; key: string; label: string; sub: string; slug: string }
  | { kind: 'event'; key: string; label: string; sub: string; slug: string }
  /** for pages, `slug` holds the target path */
  | { kind: 'page'; key: string; label: string; sub: string; slug: string }
  | { kind: 'place'; key: string; label: string; sub: string; slug: string }

// Fetched once, on first use (or on hover/focus of the search button), instead of riding along with every page.
let overview: Promise<Overview> | undefined
export function prefetchSearchIndex(): Promise<Overview> {
  overview ??= getOverview().catch((e: unknown) => { overview = undefined; throw e })
  return overview
}

function useOverview(): Overview | null {
  const [data, setData] = useState<Overview | null>(null)
  useEffect(() => {
    let live = true
    prefetchSearchIndex().then((d) => { if (live) setData(d) }, () => { /* offline: the dialog still searches site pages */ })
    return () => { live = false }
  }, [])
  return data
}

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const data = useOverview()
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const [answerOf, setAnswerOf] = useState<((q: string) => CharacterAnswer | null) | null>(null)
  useEffect(() => {
    if (!open || answerOf) return
    let live = true
    loadAnswerer().then((fn) => { if (live) setAnswerOf(() => fn) }, () => { /* offline: search works without the card */ })
    return () => { live = false }
  }, [open, answerOf])
  const input = useRef<HTMLInputElement>(null)
  const navigate = useNavigate()
  const locale = useRouterState({ select: (s) => localeFromPath(s.location.pathname) })
  const en = locale === 'en'
  const index = useMemo(() => {
    const dynasties = data?.dynasties ?? []
    const names = new Map(dynasties.map((d) => [d.slug, d.name]))
    const all: (Hit & { hay: string })[] = []
    for (const d of dynasties) {
      all.push({ kind: 'dynasty', key: `d-${d.slug}`, label: en ? d.latin : d.name, sub: range(d.start, d.end), slug: d.slug, hay: normalize(`${d.name} ${d.latin}`) })
      for (const r of d.rulers) all.push({ kind: 'ruler', key: `r-${r.id}`, label: en ? r.latin : r.name, sub: [en ? d.latin : d.name, range(r.start, r.end), ...nicknamesFor(r.id).map((e) => `«${en ? e.en : e.fa}»`)].join(' · '), slug: r.id, hay: normalize(`${r.name} ${r.latin} ${epithetSearchText(r.id)}`) })
    }
    for (const e of data?.events ?? []) all.push({ kind: 'event', key: `e-${e.id}`, label: e.title, sub: `${names.get(e.dynastySlug)} · ${year(e.year)}`, slug: e.dynastySlug, hay: normalize(e.title) })
    for (const p of Object.values(places)) all.push({ kind: 'place', key: `pl-${p.slug}`, label: en ? p.name.en : p.name.fa, sub: en ? p.name.fa : p.name.en, slug: p.slug, hay: normalize([p.name.fa, p.name.en, ...p.aliases].join(' ')) })
    for (const p of SITE_PAGES) {
      if (!p.searchable) continue
      const view = en && p.en ? p.en : p.fa
      all.push({ kind: 'page', key: `p-${p.key}`, label: view.label, sub: view.sub, slug: view.path, hay: normalize([p.fa.label, p.en?.label ?? '', p.keywords ?? ''].join(' ')) })
    }
    return all
  }, [data, en])
  const nq = normalize(q)
  // places first: a topic page beats a same-named ruler (e.g. بیستون the monument vs. the Ziyarid ruler)
  const hits = nq ? index.filter((h) => h.hay.includes(nq)).sort((a, b) => Number(b.kind === 'place') - Number(a.kind === 'place')).slice(0, 30) : []

  useEffect(() => { if (open) { setQ(''); setTimeout(() => input.current?.focus(), 30) } }, [open])
  useEffect(() => setSel(0), [q])

  const answer = !en && answerOf ? answerOf(q) : null
  const openDossier = (id: string) => { onClose(); void navigate({ to: '/shahnameh/character/$slug', params: { slug: id } }) }

  const go = (h: Hit) => {
    onClose()
    if (h.kind === 'ruler') {
      if (en && isFeaturedKing(h.slug)) void navigate({ to: '/en/king/$slug', params: { slug: h.slug } })
      else void navigate({ to: '/king/$slug', params: { slug: h.slug } })
    }
    else if (h.kind === 'page') void navigate({ href: h.slug })
    else if (h.kind === 'place') void navigate(en ? { to: '/en/place/$slug', params: { slug: h.slug } } : { to: '/place/$slug', params: { slug: h.slug } })
    else if (h.kind === 'event') {
      const pl = placeForEventTitle(h.label)
      if (pl) void navigate({ to: '/place/$slug', params: { slug: pl.slug } })
      else void navigate({ to: '/timeline', search: { q: h.label } })
    }
    else void navigate({ to: '/dynasty/$slug', params: { slug: h.slug } })
  }
  const openTimeline = () => {
    onClose()
    void navigate({ to: '/timeline', search: { q } })
  }
  const label = en
    ? { dynasty: 'Dynasty', ruler: 'Ruler', event: 'Event', page: 'Page', place: 'Place' }
    : { dynasty: 'دودمان', ruler: 'فرمانروا', event: 'رویداد', page: 'صفحه', place: 'مکان و اثر' }

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-start justify-center bg-night/70 backdrop-blur-sm p-4 pt-[12vh]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div role="dialog" aria-modal="true" aria-label={en ? 'Search' : 'جست‌وجو'} className="glass w-full max-w-xl rounded-2xl overflow-hidden bg-lapis/80"
            initial={{ y: -20, scale: 0.97 }} animate={{ y: 0, scale: 1 }} exit={{ y: -10, scale: 0.98 }} onClick={(e) => e.stopPropagation()}
            onKeyDown={(e) => {
              if (e.key === 'Escape') onClose()
              if (e.key === 'ArrowDown') { e.preventDefault(); setSel((s) => Math.min(s + 1, hits.length - 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setSel((s) => Math.max(s - 1, 0)) }
              if (e.key === 'Enter' && hits[sel]) go(hits[sel])
              else if (e.key === 'Enter' && answer) openDossier(answer.id)
              else if (e.key === 'Enter' && q.trim()) openTimeline()
            }}>
            <label className="flex items-center gap-3 px-5 border-b border-gold/20">
              <span aria-hidden="true" className="text-gold">⌕</span>
              <span className="sr-only">{en ? 'Search for a king, dynasty or event' : 'جست‌وجوی پادشاه، دودمان یا رویداد'}</span>
              <input ref={input} value={q} onChange={(e) => { setQ(e.target.value); trackSearch(e.target.value, 'site') }} placeholder={en ? 'A king, dynasty or event… (Cyrus, Abbas, Chaldiran)' : 'نام پادشاه، دودمان یا رویداد… (مثلاً کوروش، Abbas، چالدران)'}
                className="w-full bg-transparent py-4 outline-none placeholder:text-ivory/40" role="combobox" aria-expanded={hits.length > 0} aria-controls="search-results" aria-activedescendant={hits[sel]?.key} />
              <kbd className="text-xs text-ivory/40 border border-ivory/20 rounded px-1.5">Esc</kbd>
            </label>
            {answer && (
              <button type="button" data-testid="shahnameh-answer" onClick={() => openDossier(answer.id)} className="block w-full text-start px-5 py-3 border-b border-gold/20 bg-gold/10 hover:bg-gold/20 min-h-11">
                <span className="block text-[0.7rem] font-bold text-gold">پروندهٔ شاهنامه</span>
                <span className="block mt-0.5 font-black text-lg">{answer.name}<span className="ms-2 text-xs font-normal text-ivory/65">{answer.role}</span></span>
                <span className="block mt-0.5 text-sm text-ivory/85">
                  {answer.bayts > 0
                    ? `نام او در ${faNum(answer.bayts)} بیت و ${faNum(answer.stories)} داستان آمده است${answer.top ? `؛ بیشتر در «${answer.top}»` : ''}.`
                    : 'رشتهٔ تبار و نزدیکان او را ببین.'}
                </span>
                <span className="block mt-0.5 text-xs text-ivory/55">شمارش در {faNum(answer.storyCount)} داستان موجود در سایت · باز کردن پرونده ←</span>
              </button>
            )}
            <ul id="search-results" role="listbox" className="max-h-[55vh] overflow-y-auto p-2">
              {q && hits.length === 0 && !answer && (
                <li className="p-4 text-ivory/65 text-center">
                  {en ? 'No results found.' : 'نتیجه‌ای یافت نشد.'}
                  <button type="button" onClick={openTimeline} className="block mx-auto mt-3 text-gold hover:underline min-h-11">{en ? 'Search the timeline' : 'جست‌وجو در گاه‌شمار'}</button>
                </li>
              )}
              {hits.map((h, i) => (
                <li key={h.key} id={h.key} role="option" aria-selected={i === sel}>
                  <button onMouseEnter={() => setSel(i)} onClick={() => go(h)} className={`w-full text-start flex items-center justify-between gap-3 rounded-xl px-4 py-2.5 transition-colors min-h-11 ${i === sel ? 'bg-gold/15' : ''}`}>
                    <span><span className="block font-medium">{h.label}</span><span className="block text-xs text-ivory/65">{h.sub}</span></span>
                    <span className="text-[0.7rem] rounded-full border border-turquoise/40 text-turquoise-soft px-2 py-0.5 shrink-0">{label[h.kind]}</span>
                  </button>
                </li>
              ))}
              {q.trim() !== '' && (
                <li className="px-4 py-2">
                  <button type="button" onClick={openTimeline} className="text-sm text-gold hover:underline min-h-11">
                    {en ? `Search the timeline for “${q}”` : `جست‌وجو در گاه‌شمار برای «${q}»`}
                  </button>
                </li>
              )}
            </ul>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

