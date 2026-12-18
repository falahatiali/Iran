import { Link, useRouter } from '@tanstack/react-router'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_SHAMS, SHAMS_COUNT, SHAMS_INDEX, SHAMS_PATH, extractRumiBaytGlossary, shamsGhazalPath, type ShamsGhazal,
} from '../../../data/library/shams'
import { LIBRARY_PATH } from '../../../data/library'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import { VerseReader } from '../../verse/VerseReader'
import { Bayt } from '../../verse/Bayt'
import { VerseExplanation } from '../../verse/VerseExplanation'
import { saveShamsPosition } from './ShamsLandingPage'
import '../naskh.css'
import '../rumi/rumi.css'

const RumiBookReader = lazy(() => import('../rumi/RumiBookReader').then((m) => ({ default: m.RumiBookReader })))

export function ShamsDetailPage({
  ghazal,
  initialFocus = false,
  initialBayt = 0,
}: {
  ghazal: ShamsGhazal
  initialFocus?: boolean
  initialBayt?: number
}) {
  const router = useRouter()
  const [showAll, setShowAll] = useState(false)
  const [reading, setReading] = useState<number | null>(null)

  useEffect(() => {
    setReading(initialFocus ? initialBayt : null)
  }, [ghazal.n, initialFocus, initialBayt])

  const openFocus = (baytIndex = 0) => {
    setReading(baytIndex)
    const url = new URL(window.location.href)
    url.searchParams.set('focus', '1')
    if (baytIndex > 0) url.searchParams.set('bayt', String(baytIndex + 1))
    else url.searchParams.delete('bayt')
    window.history.replaceState(null, '', url.toString())
  }

  const closeFocus = () => {
    setReading(null)
    const url = new URL(window.location.href)
    url.searchParams.delete('focus')
    url.searchParams.delete('bayt')
    window.history.replaceState(null, '', url.toString())
  }

  const goGhazal = useCallback((n: number) => {
    void router.navigate({
      to: '/library/shams/ghazal/$n',
      params: { n: String(n) },
      search: { focus: '1' },
    })
  }, [router])

  const handleSave = useCallback((baytIndex: number) => {
    saveShamsPosition(ghazal.n, baytIndex)
  }, [ghazal.n])

  const famousItems = useMemo(() => FAMOUS_SHAMS.map((f) => ({
    key: String(f.n),
    badge: faNum(f.n),
    title: f.title,
    onSelect: () => goGhazal(f.n),
  })), [goGhazal])

  const searchItems = useCallback((query: string) => {
    const q = plainFa(query)
    if (q.length < 1) {
      return SHAMS_INDEX.slice(0, 30).map((g) => ({
        key: String(g.n),
        badge: faNum(g.n),
        title: g.first,
        onSelect: () => goGhazal(g.n),
      }))
    }
    const num = Number(q.replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))
    if (Number.isInteger(num) && num >= 1 && num <= SHAMS_COUNT) {
      const g = SHAMS_INDEX[num - 1]
      return g ? [{ key: String(g.n), badge: faNum(g.n), title: g.first, onSelect: () => goGhazal(g.n) }] : []
    }
    return SHAMS_INDEX.filter((g) => plainFa(`${g.first} ${g.second} ${g.metre}`).includes(q)).slice(0, 40).map((g) => ({
      key: String(g.n),
      badge: faNum(g.n),
      title: g.first,
      onSelect: () => goGhazal(g.n),
    }))
  }, [goGhazal])

  const openRandom = () => {
    const n = Math.floor(Math.random() * SHAMS_COUNT) + 1
    void router.navigate({ to: '/library/shams/ghazal/$n', params: { n: String(n) } })
  }

  return (
    <div className="rm is-shams">
      <div className="rm-wrap">
        <nav className="rm-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <Link to={SHAMS_PATH}>دیوان شمس</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">غزل شمارهٔ {faNum(ghazal.n)}</span>
        </nav>

        <header className="rm-detail-head">
          <p className="rm-kicker">مولانا جلال‌الدین محمد بلخی · دیوان شمس · غزل شمارهٔ {faNum(ghazal.n)}</p>
          <h1>{ghazal.bayts[0]?.l[0] ?? `غزل شمارهٔ ${faNum(ghazal.n)}`}</h1>
          <div className="rm-detail-meta">
            <span className="rm-chip">{faNum(ghazal.bayts.length)} بیت</span>
            <span className="rm-chip">حرف «{ghazal.letter}»</span>
            {ghazal.metre && <span className="rm-chip">وزن: {ghazal.metre}</span>}
            {ghazal.rhyme && <span className="rm-chip">قافیه: {ghazal.rhyme}</span>}
            <a className="rm-chip" href={ghazal.url} target="_blank" rel="noopener noreferrer">منبع گنجور ↗</a>
          </div>

          {ghazal.summary.text && (
            <div className="rm-summary">
              <span className="rm-summary-tag">
                {ghazal.summary.ai ? 'خلاصهٔ غزل (گنجور · بازنویسی هوشمند)' : 'خلاصهٔ غزل (گنجور)'}
              </span>
              <div>{ghazal.summary.text}</div>
            </div>
          )}

          <div className="rm-actions">
            <button type="button" className="rm-btn is-primary" onClick={() => openFocus(0)}>
              خواندن در حالت کتاب‌خوان (فوکوس)
            </button>
            <button type="button" className="rm-btn is-surface" onClick={() => setShowAll((s) => !s)}>
              {showAll ? 'بستن همهٔ معنی‌ها' : 'نمایش همهٔ معنی‌های بیت‌به‌بیت'}
            </button>
          </div>
        </header>

        <VerseReader
          cite={`مولانا، دیوان شمس، غزل ${faNum(ghazal.n)}`}
          path={shamsGhazalPath(ghazal.n)}
          book="rumi-shams"
        >
          <ol className="vr-list">
            {ghazal.bayts.map((b, i) => {
              const glossary = extractRumiBaytGlossary(b.l[0], b.l[1])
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

        <nav className="rm-pager" aria-label="جابه‌جایی میان غزل‌های شمس">
          <div>
            {ghazal.n > 1 ? (
              <Link className="rm-btn is-surface" to="/library/shams/ghazal/$n" params={{ n: String(ghazal.n - 1) }}>
                ← غزل پیشین ({faNum(ghazal.n - 1)})
              </Link>
            ) : <span />}
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="rm-btn is-surface" onClick={openRandom}>تفأل / غزل تصادفی</button>
            <Link className="rm-btn is-surface" to={SHAMS_PATH}>فهرست ۳٬۲۳۰ غزل</Link>
          </div>
          <div>
            {ghazal.n < SHAMS_COUNT ? (
              <Link className="rm-btn is-surface" to="/library/shams/ghazal/$n" params={{ n: String(ghazal.n + 1) }}>
                غزل بعدی ({faNum(ghazal.n + 1)}) →
              </Link>
            ) : <span />}
          </div>
        </nav>
      </div>

      {reading !== null && (
        <Suspense fallback={null}>
          <RumiBookReader
            bookKey="shams"
            bookLabel="دیوان شمس"
            headingA={`دیوان شمس · غزل شمارهٔ ${faNum(ghazal.n)}`}
            headingB={ghazal.bayts[0]?.l[0] ?? ''}
            cite={`مولانا، دیوان شمس، غزل ${faNum(ghazal.n)}`}
            pagePath={shamsGhazalPath(ghazal.n)}
            fileSlug={`shams-ghazal-${ghazal.n}`}
            metre={ghazal.metre}
            rhyme={ghazal.rhyme}
            summary={ghazal.summary}
            bayts={ghazal.bayts}
            ganjoorUrl={ghazal.url}
            startIndex={reading}
            prevLabel={ghazal.n > 1 ? `غزل پیشین (${faNum(ghazal.n - 1)})` : undefined}
            nextLabel={ghazal.n < SHAMS_COUNT ? `غزل بعدی (${faNum(ghazal.n + 1)})` : undefined}
            onPrev={ghazal.n > 1 ? () => goGhazal(ghazal.n - 1) : undefined}
            onNext={ghazal.n < SHAMS_COUNT ? () => goGhazal(ghazal.n + 1) : undefined}
            onSaveBayt={handleSave}
            searchItems={searchItems}
            famousItems={famousItems}
            onClose={closeFocus}
          />
        </Suspense>
      )}
    </div>
  )
}
