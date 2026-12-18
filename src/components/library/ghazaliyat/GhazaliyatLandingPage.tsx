import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_GHAZALS, GHAZALIYAT_COUNT, GHAZALIYAT_META, GHAZAL_INDEX, GHAZAL_LETTERS, saadiGhazalPath,
} from '../../../data/library/ghazaliyat'
import { LIBRARY_PATH } from '../../../data/library'
import { SAADI_PATH } from '../../../data/library/saadi/paths'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import { loadSaadiPosition } from './GhazaliyatBookReader'
import '../naskh.css'
import './ghazaliyat.css'

const PAGE_SIZE = 60

export function GhazaliyatLandingPage() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [letter, setLetter] = useState<string>('all')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [saved, setSaved] = useState<{ ghazal: number; bayt: number } | null>(null)

  useEffect(() => {
    setSaved(loadSaadiPosition())
  }, [])

  const filtered = useMemo(() => {
    const q = plainFa(query)
    const num = Number(q.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
    return GHAZAL_INDEX.filter((g) => {
      if (letter !== 'all' && g.letterSlug !== letter) return false
      if (!q) return true
      if (Number.isInteger(num) && num >= 1 && num <= GHAZALIYAT_COUNT && g.n === num) return true
      return plainFa(`${g.first} ${g.second} ${g.metre} ${g.letter}`).includes(q)
    })
  }, [query, letter])

  const visible = filtered.slice(0, limit)

  const openRandom = (focus = true) => {
    const n = Math.floor(Math.random() * GHAZALIYAT_COUNT) + 1
    void router.navigate({ href: `${saadiGhazalPath(n)}${focus ? '?focus=1' : ''}` })
  }

  return (
    <div className="sg">
      <div className="sg-wrap">
        <nav className="sg-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <Link to={SAADI_PATH}>سعدی شیرازی</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">دیوان و غزلیات سعدی</span>
        </nav>

        <header className="sg-hero">
          <div className="sg-hero-media" data-book-arrival="ghazaliyat">
            <picture>
              <source
                type="image/avif"
                srcSet="/media/library/ghazaliyat-shiraz-640.avif 640w, /media/library/ghazaliyat-shiraz-960.avif 960w, /media/library/ghazaliyat-shiraz-1280.avif 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
              />
              <img
                src="/media/library/ghazaliyat-shiraz-960.webp"
                srcSet="/media/library/ghazaliyat-shiraz-640.webp 640w, /media/library/ghazaliyat-shiraz-960.webp 960w, /media/library/ghazaliyat-shiraz-1280.webp 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
                alt="باغ گل و آرامگاه سعدی شیرازی در نگارگری ایرانی"
                width={1280}
                height={720}
              />
            </picture>
          </div>
          <div className="sg-hero-body">
            <p className="sg-kicker">شیخ مصلح‌الدین سعدی شیرازی · سدهٔ هفتم هجری</p>
            <h1>دیوان و غزلیات سعدی</h1>
            <p className="sg-lede">
              مجموعهٔ کامل هر {faNum(GHAZALIYAT_META.stats.ghazals)} غزل سعدی شیرازی با حالت کتاب‌خوان و فوکوس بیت‌به‌بیت:
              یک بیت در کانون دید و معنی، واژه‌نامه و وزن عروضی در حاشیهٔ صفحه.
            </p>
            <ul className="sg-stats" aria-label="آمار دیوان غزلیات سعدی">
              <li>{faNum(GHAZALIYAT_META.stats.ghazals)} غزل کامل</li>
              <li>{faNum(GHAZALIYAT_META.stats.bayts)} بیت با معنی بیت‌به‌بیت</li>
              <li>{faNum(GHAZALIYAT_META.stats.letters)} حرف قافیه و ردیف</li>
              <li>حالت کتاب‌خوان و فوکوس</li>
            </ul>
            <div className="sg-actions">
              <a className="sg-btn is-primary" href={`${saadiGhazalPath(1)}?focus=1`}>
                شروع خواندن در حالت فوکوس
              </a>
              {saved && (
                <a className="sg-btn" href={`${saadiGhazalPath(saved.ghazal)}?focus=1&bayt=${saved.bayt + 1}`}>
                  ادامه از غزل {faNum(saved.ghazal)} (بیت {faNum(saved.bayt + 1)})
                </a>
              )}
              <button type="button" className="sg-btn" onClick={() => openRandom(true)}>
                غزل تصادفی (تفأل به سعدی)
              </button>
              <Link className="sg-btn" to={SAADI_PATH}>
                سعدی کیست؟
              </Link>
            </div>
          </div>
        </header>

        <section className="sg-sec" aria-labelledby="sg-famous-h">
          <div className="sg-sec-head">
            <h2 id="sg-famous-h">غزل‌های برگزیده و ماندگار سعدی</h2>
            <p className="sg-sec-sub">{faNum(FAMOUS_GHAZALS.length)} غزل نامدار با یادداشت ادبی و ورود مستقیم به حالت فوکوس</p>
          </div>
          <ul className="sg-famous-grid">
            {FAMOUS_GHAZALS.map((f) => (
              <li key={f.n} className="sg-famous-card">
                <div>
                  <div className="sg-famous-top">
                    <span>غزل شمارهٔ {faNum(f.n)}</span>
                    <span className="sg-famous-theme">{f.theme}</span>
                  </div>
                  <p className="sg-famous-verse">{f.title}</p>
                  <p className="sg-famous-note">{f.note}</p>
                </div>
                <div className="sg-famous-links">
                  <a className="sg-mini-btn is-focus" href={`${saadiGhazalPath(f.n)}?focus=1`}>
                    حالت فوکوس
                  </a>
                  <Link className="sg-mini-btn" to="/library/ghazaliyat/ghazal/$n" params={{ n: String(f.n) }}>
                    متن غزل
                  </Link>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section className="sg-sec" aria-labelledby="sg-all-h">
          <div className="sg-sec-head">
            <h2 id="sg-all-h">فهرست کامل ۶۳۷ غزل سعدی</h2>
            <p className="sg-sec-sub">
              نمایش {faNum(visible.length)} از {faNum(filtered.length)} غزل
            </p>
          </div>

          <div className="sg-filter-bar">
            <div className="sg-search-row">
              <label className="sr-only" htmlFor="sg-search">جست‌وجو در غزلیات سعدی</label>
              <input
                id="sg-search"
                type="search"
                className="sg-search-input"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setLimit(PAGE_SIZE) }}
                placeholder="جست‌وجو در مطلع، وزن یا شمارهٔ غزل (۱ تا ۶۳۷)…"
              />
              {(query || letter !== 'all') && (
                <button
                  type="button"
                  className="sg-btn is-surface"
                  onClick={() => { setQuery(''); setLetter('all'); setLimit(PAGE_SIZE) }}
                >
                  نمایش همه
                </button>
              )}
            </div>

            <div className="sg-letters" role="group" aria-label="فیلتر بر پایهٔ حرف پایانی قافیه">
              <button
                type="button"
                className="sg-letter-chip"
                aria-pressed={letter === 'all'}
                onClick={() => { setLetter('all'); setLimit(PAGE_SIZE) }}
              >
                همه ({faNum(GHAZALIYAT_COUNT)})
              </button>
              {GHAZAL_LETTERS.map((l) => (
                <button
                  key={l.slug}
                  type="button"
                  className="sg-letter-chip"
                  aria-pressed={letter === l.slug}
                  onClick={() => { setLetter(l.slug); setLimit(PAGE_SIZE) }}
                >
                  {l.label} ({faNum(l.ghazals.length)})
                </button>
              ))}
            </div>
          </div>

          {visible.length === 0 ? (
            <p className="sg-sec-sub">غزلی با این جست‌وجو پیدا نشد.</p>
          ) : (
            <ol className="sg-list">
              {visible.map((g) => (
                <li key={g.n}>
                  <Link className="sg-item" to="/library/ghazaliyat/ghazal/$n" params={{ n: String(g.n) }}>
                    <span className="sg-item-num">{faNum(g.n)}</span>
                    <span className="sg-item-body">
                      <p className="sg-item-first">{g.first}</p>
                      <p className="sg-item-meta">
                        {faNum(g.bayts)} بیت · قافیه «{g.letter}»
                      </p>
                    </span>
                  </Link>
                </li>
              ))}
            </ol>
          )}

          {visible.length < filtered.length && (
            <div className="sg-more-wrap">
              <button
                type="button"
                className="sg-btn is-surface"
                onClick={() => setLimit((n) => Math.min(filtered.length, n + 120))}
              >
                نمایش غزل‌های بیشتر ({faNum(filtered.length - visible.length)} غزل دیگر)
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
