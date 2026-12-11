import type { FeaturedKing, KeyFact, MapEvent } from '../../data/featured/types'
import type { Locale } from '../../lib/i18n'
import { CERTAINTY_LABEL } from '../../lib/certainty'
import { QuoteCardButton } from '../og/QuoteCardButton'
import { KingLens, KingStory } from './KingStory'

const T = {
  fa: { facts: 'در یک نگاه', life: 'گاه‌شمار زندگی', lifeNote: 'هر گام با درجهٔ اطمینان و منبعش؛ برای جزئیات به نقشهٔ متحرک و بخش‌های پرونده بروید.', src: 'منبع', scroll: 'گاه‌شمار زندگی؛ برای دیدن همه، به پهلو بلغزانید', quoteNote: 'ترجمهٔ انگلیسی منتشرشده؛ برگردان فارسی از ماست.' },
  en: { facts: 'At a glance', life: 'Life timeline', lifeNote: 'Each step with its certainty and source; the animated map and the dossier sections give the details.', src: 'Source', scroll: 'Life timeline; scroll sideways to see all', quoteNote: '' },
}

const tone: Record<MapEvent['certainty'], string> = {
  secure: 'border-turquoise-soft/50 text-turquoise-soft',
  probable: 'border-gold/50 text-gold-bright',
  disputed: 'border-amber-300/60 text-amber-200',
}

function Refs({ ids, author, label }: { ids: string[]; author: (id: string) => string; label: string }) {
  return (
    <p className="mt-2 text-[0.7rem] leading-5 text-ivory/50">
      {label}: {ids.map((id, k) => <span key={id}>{k > 0 && ' · '}<a href={`#src-${id}`} className="text-gold/90 hover:underline">{author(id)}</a></span>)}
    </p>
  )
}

function Facts({ facts, locale, author }: { facts: KeyFact[]; locale: Locale; author: (id: string) => string }) {
  return (
    <section aria-labelledby="facts-h" className="mx-auto max-w-6xl px-4 pt-12">
      <h2 id="facts-h" className="text-sm font-bold tracking-[0.2em] text-turquoise-soft">{T[locale].facts}</h2>
      <dl className="mt-4 grid grid-cols-2 gap-2.5 sm:gap-3 lg:grid-cols-4">
        {facts.map((f) => (
          <div key={f.label.en} className="glass rounded-2xl p-3.5 sm:p-4 transition-colors hover:border-gold/60">
            <dt className="text-xs text-ivory/60">{f.label[locale]}</dt>
            <dd className="mt-1.5 text-sm sm:text-base font-bold leading-6 sm:leading-7 text-ivory">{f.value[locale]}</dd>
            <dd><Refs ids={f.sources} author={author} label={T[locale].src} /></dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

/** The king's sourced map events as a path through his life: a row on wide screens, a column on phones. */
function LifePath({ events, locale, author, accent }: { events: MapEvent[]; locale: Locale; author: (id: string) => string; accent: string }) {
  const t = T[locale]
  return (
    <section aria-labelledby="life-h" className="mx-auto max-w-6xl px-4 pt-14">
      <h2 id="life-h" className="text-3xl md:text-4xl font-black text-gilded leading-[1.4]">{t.life}</h2>
      <p className="mt-2 text-sm text-ivory/65">{t.lifeNote}</p>
      <div className="life-path mt-8" tabIndex={0} role="region" aria-label={t.scroll}>
        <ol className="life-track">
          {events.map((e) => (
            <li key={e.id} className="life-step">
              <span aria-hidden="true" className="life-dot" style={{ background: accent }} />
              <article className="glass rounded-2xl p-4 h-full">
                <p className="text-sm font-black text-gold-bright">{e.when[locale]}</p>
                <h3 className="mt-1 font-bold leading-7">{e.title[locale]}</h3>
                <p className="mt-2 text-sm leading-7 text-ivory/75">{e.body[locale]}</p>
                <p className={`mt-3 inline-flex rounded-full border px-2.5 py-0.5 text-[0.7rem] font-bold ${tone[e.certainty]}`}>{CERTAINTY_LABEL[locale][e.certainty]}</p>
                <Refs ids={e.sources} author={author} label={t.src} />
              </article>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

function PullQuotes({ pq, locale, author, slug, name }: { pq: NonNullable<FeaturedKing['pullQuotes']>; locale: Locale; author: (id: string) => string; slug?: string; name: string }) {
  const isFa = locale === 'fa'
  return (
    <section aria-labelledby="pq-h" className="relative mt-16 overflow-hidden border-y border-gold/15 bg-gradient-to-b from-lapis/40 via-night to-night">
      <div className="mx-auto max-w-6xl px-4 py-14 md:py-20 grid gap-10 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)] items-start">
        <div className="lg:sticky lg:top-24">
          <h2 id="pq-h" className="text-3xl md:text-4xl font-black text-gilded leading-[1.4]">{pq.title[locale]}</h2>
          {pq.intro && <p className="mt-3 text-sm leading-7 text-ivory/70">{pq.intro[locale]}</p>}
          {pq.image && (
            <figure className="mt-6">
              <img src={pq.image.src} alt={pq.image.caption[locale]} loading="lazy" decoding="async" width={1280} height={853} className="w-full rounded-2xl border border-gold/25 object-cover aspect-[4/3]" />
              <figcaption className="mt-2 text-[0.7rem] leading-5 text-ivory/55">{pq.image.caption[locale]} · <a href={pq.image.page} className="text-gold hover:underline" rel="noopener noreferrer" target="_blank">{pq.image.author}</a>, {pq.image.licenseUrl ? <a href={pq.image.licenseUrl} rel="license noopener noreferrer" target="_blank" className="hover:underline">{pq.image.license}</a> : pq.image.license}</figcaption>
            </figure>
          )}
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          {pq.quotes.map((q, i) => (
            <figure key={q.ref} className={`pull-quote glass rounded-3xl p-6 md:p-7 ${i === 0 || (i === pq.quotes.length - 1 && i % 2 === 1) ? 'md:col-span-2' : ''}`}>
              <span aria-hidden="true" className="block text-6xl leading-none text-gold/40 font-serif">“</span>
              <blockquote>
                {isFa && <p lang="fa" className={`font-bold text-ivory leading-[1.9] ${i === 0 ? 'text-2xl md:text-3xl' : 'text-xl'}`}>{q.fa}</p>}
                <p dir="ltr" lang={q.lang ?? 'en'} className={`font-serif text-ivory/70 text-left leading-7 ${isFa ? 'mt-4 text-sm' : 'text-xl'}`}>{q.text}</p>
              </blockquote>
              <figcaption className="mt-4 text-[0.7rem] leading-5 text-ivory/50">{q.ref} · <a href={`#src-${q.source}`} className="text-gold hover:underline">{author(q.source)}</a>{isFa && ` · ${T.fa.quoteNote}`}{isFa && slug && <QuoteCardButton slug={slug} quote={q} name={name} />}</figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  )
}

/** Flagship opening for a featured king: key facts, the plain story and the site's reading, the sourced life path and pull quotes, each only when the data has it. */
export function FlagshipIntro({ king, locale, accent }: { king: FeaturedKing; locale: Locale; accent: string }) {
  const author = (id: string) => king.sources.find((x) => x.id === id)?.author.split(',')[0] ?? id
  return (
    <div lang={locale} dir={locale === 'fa' ? 'rtl' : 'ltr'}>
      {king.keyFacts?.length ? <Facts facts={king.keyFacts} locale={locale} author={author} /> : null}
      {king.story && <KingStory story={king.story} locale={locale} author={author} />}
      {king.lens && <KingLens lens={king.lens} locale={locale} author={author} />}
      {king.events.length >= 4 && <LifePath events={king.events} locale={locale} author={author} accent={accent} />}
      {king.pullQuotes && <PullQuotes pq={king.pullQuotes} locale={locale} author={author} slug={king.slug} name={king.name.fa} />}
    </div>
  )
}
