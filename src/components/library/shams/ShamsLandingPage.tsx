import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_SHAMS, SHAMS_COUNT, SHAMS_INDEX, SHAMS_LETTERS, SHAMS_META, shamsGhazalPath,
} from '../../../data/library/shams'
import { LIBRARY_PATH } from '../../../data/library'
import { MASNAVI_PATH } from '../../../data/library/masnavi/paths'
import { browserStorage } from '../../../lib/safeStorage'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import '../naskh.css'
import '../rumi/rumi.css'

const PAGE_SIZE = 60
export const SHAMS_POS_KEY = 'iiraan.rumi.shams.pos.v1'

export function loadShamsPosition(): { ghazal: number; bayt: number } | null {
  try {
    const raw = browserStorage()?.getItem(SHAMS_POS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { ghazal?: unknown; bayt?: unknown }
    if (typeof parsed.ghazal === 'number' && typeof parsed.bayt === 'number') {
      return { ghazal: parsed.ghazal, bayt: parsed.bayt }
    }
    return null
  } catch {
    return null
  }
}

export function saveShamsPosition(ghazal: number, bayt: number) {
  try {
    browserStorage()?.setItem(SHAMS_POS_KEY, JSON.stringify({ ghazal, bayt }))
  } catch {
    // ignore private mode
  }
}

export function ShamsLandingPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState<string>('all')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [saved, setSaved] = useState<{ ghazal: number; bayt: number } | null>(null)

  useEffect(() => {
    setSaved(loadShamsPosition())
  }, [])

  const filtered = useMemo(() => {
    const q = plainFa(query)
    const num = Number(q.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
    return SHAMS_INDEX.filter((g) => {
      if (letter !== 'all' && g.letterSlug !== letter) return false
      if (!q) return true
      if (Number.isInteger(num) && num >= 1 && num <= SHAMS_COUNT && g.n === num) return true
      return plainFa(`${g.first} ${g.second} ${g.metre} ${g.letter}`).includes(q)
    })
  }, [query, letter])

  const visible = filtered.slice(0, limit)

  const openRandom = (focus = true) => {
    const n = Math.floor(Math.random() * SHAMS_COUNT) + 1
    void router.navigate({ href: `${shamsGhazalPath(n)}${focus ? '?focus=1' : ''}` })
  }

  return (
    <div className="rm is-shams">
      <div className="rm-wrap">
        <nav className="rm-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">دیوان شمس تبریزی</span>
        </nav>

        <header className="rm-hero">
          <div className="rm-hero-media" data-book-arrival="shams">
            <picture>
              <source
                type="image/avif"
                srcSet="/media/library/shams-sama-640.avif 640w, /media/library/shams-sama-960.avif 960w, /media/library/shams-sama-1280.avif 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
              />
              <img
                src="/media/library/shams-sama-960.webp"
                srcSet="/media/library/shams-sama-640.webp 640w, /media/library/shams-sama-960.webp 960w, /media/library/shams-sama-1280.webp 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
                alt="طلوع خورشید و سماع عارفانه در صحن قونیه در نگارگری ایرانی"
                width={1280}
                height={720}
              />
            </picture>
          </div>
          <div className="rm-hero-body">
            <p className="rm-kicker">مولانا جلال‌الدین محمد بلخی · غزلیات شمس تبریزی</p>
            <h1>دیوان شمس</h1>
            <p className="rm-lede">
              مجموعهٔ کامل هر {faNum(SHAMS_META.stats.ghazals)} غزل دیوان شمس تبریزی با حالت کتاب‌خوان و فوکوس بیت‌به‌بیت:
              یک بیت در کانون دید و معنی، واژه‌نامهٔ عرفانی و وزن عروضی در حاشیهٔ صفحه.
            </p>
            <ul className="rm-stats" aria-label="آمار دیوان شمس">
              <li>{faNum(SHAMS_META.stats.ghazals)} غزل کامل</li>
              <li>{faNum(SHAMS_META.stats.bayts)} بیت با معنی بیت‌به‌بیت</li>
              <li>{faNum(SHAMS_META.stats.letters)} ردیف الفبایی</li>
              <li>منبع مستند گنجور</li>
            </ul>
            <div className="rm-actions">
              <Link className="rm-btn is-primary" to="/library/shams/ghazal/$n" params={{ n: '1393' }} search={{ focus: '1' }}>
                شروع خواندن در حالت فوکوس
              </Link>
              <button type="button" className="rm-btn is-ghost" onClick={() => openRandom(true)}>
                تفأل / غزل تصادفی در فوکوس
              </button>
              <Link className="rm-btn is-ghost" to={MASNAVI_PATH}>
                مثنوی معنوی ←
              </Link>
            </div>
          </div>
        </header>

        {saved && (
          <div className="rm-resume" role="region" aria-label="ادامهٔ مطالعهٔ دیوان شمس">
            <div className="rm-resume-meta">
              آخرین جای خواندن شما: <strong>غزل شمارهٔ {faNum(saved.ghazal)}</strong> (بیت {faNum(saved.bayt + 1)})
            </div>
            <Link
              className="rm-btn is-surface"
              to="/library/shams/ghazal/$n"
              params={{ n: String(saved.ghazal) }}
              search={{ focus: '1', bayt: saved.bayt + 1 }}
            >
              ادامه در حالت فوکوس ←
            </Link>
          </div>
        )}

        <section className="rm-sec" aria-labelledby="shams-famous-h">
          <div className="rm-sec-head">
            <h2 id="shams-famous-h">غزل‌های پرآوازهٔ دیوان شمس</h2>
            <p>برگزیدهٔ درخشان‌ترین غزل‌های شمس تبریزی؛ با یک کلیک وارد حالت کتاب‌خوان شوید</p>
          </div>
          <div className="rm-famous">
            {FAMOUS_SHAMS.map((f) => (
              <Link
                key={f.n}
                className="rm-famous-card"
                to="/library/shams/ghazal/$n"
                params={{ n: String(f.n) }}
                search={{ focus: '1' }}
              >
                <div className="rm-famous-top">
                  <span>غزل شمارهٔ {faNum(f.n)}</span>
                  <span className="rm-famous-theme">{f.theme}</span>
                </div>
                <p className="rm-famous-title">{f.title}</p>
                <p className="rm-famous-note">{f.note}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rm-sec" aria-labelledby="shams-index-h">
          <div className="rm-sec-head">
            <h2 id="shams-index-h">فهرست کامل {faNum(SHAMS_COUNT)} غزل</h2>
            <p>جست‌وجو بر پایهٔ شمارهٔ غزل، مطلع یا حرف پایانی قافیه</p>
          </div>

          <div className="rm-controls">
            <div className="rm-search-row">
              <input
                type="search"
                className="rm-search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setLimit(PAGE_SIZE) }}
                placeholder="جست‌وجو در مطلع غزل یا شماره (مثلاً: ۱۳۹۳، بنمای رخ، سماع)..."
                aria-label="جست‌وجو در غزلیات دیوان شمس"
              />
              <span className="rm-chip">{faNum(filtered.length)} غزل</span>
            </div>

            <div className="rm-letters" role="group" aria-label="پالایش بر پایهٔ حرف پایانی">
              <button
                type="button"
                className={`rm-letter-btn${letter === 'all' ? ' is-active' : ''}`}
                onClick={() => { setLetter('all'); setLimit(PAGE_SIZE) }}
              >
                همه ({faNum(SHAMS_COUNT)})
              </button>
              {SHAMS_LETTERS.map((l) => (
                <button
                  key={l.slug}
                  type="button"
                  className={`rm-letter-btn${letter === l.slug ? ' is-active' : ''}`}
                  onClick={() => { setLetter(l.slug); setLimit(PAGE_SIZE) }}
                >
                  {l.label} ({faNum(l.ghazals.length)})
                </button>
              ))}
            </div>
          </div>

          <ul className="rm-list">
            {visible.map((g) => (
              <li key={g.n}>
                <Link className="rm-item" to="/library/shams/ghazal/$n" params={{ n: String(g.n) }}>
                  <span className="rm-item-num">{faNum(g.n)}</span>
                  <div className="rm-item-body">
                    <p className="rm-item-title">{g.first}</p>
                    {g.second && <p className="rm-item-line">{g.second}</p>}
                    <p className="rm-item-sub">{faNum(g.bayts)} بیت · حرف «{g.letter}»</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {visible.length < filtered.length && (
            <div className="rm-more">
              <button type="button" className="rm-btn is-surface" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                نمایش غزل‌های بیشتر ({faNum(filtered.length - visible.length)} باقی‌مانده)
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
