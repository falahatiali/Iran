import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_MASNAVI, MASNAVI_DAFTARS, MASNAVI_INDEX, MASNAVI_META, masnaviSectionPath,
} from '../../../data/library/masnavi'
import { LIBRARY_PATH } from '../../../data/library'
import { SHAMS_PATH } from '../../../data/library/shams/paths'
import { browserStorage } from '../../../lib/safeStorage'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import '../naskh.css'
import '../rumi/rumi.css'

const PAGE_SIZE = 60
export const MASNAVI_POS_KEY = 'iiraan.rumi.masnavi.pos.v1'

export function loadMasnaviPosition(): { d: number; n: number; bayt: number } | null {
  try {
    const raw = browserStorage()?.getItem(MASNAVI_POS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { d?: unknown; n?: unknown; bayt?: unknown }
    if (typeof parsed.d === 'number' && typeof parsed.n === 'number' && typeof parsed.bayt === 'number') {
      return { d: parsed.d, n: parsed.n, bayt: parsed.bayt }
    }
    return null
  } catch {
    return null
  }
}

export function saveMasnaviPosition(d: number, n: number, bayt: number) {
  try {
    browserStorage()?.setItem(MASNAVI_POS_KEY, JSON.stringify({ d, n, bayt }))
  } catch {
    // ignore private mode
  }
}

export function MasnaviLandingPage() {
  const router = useRouter()
  const [daftar, setDaftar] = useState<number>(1)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [saved, setSaved] = useState<{ d: number; n: number; bayt: number } | null>(null)

  useEffect(() => {
    setSaved(loadMasnaviPosition())
  }, [])

  const filtered = useMemo(() => {
    const q = plainFa(query)
    return MASNAVI_INDEX.filter((item) => {
      if (!q && daftar !== 0 && item.d !== daftar) return false
      if (q && daftar !== 0 && item.d !== daftar) return false
      if (!q) return true
      return plainFa(`${item.title} ${item.first} ${item.second}`).includes(q)
    })
  }, [query, daftar])

  const visible = filtered.slice(0, limit)

  const openRandom = (focus = true) => {
    const pick = MASNAVI_INDEX[Math.floor(Math.random() * MASNAVI_INDEX.length)]
    if (!pick) return
    void router.navigate({ href: `${masnaviSectionPath(pick.d, pick.n)}${focus ? '?focus=1' : ''}` })
  }

  return (
    <div className="rm">
      <div className="rm-wrap">
        <nav className="rm-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">مثنوی معنوی مولانا</span>
        </nav>

        <header className="rm-hero">
          <div className="rm-hero-media" data-book-arrival="masnavi">
            <picture>
              <source
                type="image/avif"
                srcSet="/media/library/masnavi-konya-640.avif 640w, /media/library/masnavi-konya-960.avif 960w, /media/library/masnavi-konya-1280.avif 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
              />
              <img
                src="/media/library/masnavi-konya-960.webp"
                srcSet="/media/library/masnavi-konya-640.webp 640w, /media/library/masnavi-konya-960.webp 960w, /media/library/masnavi-konya-1280.webp 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
                alt="گنبد فیروزه‌ای آرامگاه مولانا در قونیه و نیستان در سپیده‌دم"
                width={1280}
                height={720}
              />
            </picture>
          </div>
          <div className="rm-hero-body">
            <p className="rm-kicker">مولانا جلال‌الدین محمد بلخی · سدهٔ هفتم هجری</p>
            <h1>مثنوی معنوی</h1>
            <p className="rm-lede">
              متن کامل هر شش دفتر مثنوی معنوی با حالت کتاب‌خوان و فوکوس بیت‌به‌بیت:
              یک بیت در کانون دید و معنی، واژگان عرفانی و شرح حکایت در حاشیهٔ صفحه.
            </p>
            <ul className="rm-stats" aria-label="آمار مثنوی معنوی">
              <li>{faNum(MASNAVI_META.stats.daftars)} دفتر کامل</li>
              <li>{faNum(MASNAVI_META.stats.sections)} بخش و حکایت</li>
              <li>{faNum(MASNAVI_META.stats.bayts)} بیت با معنی بیت‌به‌بیت</li>
              <li>منبع مستند گنجور</li>
            </ul>
            <div className="rm-actions">
              <Link className="rm-btn is-primary" to="/library/masnavi/daftar/$d/section/$n" params={{ d: '1', n: '1' }} search={{ focus: '1' }}>
                شروع خواندن در حالت فوکوس (نی‌نامه)
              </Link>
              <button type="button" className="rm-btn is-ghost" onClick={() => openRandom(true)}>
                حکایت تصادفی در فوکوس
              </button>
              <Link className="rm-btn is-ghost" to={SHAMS_PATH}>
                دیوان شمس تبریزی ←
              </Link>
            </div>
          </div>
        </header>

        {saved && (
          <div className="rm-resume" role="region" aria-label="ادامهٔ مطالعهٔ مثنوی">
            <div className="rm-resume-meta">
              آخرین جای خواندن شما: <strong>دفتر {faNum(saved.d)}، بخش {faNum(saved.n)}</strong> (بیت {faNum(saved.bayt + 1)})
            </div>
            <Link
              className="rm-btn is-surface"
              to="/library/masnavi/daftar/$d/section/$n"
              params={{ d: String(saved.d), n: String(saved.n) }}
              search={{ focus: '1', bayt: saved.bayt + 1 }}
            >
              ادامه در حالت فوکوس ←
            </Link>
          </div>
        )}

        <section className="rm-sec" aria-labelledby="rm-famous-h">
          <div className="rm-sec-head">
            <h2 id="rm-famous-h">حکایت‌ها و بخش‌های ماندگار مثنوی</h2>
            <p>برگزیدهٔ داستان‌های مشهور از دفتر اول تا پنجم؛ با یک کلیک وارد حالت کتاب‌خوان شوید</p>
          </div>
          <div className="rm-famous">
            {FAMOUS_MASNAVI.map((f) => (
              <Link
                key={`${f.d}-${f.n}`}
                className="rm-famous-card"
                to="/library/masnavi/daftar/$d/section/$n"
                params={{ d: String(f.d), n: String(f.n) }}
                search={{ focus: '1' }}
              >
                <div className="rm-famous-top">
                  <span>دفتر {faNum(f.d)} · بخش {faNum(f.n)}</span>
                  <span className="rm-famous-theme">{f.theme}</span>
                </div>
                <p className="rm-famous-title">{f.title}</p>
                <p className="rm-famous-note">{f.note}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rm-sec" aria-labelledby="rm-daftars-h">
          <div className="rm-sec-head">
            <h2 id="rm-daftars-h">شش دفتر مثنوی معنوی</h2>
            <p>دفتر دلخواه را انتخاب کنید یا در همهٔ {faNum(MASNAVI_META.stats.sections)} بخش جست‌وجو کنید</p>
          </div>

          <div className="rm-daftars" role="tablist" aria-label="انتخاب دفتر مثنوی">
            <button
              type="button"
              role="tab"
              aria-selected={daftar === 0}
              className={`rm-daftar-btn${daftar === 0 ? ' is-active' : ''}`}
              onClick={() => { setDaftar(0); setLimit(PAGE_SIZE) }}
            >
              <span className="rm-daftar-num">کل اثر</span>
              <span className="rm-daftar-title">همهٔ ۶ دفتر</span>
              <span className="rm-daftar-meta">{faNum(MASNAVI_META.stats.sections)} بخش · {faNum(MASNAVI_META.stats.bayts)} بیت</span>
            </button>
            {MASNAVI_DAFTARS.map((d) => (
              <button
                key={d.num}
                type="button"
                role="tab"
                aria-selected={daftar === d.num}
                className={`rm-daftar-btn${daftar === d.num ? ' is-active' : ''}`}
                onClick={() => { setDaftar(d.num); setLimit(PAGE_SIZE) }}
              >
                <span className="rm-daftar-num">دفتر {faNum(d.num)}</span>
                <span className="rm-daftar-title">{d.title}</span>
                <span className="rm-daftar-meta">{faNum(d.sections)} بخش · {faNum(d.bayts)} بیت</span>
              </button>
            ))}
          </div>

          <div className="rm-controls" style={{ marginTop: '1rem' }}>
            <div className="rm-search-row">
              <input
                type="search"
                className="rm-search"
                value={query}
                onChange={(e) => { setQuery(e.target.value); setLimit(PAGE_SIZE) }}
                placeholder="جست‌وجو در عنوان حکایت یا مطلع بیت (مثلاً: نی، موسی، طوطی، پادشاه)..."
                aria-label="جست‌وجو در بخش‌های مثنوی معنوی"
              />
              <span className="rm-chip">{faNum(filtered.length)} بخش</span>
            </div>
          </div>

          <ul className="rm-list">
            {visible.map((item) => (
              <li key={`${item.d}-${item.n}`}>
                <Link
                  className="rm-item"
                  to="/library/masnavi/daftar/$d/section/$n"
                  params={{ d: String(item.d), n: String(item.n) }}
                >
                  <span className="rm-item-num">{faNum(item.d)}/{faNum(item.n)}</span>
                  <div className="rm-item-body">
                    <p className="rm-item-title">{item.title}</p>
                    {item.first && <p className="rm-item-line">{item.first}</p>}
                    <p className="rm-item-sub">دفتر {faNum(item.d)} · {faNum(item.bayts)} بیت</p>
                  </div>
                </Link>
              </li>
            ))}
          </ul>

          {visible.length < filtered.length && (
            <div className="rm-more">
              <button type="button" className="rm-btn is-surface" onClick={() => setLimit((l) => l + PAGE_SIZE)}>
                نمایش بخش‌های بیشتر ({faNum(filtered.length - visible.length)} باقی‌مانده)
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
