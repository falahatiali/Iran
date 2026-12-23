/* «رازها»: the third tab of a Shahnameh story. The carpet of its bayts («تار و پود»), the doors that were
 * shut («هفت درِ بسته») and the banners of the camp. Every verse on this tab is printed from the poem text. */
import { useCallback, useMemo, useRef, useState, type FormEvent } from 'react'
import type { StoryPoemText } from '../../../data/shahnameh/poems/types'
import { verseAnchor } from '../../../data/shahnameh/poems/load'
import type { Banner, ClosedDoor, Knowing, StorySecrets as Secrets, VerseRef } from '../../../data/shahnameh/secrets/types'
import { track } from '../../../lib/engagement'
import { countWord, knotAt, knotsWith, longestGap, weave, wordsOf, type Knot } from '../../../lib/shahnamehWeave'
import './secrets.css'

const fa = (n: number) => n.toLocaleString('fa-IR')

const KNOWING: Record<Knowing, string> = {
  knows: 'می‌داند',
  hides: 'پنهان می‌کند',
  suspects: 'گمان می‌برد',
  unaware: 'نمی‌داند',
}

type Lit = { label: string; hits: number[]; note?: string; word?: string }

function sceneTitle(title: string) {
  return title.replace(/^بخش\s+[\d۰-۹]+\s*[-–]\s*/, '')
}

function poemHref(slug: string, k: Knot) {
  return `/shahnameh/${slug}?view=poem#${verseAnchor(k.ganjoorId, k.n)}`
}

function Verses({ slug, knots, refs }: { slug: string; knots: Knot[]; refs: VerseRef[] }) {
  const found = refs.map((r) => knotAt(knots, r.ganjoorId, r.n)).filter((k): k is Knot => Boolean(k))
  if (found.length === 0) return null
  return (
    <figure className="raz-verses">
      <figcaption>متن فردوسی</figcaption>
      {found.map((k) => (
        <blockquote key={k.i}>
          <p>{k.a}</p>
          <p>{k.b}</p>
          <a href={poemHref(slug, k)}>بخش {fa(k.part)}، بیت {fa(k.n)}</a>
        </blockquote>
      ))}
    </figure>
  )
}

function Carpet({
  slug, poem, knots, lit, picked, onPick,
}: {
  slug: string
  poem: StoryPoemText
  knots: Knot[]
  lit: Lit | null
  picked: number | null
  onPick: (i: number) => void
}) {
  const on = useMemo(() => new Set(lit?.hits ?? []), [lit])
  const chosen = picked ? knots[picked - 1] : undefined
  const gap = lit && lit.hits.length > 1 ? longestGap(lit.hits) : null
  return (
    <div className="raz-carpet-wrap">
      <div className={lit ? 'raz-carpet is-lit' : 'raz-carpet'} role="group" aria-label={`فرش داستان: ${fa(knots.length)} بیت`}>
        {knots.map((k) => (
          <button
            key={k.i}
            type="button"
            tabIndex={on.has(k.i) || k.i === picked ? 0 : -1}
            className={`raz-knot${k.part % 2 ? '' : ' is-even'}${on.has(k.i) ? ' is-on' : ''}${k.i === picked ? ' is-picked' : ''}`}
            aria-label={`بیت ${fa(k.i)}`}
            aria-pressed={k.i === picked}
            onClick={() => onPick(k.i)}
          />
        ))}
      </div>

      <div className="raz-carpet-read" aria-live="polite">
        {lit ? (
          <p className="raz-count">
            <b>{lit.label}</b>
            {' '}
            {lit.hits.length === 0 ? 'در این داستان نیامده است.' : `در ${fa(lit.hits.length)} بیت از ${fa(knots.length)} بیت.`}
            {lit.word && lit.hits.length > 0 ? ` خودِ واژه ${fa(countWord(knots, lit.word))} بار آمده است.` : ''}
            {gap && gap.between > 0 ? ` بلندترین فاصله میان دو گرهٔ روشن ${fa(gap.between)} بیت است، از بیت ${fa(gap.from)} تا بیت ${fa(gap.to)}.` : ''}
          </p>
        ) : (
          <p className="raz-count">{fa(knots.length)} گره در {fa(poem.poems.length)} بخش. نوارهای دورنگ، بخش‌های داستان‌اند.</p>
        )}
        {lit?.note ? <p className="raz-note">{lit.note}</p> : null}

        {chosen ? (
          <figure className="raz-picked">
            <figcaption>بیت {fa(chosen.i)} · {sceneTitle(poem.poems[chosen.part - 1].title)}</figcaption>
            <blockquote>
              <p>{chosen.a}</p>
              <p>{chosen.b}</p>
            </blockquote>
            <a href={poemHref(slug, chosen)}>خواندن این بیت با معنی در شعر کامل</a>
          </figure>
        ) : null}

        {lit && lit.hits.length > 0 && lit.hits.length <= 24 ? (
          <ol className="raz-hits">
            {lit.hits.map((i) => {
              const k = knots[i - 1]
              return (
                <li key={i}>
                  <button type="button" onClick={() => onPick(i)} aria-pressed={i === picked}>
                    <span>بیت {fa(i)}</span>
                    {k.a} / {k.b}
                  </button>
                </li>
              )
            })}
          </ol>
        ) : null}
      </div>
    </div>
  )
}

function Door({ slug, knots, door, at, onShow }: { slug: string; knots: Knot[]; door: ClosedDoor; at: number; onShow: (door: ClosedDoor) => void }) {
  return (
    <li className="raz-door" id={`raz-${door.id}`}>
      <span className="raz-door-arch" aria-hidden="true">{fa(at)}</span>
      <div className="raz-door-body">
        <h3>{door.title}</h3>
        <p className="raz-door-closer">دستی که در را بست: <b>{door.closer}</b></p>
        {door.what.map((p) => <p key={p.slice(0, 24)} className="read raz-p">{p}</p>)}
        <Verses slug={slug} knots={knots} refs={door.verses} />
        <div className="raz-know">
          <p className="raz-know-t">در این لحظه چه کسی چه می‌دانست؟</p>
          <ul>
            {door.witnesses.map((w) => (
              <li key={w.who} className={`raz-know-${w.state}`}>
                <b>{w.who}</b>
                <i>{KNOWING[w.state]}</i>
                <span>{w.note}</span>
              </li>
            ))}
          </ul>
        </div>
        <button type="button" className="raz-link" onClick={() => onShow(door)}>این در را روی فرش ببین</button>
      </div>
    </li>
  )
}

function BannerCard({ slug, knots, banner }: { slug: string; knots: Knot[]; banner: Banner }) {
  const [shown, setShown] = useState(!banner.hidden)
  return (
    <li className="raz-banner">
      <div className="raz-flag" style={{ background: banner.cloth, color: banner.ink }}>
        <span>{banner.device}</span>
      </div>
      <p className="raz-banner-tent">{banner.tent ? `سراپردهٔ ${banner.tent}` : 'رنگ سراپرده در متن نیامده'}</p>
      <p className="raz-banner-said"><span>هجیر گفت:</span> {banner.said}</p>
      {banner.hidden ? (
        shown
          ? <p className="raz-banner-owner is-truth">این درفشِ <b>{banner.owner}</b> بود.</p>
          : <button type="button" className="raz-link" onClick={() => { setShown(true); track('shahnameh_secret', { story: slug, what: 'banner_reveal' }) }}>این درفشِ که بود؟</button>
      ) : (
        <p className="raz-banner-owner"><b>{banner.owner}</b></p>
      )}
      <details>
        <summary>بیت‌های این درفش</summary>
        <Verses slug={slug} knots={knots} refs={banner.verses} />
      </details>
    </li>
  )
}

export default function StorySecrets({ slug, title, poem, secrets }: { slug: string; title: string; poem: StoryPoemText; secrets: Secrets }) {
  const knots = useMemo(() => weave(poem), [poem])
  const first = secrets.weave.presets[0]
  const [lit, setLit] = useState<Lit | null>(() => (first ? { label: first.label, hits: knotsWith(weave(poem), first.words), note: first.note } : null))
  const [picked, setPicked] = useState<number | null>(null)
  const [active, setActive] = useState<string | null>(first?.id ?? null)
  const [q, setQ] = useState('')
  const carpet = useRef<HTMLElement>(null)

  const choose = useCallback((id: string) => {
    const preset = secrets.weave.presets.find((p) => p.id === id)
    if (!preset) return
    const hits = knotsWith(knots, preset.words)
    setLit({ label: preset.label, hits, note: preset.note, word: preset.words.length === 1 ? preset.words[0] : undefined })
    setActive(id)
    setPicked(hits.length <= 4 ? hits[hits.length - 1] ?? null : null)
    track('shahnameh_secret', { story: slug, what: 'weave_preset', id })
  }, [knots, secrets, slug])

  const search = useCallback((e: FormEvent) => {
    e.preventDefault()
    const words = wordsOf(q)
    if (words.length === 0) return
    setLit({ label: `«${words.join('» و «')}»`, hits: knotsWith(knots, words), word: words.length === 1 ? words[0] : undefined })
    setActive(null)
    setPicked(null)
    track('shahnameh_secret', { story: slug, what: 'weave_search' })
  }, [knots, q, slug])

  const showDoor = useCallback((door: ClosedDoor) => {
    const hits = door.verses.map((r) => knotAt(knots, r.ganjoorId, r.n)?.i).filter((i): i is number => Boolean(i)).sort((a, b) => a - b)
    setLit({ label: `درِ «${door.title}»`, hits })
    setActive(null)
    setPicked(hits[0] ?? null)
    carpet.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    track('shahnameh_secret', { story: slug, what: 'door_on_carpet', id: door.id })
  }, [knots, slug])

  return (
    <div className="raz">
      <p className="read read-lede raz-lede">{secrets.lede}</p>

      <section ref={carpet} id="raz-weave" aria-labelledby="raz-weave-h" className="raz-section">
        <p className="shn-kicker">تار و پود</p>
        <h2 id="raz-weave-h">فرشِ {title}</h2>
        <p className="read raz-p">{secrets.weave.intro}</p>
        <div className="raz-presets" role="group" aria-label="واژه‌های آماده">
          {secrets.weave.presets.map((p) => (
            <button key={p.id} type="button" aria-pressed={active === p.id} onClick={() => choose(p.id)}>{p.label}</button>
          ))}
        </div>
        <form className="raz-search" onSubmit={search}>
          <label htmlFor="raz-q">واژهٔ دلخواه</label>
          <input id="raz-q" value={q} onChange={(e) => setQ(e.target.value)} placeholder="مثلاً دل، یا خنجر" inputMode="text" autoComplete="off" />
          <button type="submit">بگرد</button>
        </form>
        <Carpet slug={slug} poem={poem} knots={knots} lit={lit} picked={picked} onPick={setPicked} />
        <p className="raz-small">شمارش از روی همین متن است (گنجور، چاپ مسکو) و واژه را همان‌گونه که نوشته شده می‌شمارد. «پدرش» و «پدر» دو واژه‌اند.</p>
      </section>

      <section id="raz-doors" aria-labelledby="raz-doors-h" className="raz-section">
        <p className="shn-kicker">کالبدشکافی یک تراژدی</p>
        <h2 id="raz-doors-h">{fa(secrets.doors.list.length)} درِ بسته</h2>
        <p className="read raz-p">{secrets.doors.intro}</p>

        <div className="raz-lock">
          <h3>{secrets.doors.lock.title}</h3>
          <p className="read raz-p">{secrets.doors.lock.what}</p>
          <Verses slug={slug} knots={knots} refs={secrets.doors.lock.verses} />
        </div>

        <ol className="raz-doors">
          {secrets.doors.list.map((door, i) => <Door key={door.id} slug={slug} knots={knots} door={door} at={i + 1} onShow={showDoor} />)}
        </ol>

        <div className="raz-fate">
          <h3>سرنوشت، به گفتهٔ فردوسی</h3>
          <p className="read raz-p">{secrets.doors.fate.what}</p>
          <Verses slug={slug} knots={knots} refs={secrets.doors.fate.verses} />
        </div>

        <div className="raz-ours">
          <p className="raz-ours-k">این برداشت ماست</p>
          <h3>چه کسی در را می‌بندد؟</h3>
          {secrets.doors.ourReading.map((p) => <p key={p.slice(0, 24)} className="read raz-p">{p}</p>)}
        </div>
      </section>

      <section id="raz-banners" aria-labelledby="raz-banners-h" className="raz-section">
        <p className="shn-kicker">نشان پهلوانان</p>
        <h2 id="raz-banners-h">درفش‌های لشکرگاه ایران</h2>
        <p className="read raz-p">{secrets.banners.intro}</p>
        <ul className="raz-banners">
          {secrets.banners.list.map((b) => <BannerCard key={b.id} slug={slug} knots={knots} banner={b} />)}
        </ul>
        <div className="raz-fate">
          <h3>چرا هجیر نگفت؟</h3>
          <p className="read raz-p">{secrets.banners.reason.what}</p>
          <Verses slug={slug} knots={knots} refs={secrets.banners.reason.verses} />
        </div>
      </section>
    </div>
  )
}
