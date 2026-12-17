/* «کارت تبریک»: the reader picks a verse the site holds, a design and a greeting line, may write who it is for and
 * who it is from, and gets the card as an image in four sizes. The image is drawn by the server
 * (server/greeting/cardRender.ts); this page only builds its link. The names live only in that link, cleaned
 * (lib/birthday/cardName.ts), and are never stored or sent to analytics. Every step is reported through
 * lib/share/steps.ts so the admin can see how far readers get. */
import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { cleanName, NAME_MAX } from '../../lib/birthday/cardName'
import { POET_NAME, versesFor, verseById, type GreetingVerse, type Occasion, type Poet } from '../../data/greeting/verses'
import {
  cardYear, defaultVerse, DESIGN_NAME, DESIGNS_FOR, GREETING_SIZES, GREETINGS, greetingFileName, greetingImagePath, greetingPagePath, greetingText,
  isDesign, OCCASION_NAME, occasionYear, type Design, type Greeting, type GreetingSize,
} from '../../lib/greeting/model'
import { designSwatchSvg } from '../../lib/og/greetingCard'
import { tehranToday } from '../../data/festivals/upcoming'
import { ShareCard } from '../share/ShareCard'
import { useSettled } from '../share/useCardFile'
import { step } from '../../lib/share/steps'
import './greeting.css'

export function VerseLines({ verse }: { verse: GreetingVerse }) {
  return (
    <span className={`gr-lines${verse.lines.length > 2 ? ' is-quatrain' : ''}`}>
      {verse.lines.map((l, i) => <span key={i}>{l}</span>)}
    </span>
  )
}

export function GreetingStudio({ occasion, preset }: { occasion: Occasion; preset?: { to?: string; v?: string; d?: string } }) {
  const verses = useMemo(() => versesFor(occasion), [occasion])
  const designs = DESIGNS_FOR[occasion]
  const [verse, setVerse] = useState<GreetingVerse>(() => defaultVerse(occasion))
  const [design, setDesign] = useState<Design>(designs[0])
  const [line, setLine] = useState(0)
  const [poet, setPoet] = useState<Poet | 'all'>('all')
  const [toTyped, setToTyped] = useState('')
  const [fromTyped, setFromTyped] = useState('')
  const [year, setYear] = useState(() => cardYear(occasion, tehranToday(new Date())))
  const named = useRef({ to: false, from: false })

  // what a link brought (a reply to a card, «one like this») and today's year, once the page is in the browser
  useEffect(() => {
    setYear(cardYear(occasion, tehranToday(new Date())))
    const v = preset?.v ? verseById(preset.v) : undefined
    if (v) setVerse(v)
    if (preset?.d && isDesign(preset.d)) setDesign(preset.d)
    const to = cleanName(preset?.to)
    if (to) setToTyped(to)
    step('yalda-card', 'open', { occasion, reply: !!to, preset: !!v })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [occasion])

  const to = cleanName(useSettled(toTyped, 600))
  const from = cleanName(useSettled(fromTyped, 600))
  const g: Greeting = useMemo(() => ({ occasion, verse, design, line, year, to, from }), [occasion, verse, design, line, year, to, from])
  const text = greetingText(g)
  const poets = useMemo(() => [...new Set(verses.map((v) => v.poet))], [verses])
  const shown = poet === 'all' ? verses : verses.filter((v) => v.poet === poet)

  const pickVerse = (v: GreetingVerse, how: 'list' | 'random') => { setVerse(v); step('yalda-card', 'pick-verse', { occasion, verse: v.id, how }) }
  const random = () => {
    const pool = verses.filter((v) => v.id !== verse.id)
    const v = pool[Math.floor(Math.random() * pool.length)]
    setPoet('all')
    pickVerse(v, 'random')
  }
  const typed = (which: 'to' | 'from', value: string) => {
    if (which === 'to') setToTyped(value); else setFromTyped(value)
    if (value.trim() && !named.current[which]) { named.current[which] = true; step('yalda-card', 'name-set', { occasion, which }) }
  }

  return (
    <div className="gr-root" data-occasion={occasion}>
      <header className="gr-hero">
        <p className="gr-kicker">کارت تبریک {occasionYear({ occasion, year })}</p>
        <h1>{occasion === 'yalda' ? 'کارت تبریک شب یلدا با بیت حافظ' : 'کارت تبریک نوروز با شعر حافظ و فردوسی'}</h1>
        <p>بیتی از دیوان حافظ، شاهنامه یا رباعی‌های خیام بردار، طرحی انتخاب کن و نام خودت و کسی را که دوستش داری بنویس. کارت آماده است؛ بفرست یا استوری کن.</p>
        <nav className="gr-tabs" aria-label="مناسبت">
          <Link to="/greeting/$occasion" params={{ occasion: 'yalda' }} className={occasion === 'yalda' ? 'is-on' : ''} aria-current={occasion === 'yalda' ? 'page' : undefined}>یلدا</Link>
          <Link to="/greeting/$occasion" params={{ occasion: 'nowruz' }} className={occasion === 'nowruz' ? 'is-on' : ''} aria-current={occasion === 'nowruz' ? 'page' : undefined}>نوروز</Link>
        </nav>
      </header>

      <div className="gr-grid">
        <div className="gr-stage">
          <ShareCard feature="yalda-card" sizes={GREETING_SIZES} initial="story"
            image={(size: GreetingSize) => greetingImagePath(g, size)} fileName={(size: GreetingSize) => greetingFileName(g, size)}
            page={greetingPagePath(g)} text={text} title={`کارت تبریک ${OCCASION_NAME[occasion]}`}
            facts={{ occasion, verse: verse.id, design, line, to: !!to, from: !!from }}
            note="نام‌ها فقط در پیوند خود کارت می‌مانند و جایی نگه داشته نمی‌شوند." />
        </div>

        <div className="gr-controls">
          <fieldset className="gr-step">
            <legend><span className="gr-num">۱</span>بیت را بردار</legend>
            <div className="gr-row">
              <div className="gr-filter" role="radiogroup" aria-label="شاعر">
                <button type="button" role="radio" aria-checked={poet === 'all'} className={`gr-chip${poet === 'all' ? ' is-on' : ''}`} onClick={() => setPoet('all')}>همه</button>
                {poets.map((p) => (
                  <button key={p} type="button" role="radio" aria-checked={poet === p} className={`gr-chip${poet === p ? ' is-on' : ''}`} onClick={() => setPoet(p)}>{POET_NAME[p]}</button>
                ))}
              </div>
              <button type="button" className="gr-chip gr-random" onClick={random}>بیت تصادفی</button>
            </div>
            <ul className="gr-verses" role="radiogroup" aria-label="بیت">
              {shown.map((v) => (
                <li key={v.id}>
                  <button type="button" role="radio" aria-checked={verse.id === v.id} className={`gr-verse${verse.id === v.id ? ' is-on' : ''}`} onClick={() => pickVerse(v, 'list')}>
                    <VerseLines verse={v} />
                    <span className="gr-where">{POET_NAME[v.poet]}، {v.where}</span>
                  </button>
                </li>
              ))}
            </ul>
            <p className="gr-source">
              متن هر بیت همان است که در کتابخانهٔ سایت آمده. <a href={verse.href}>متن کامل و معنی این بیت</a>
            </p>
          </fieldset>

          <fieldset className="gr-step">
            <legend><span className="gr-num">۲</span>طرح کارت</legend>
            <div className="gr-designs" role="radiogroup" aria-label="طرح">
              {designs.map((d) => (
                <button key={d} type="button" role="radio" aria-checked={design === d} className={`gr-design${design === d ? ' is-on' : ''}`} onClick={() => { setDesign(d); step('yalda-card', 'pick-design', { occasion, design: d }) }}>
                  <span className="gr-swatch" aria-hidden="true" dangerouslySetInnerHTML={{ __html: designSwatchSvg(d) }} />
                  <span>{DESIGN_NAME[d]}</span>
                </button>
              ))}
            </div>
          </fieldset>

          <fieldset className="gr-step">
            <legend><span className="gr-num">۳</span>جملهٔ تبریک</legend>
            <div className="gr-greetings" role="radiogroup" aria-label="جملهٔ تبریک">
              {GREETINGS[occasion].map((t, i) => (
                <button key={t} type="button" role="radio" aria-checked={line === i} className={`gr-chip${line === i ? ' is-on' : ''}`} onClick={() => { setLine(i); step('yalda-card', 'pick-line', { occasion, line: i }) }}>{t}</button>
              ))}
            </div>
          </fieldset>

          <fieldset className="gr-step">
            <legend><span className="gr-num">۴</span>نام‌ها <span className="gr-optional">(اختیاری)</span></legend>
            <div className="gr-names">
              <label>
                <span>برای</span>
                <input type="text" value={toTyped} maxLength={NAME_MAX + 8} autoComplete="off" enterKeyHint="next" placeholder="مثلاً مامان" onChange={(e) => typed('to', e.target.value)} />
              </label>
              <label>
                <span>از طرف</span>
                <input type="text" value={fromTyped} maxLength={NAME_MAX + 8} autoComplete="given-name" enterKeyHint="done" placeholder="مثلاً سارا" onChange={(e) => typed('from', e.target.value)} />
              </label>
            </div>
            <p className="gr-hint">فقط حرف می‌پذیرد، تا {NAME_MAX.toLocaleString('fa-IR')} حرف؛ عدد و نشانه و شکلک روی کارت نمی‌آید.</p>
          </fieldset>
        </div>
      </div>
    </div>
  )
}
