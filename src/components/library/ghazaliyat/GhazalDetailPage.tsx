import { Link, useRouter } from '@tanstack/react-router'
import { lazy, Suspense, useCallback, useEffect, useState } from 'react'
import {
  FAMOUS_MAP, GHAZALIYAT_COUNT, GHAZALIYAT_PATH, extractBaytGlossary, saadiGhazalPath, type SaadiGhazal,
} from '../../../data/library/ghazaliyat'
import { LIBRARY_PATH } from '../../../data/library'
import { faNum } from '../../../lib/verseReader'
import { VerseReader } from '../../verse/VerseReader'
import { Bayt } from '../../verse/Bayt'
import { VerseExplanation } from '../../verse/VerseExplanation'
import { loadSaadiPosition } from './GhazaliyatBookReader'
import '../naskh.css'
import './ghazaliyat.css'

const GhazaliyatBookReader = lazy(() => import('./GhazaliyatBookReader'))
const preloadReader = () => { void import('./GhazaliyatBookReader') }

export function GhazalDetailPage({
  ghazal,
  initialFocus = false,
  initialBayt = 0,
}: {
  ghazal: SaadiGhazal
  initialFocus?: boolean
  initialBayt?: number
}) {
  const router = useRouter()
  const [reading, setReading] = useState<number | null>(null)
  const [showAll, setShowAll] = useState(false)
  const [savedBayt, setSavedBayt] = useState<number>(-1)
  const famous = FAMOUS_MAP.get(ghazal.n)

  useEffect(() => {
    const pos = loadSaadiPosition()
    if (pos && pos.ghazal === ghazal.n) setSavedBayt(pos.bayt)
    else setSavedBayt(-1)
  }, [ghazal.n, reading])

  useEffect(() => {
    if (initialFocus) setReading(initialBayt)
  }, [ghazal.n, initialFocus, initialBayt])

  const openFocus = useCallback((at = 0) => {
    setReading(at)
  }, [])

  const closeFocus = useCallback(() => {
    setReading(null)
    if (typeof window !== 'undefined' && window.location.search.includes('focus=')) {
      window.history.replaceState(window.history.state, '', saadiGhazalPath(ghazal.n))
    }
  }, [ghazal.n])

  const navigateInReader = useCallback((n: number) => {
    void router.navigate({ href: `${saadiGhazalPath(n)}?focus=1` })
  }, [router])

  const openRandom = () => {
    const n = Math.floor(Math.random() * GHAZALIYAT_COUNT) + 1
    void router.navigate({ href: saadiGhazalPath(n) })
  }

  return (
    <div className="sg">
      <div className="sg-wrap">
        <nav className="sg-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <Link to={GHAZALIYAT_PATH}>غزلیات سعدی</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">غزل {faNum(ghazal.n)}</span>
        </nav>

        <header className="sg-detail-head">
          <p className="sg-kicker">دیوان اشعار سعدی شیرازی · غزل شمارهٔ {faNum(ghazal.n)} از {faNum(GHAZALIYAT_COUNT)}</p>
          <h1>{ghazal.bayts[0]?.l[0]}</h1>
          <div className="sg-detail-meta">
            <span>{faNum(ghazal.bayts.length)} بیت</span>
            {ghazal.metre && <span>وزن: {ghazal.metre}</span>}
            <span>قافیه: {ghazal.letter}</span>
            {famous && <span>{famous.theme}</span>}
          </div>

          {famous && (
            <div className="sg-summary-box">
              <h2>یادداشت ادبی</h2>
              <p>{famous.note}</p>
            </div>
          )}

          {ghazal.summary.text && (
            <div className="sg-summary-box">
              <h2>چکیدهٔ غزل</h2>
              <p>{ghazal.summary.text}</p>
              <p className="sg-summary-prov">
                {ghazal.summary.ai ? 'منبع چکیده: برگردان هوشمند گنجور' : 'منبع چکیده: گنجور'}
              </p>
            </div>
          )}
        </header>

        <div className="sg-focus-card">
          <div>
            <p className="sg-focus-card-k">حالت کتاب‌خوان و فوکوس</p>
            <p className="sg-focus-card-t">خواندن بیت‌به‌بیت با معنی و واژه‌نامه در حاشیه</p>
            <p className="sg-focus-card-s">
              هر بیت در مرکز صفحه قرار می‌گیرد و معنی، واژه‌های دشوار و وزن عروضی در حاشیه همراه شماست.
            </p>
          </div>
          <div className="sg-focus-card-b">
            <button
              type="button"
              className="sg-btn is-primary"
              onMouseEnter={preloadReader}
              onFocus={preloadReader}
              onClick={() => openFocus(0)}
            >
              {savedBayt > 0 ? 'خواندن از بیت اول' : 'ورود به حالت فوکوس'}
            </button>
            {savedBayt > 0 && (
              <button
                type="button"
                className="sg-btn is-surface"
                onMouseEnter={preloadReader}
                onFocus={preloadReader}
                onClick={() => openFocus(savedBayt)}
              >
                ادامه از بیت {faNum(savedBayt + 1)}
              </button>
            )}
            <button
              type="button"
              className="sg-btn is-surface"
              onClick={() => setShowAll((v) => !v)}
              aria-pressed={showAll}
            >
              {showAll ? 'بستن معنی همهٔ بیت‌ها' : 'نمایش معنی همهٔ بیت‌ها'}
            </button>
          </div>
        </div>

        <VerseReader
          cite={`سعدی شیرازی، غزلیات، غزل ${faNum(ghazal.n)}`}
          path={saadiGhazalPath(ghazal.n)}
          book="saadi-ghazaliyat"
        >
          <ol className="vr-list">
            {ghazal.bayts.map((b, i) => {
              const glossary = extractBaytGlossary(b.l[0], b.l[1])
              return (
                <Bayt
                  key={i}
                  id={`b-${i + 1}`}
                  n={i + 1}
                  lines={[b.l[0], b.l[1]]}
                  open={showAll}
                  note={
                    <VerseExplanation
                      open={showAll}
                      note={{ meaning: b.m.text, glossary: glossary.length > 0 ? glossary : undefined }}
                    />
                  }
                />
              )
            })}
          </ol>
        </VerseReader>

        <nav className="sg-pager" aria-label="جابه‌جایی میان غزل‌ها">
          <div>
            {ghazal.n > 1 ? (
              <Link className="sg-btn is-surface" to="/library/ghazaliyat/ghazal/$n" params={{ n: String(ghazal.n - 1) }}>
                ← غزل پیشین ({faNum(ghazal.n - 1)})
              </Link>
            ) : <span />}
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="sg-btn is-surface" onClick={openRandom}>غزل تصادفی</button>
            <Link className="sg-btn is-surface" to={GHAZALIYAT_PATH}>فهرست ۶۳۷ غزل</Link>
          </div>
          <div>
            {ghazal.n < GHAZALIYAT_COUNT ? (
              <Link className="sg-btn is-surface" to="/library/ghazaliyat/ghazal/$n" params={{ n: String(ghazal.n + 1) }}>
                غزل بعدی ({faNum(ghazal.n + 1)}) →
              </Link>
            ) : <span />}
          </div>
        </nav>
      </div>

      {reading !== null && (
        <Suspense fallback={null}>
          <GhazaliyatBookReader
            ghazal={ghazal}
            startIndex={reading}
            onClose={closeFocus}
            onNavigateGhazal={navigateInReader}
          />
        </Suspense>
      )}
    </div>
  )
}
