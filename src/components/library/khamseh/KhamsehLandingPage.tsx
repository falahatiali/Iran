import { Link, useRouter } from '@tanstack/react-router'
import { useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_KHAMSEH, KHAMSEH_BOOKS, KHAMSEH_INDEX, KHAMSEH_META, khamsehBookMeta, khamsehSectionPath,
} from '../../../data/library/khamseh'
import { LIBRARY_PATH } from '../../../data/library'
import { browserStorage } from '../../../lib/safeStorage'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import '../naskh.css'
import '../rumi/rumi.css'

const PAGE_SIZE = 60
export const KHAMSEH_POS_KEY = 'iiraan.nezami.khamseh.pos.v1'

export function loadKhamsehPosition(): { g: number; n: number; bayt: number } | null {
  try {
    const raw = browserStorage()?.getItem(KHAMSEH_POS_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw) as { g?: unknown; n?: unknown; bayt?: unknown }
    if (typeof parsed.g === 'number' && typeof parsed.n === 'number' && typeof parsed.bayt === 'number') {
      return { g: parsed.g, n: parsed.n, bayt: parsed.bayt }
    }
    return null
  } catch {
    return null
  }
}

export function saveKhamsehPosition(g: number, n: number, bayt: number) {
  try {
    browserStorage()?.setItem(KHAMSEH_POS_KEY, JSON.stringify({ g, n, bayt }))
  } catch {
    // ignore private mode
  }
}

export function KhamsehLandingPage() {
  const router = useRouter()
  const [ganj, setGanj] = useState<number>(1)
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [saved, setSaved] = useState<{ g: number; n: number; bayt: number } | null>(null)

  useEffect(() => {
    setSaved(loadKhamsehPosition())
  }, [])

  const filtered = useMemo(() => {
    const q = plainFa(query)
    return KHAMSEH_INDEX.filter((item) => {
      if (ganj !== 0 && item.g !== ganj) return false
      if (!q) return true
      return plainFa(`${item.title} ${item.first} ${item.second}`).includes(q)
    })
  }, [query, ganj])

  const visible = filtered.slice(0, limit)

  const openRandom = (focus = true) => {
    const pick = KHAMSEH_INDEX[Math.floor(Math.random() * KHAMSEH_INDEX.length)]
    if (!pick) return
    void router.navigate({ href: `${khamsehSectionPath(pick.g, pick.n)}${focus ? '?focus=1' : ''}` })
  }

  return (
    <div className="rm">
      <div className="rm-wrap">
        <nav className="rm-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">خمسهٔ نظامی گنجوی</span>
        </nav>

        <header className="rm-hero">
          <div className="rm-hero-media" data-book-arrival="khamseh">
            <picture>
              <source
                type="image/avif"
                srcSet="/media/library/khamseh-ganjeh-640.avif 640w, /media/library/khamseh-ganjeh-960.avif 960w, /media/library/khamseh-ganjeh-1280.avif 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
              />
              <img
                src="/media/library/khamseh-ganjeh-960.webp"
                srcSet="/media/library/khamseh-ganjeh-640.webp 640w, /media/library/khamseh-ganjeh-960.webp 960w, /media/library/khamseh-ganjeh-1280.webp 1280w"
                sizes="(max-width: 1080px) 100vw, 1080px"
                alt="نگارگری الهام‌گرفته از هفت گنبد و باغ‌های پنج گنج نظامی گنجوی"
                width={1280}
                height={720}
              />
            </picture>
          </div>
          <div className="rm-hero-body">
            <p className="rm-kicker">حکیم نظامی گنجوی · سدهٔ ششم هجری</p>
            <h1>خمسهٔ نظامی</h1>
            <p className="rm-lede">
              متن کامل پنج گنج نظامی گنجوی (مخزن‌الاسرار، خسرو و شیرین، لیلی و مجنون، هفت‌پیکر، شرف‌نامه و خردنامه)
              در حالت کتاب‌خوان و فوکوس بیت‌به‌بیت با معنی هر بیت، خلاصهٔ بخش‌ها و واژه‌نامهٔ ادب پارسی.
            </p>
            <ul className="rm-stats" aria-label="آمار خمسهٔ نظامی">
              <li>۵ گنج در {faNum(KHAMSEH_META.books)} بخش اصلی</li>
              <li>{faNum(KHAMSEH_META.sections)} فصل و داستان</li>
              <li>{faNum(KHAMSEH_META.bayts)} بیت با معنی بیت‌به‌بیت</li>
              <li>منبع مستند گنجور</li>
            </ul>
            <div className="rm-actions">
              <Link className="rm-btn is-primary" to="/library/khamseh/ganj/$g/section/$n" params={{ g: '1', n: '1' }} search={{ focus: '1' }}>
                شروع خواندن در حالت فوکوس (مخزن‌الاسرار)
              </Link>
              <button type="button" className="rm-btn is-ghost" onClick={() => openRandom(true)}>
                داستان تصادفی در فوکوس
              </button>
              <Link className="rm-btn is-ghost" to={LIBRARY_PATH}>
                بازگشت به گنجهٔ ادبیات ←
              </Link>
            </div>
          </div>
        </header>

        {saved && (
          <div className="rm-resume" role="region" aria-label="ادامهٔ مطالعهٔ خمسهٔ نظامی">
            <div className="rm-resume-meta">
              آخرین جای خواندن شما: <strong>{khamsehBookMeta(saved.g)?.title ?? `گنج ${faNum(saved.g)}`}، بخش {faNum(saved.n)}</strong> (بیت {faNum(saved.bayt + 1)})
            </div>
            <Link
              className="rm-btn is-surface"
              to="/library/khamseh/ganj/$g/section/$n"
              params={{ g: String(saved.g), n: String(saved.n) }}
              search={{ focus: '1', bayt: saved.bayt + 1 }}
            >
              ادامه در حالت فوکوس ←
            </Link>
          </div>
        )}

        <section className="rm-sec" aria-labelledby="kh-famous-h">
          <div className="rm-sec-head">
            <h2 id="kh-famous-h">داستان‌ها و سرآغازهای ماندگار پنج گنج</h2>
            <p>برگزیده‌ای از پرآوازه‌ترین بخش‌های خمسه؛ با یک کلیک وارد حالت کتاب‌خوان شوید</p>
          </div>
          <div className="rm-famous">
            {FAMOUS_KHAMSEH.map((f) => (
              <Link
                key={`${f.g}-${f.n}`}
                className="rm-famous-card"
                to="/library/khamseh/ganj/$g/section/$n"
                params={{ g: String(f.g), n: String(f.n) }}
                search={{ focus: '1' }}
              >
                <div className="rm-famous-top">
                  <span>{khamsehBookMeta(f.g)?.title ?? `گنج ${faNum(f.g)}`} · بخش {faNum(f.n)}</span>
                  <span className="rm-famous-theme">{f.theme}</span>
                </div>
                <p className="rm-famous-title">{f.title}</p>
                <p className="rm-famous-note">{f.note}</p>
              </Link>
            ))}
          </div>
        </section>

        <section className="rm-sec" aria-labelledby="kh-books-h">
          <div className="rm-sec-head">
            <h2 id="kh-books-h">پنج گنج نظامی گنجوی</h2>
            <p>مثنوی دلخواه را انتخاب کنید یا در همهٔ {faNum(KHAMSEH_META.sections)} بخش جست‌وجو کنید</p>
          </div>

          <div className="rm-daftars" role="tablist" aria-label="مثنوی‌های خمسهٔ نظامی">
            <button
              type="button"
              role="tab"
              aria-selected={ganj === 0}
              className={`rm-daftar-btn${ganj === 0 ? ' is-active' : ''}`}
              onClick={() => { setGanj(0); setLimit(PAGE_SIZE) }}
            >
              <span className="rm-daftar-num">کل اثر</span>
              <span className="rm-daftar-title">همهٔ ۵ گنج</span>
              <span className="rm-daftar-meta">{faNum(KHAMSEH_META.sections)} بخش · {faNum(KHAMSEH_META.bayts)} بیت</span>
            </button>
            {KHAMSEH_BOOKS.map((b) => (
              <button
                key={b.num}
                type="button"
                role="tab"
                aria-selected={ganj === b.num}
                className={`rm-daftar-btn${ganj === b.num ? ' is-active' : ''}`}
                onClick={() => { setGanj(b.num); setLimit(PAGE_SIZE) }}
              >
                <span className="rm-daftar-num">بخش {faNum(b.num)}</span>
                <span className="rm-daftar-title">{b.title}</span>
                <span className="rm-daftar-meta">{faNum(b.sections)} فصل · {faNum(b.bayts)} بیت</span>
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
                placeholder="جست‌وجو در عنوان بخش یا مطلع بیت (مثلاً: شیرین، مجنون، بهرام، اسکندر، پیرزن)..."
                aria-label="جست‌وجو در بخش‌های خمسهٔ نظامی"
              />
              <span className="rm-chip">{faNum(filtered.length)} بخش</span>
            </div>
          </div>

          <ul className="rm-list">
            {visible.map((item) => (
              <li key={`${item.g}-${item.n}`}>
                <Link
                  className="rm-item"
                  to="/library/khamseh/ganj/$g/section/$n"
                  params={{ g: String(item.g), n: String(item.n) }}
                >
                  <span className="rm-item-num">{faNum(item.g)}/{faNum(item.n)}</span>
                  <div className="rm-item-body">
                    <p className="rm-item-title">{item.title}</p>
                    {item.first && <p className="rm-item-line">{item.first}</p>}
                    <p className="rm-item-sub">{khamsehBookMeta(item.g)?.title} · {faNum(item.bayts)} بیت</p>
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
