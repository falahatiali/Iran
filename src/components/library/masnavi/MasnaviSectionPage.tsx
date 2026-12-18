import { Link, useRouter } from '@tanstack/react-router'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_MASNAVI, MASNAVI_INDEX, MASNAVI_PATH, extractRumiBaytGlossary, masnaviNextRef, masnaviPrevRef, masnaviSectionPath, type MasnaviSection,
} from '../../../data/library/masnavi'
import { LIBRARY_PATH } from '../../../data/library'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import { VerseReader } from '../../verse/VerseReader'
import { Bayt } from '../../verse/Bayt'
import { VerseExplanation } from '../../verse/VerseExplanation'
import { saveMasnaviPosition } from './MasnaviLandingPage'
import '../naskh.css'
import '../rumi/rumi.css'

const RumiBookReader = lazy(() => import('../rumi/RumiBookReader').then((m) => ({ default: m.RumiBookReader })))

export function MasnaviSectionPage({
  section,
  initialFocus = false,
  initialBayt = 0,
}: {
  section: MasnaviSection
  initialFocus?: boolean
  initialBayt?: number
}) {
  const router = useRouter()
  const [showAll, setShowAll] = useState(false)
  const [reading, setReading] = useState<number | null>(null)

  useEffect(() => {
    setReading(initialFocus ? initialBayt : null)
  }, [section.d, section.n, initialFocus, initialBayt])

  const prev = useMemo(() => masnaviPrevRef(section.d, section.n), [section.d, section.n])
  const next = useMemo(() => masnaviNextRef(section.d, section.n), [section.d, section.n])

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

  const goSection = useCallback((d: number, n: number) => {
    void router.navigate({
      to: '/library/masnavi/daftar/$d/section/$n',
      params: { d: String(d), n: String(n) },
      search: { focus: '1' },
    })
  }, [router])

  const handleSave = useCallback((baytIndex: number) => {
    saveMasnaviPosition(section.d, section.n, baytIndex)
  }, [section.d, section.n])

  const famousItems = useMemo(() => FAMOUS_MASNAVI.map((f) => ({
    key: `${f.d}-${f.n}`,
    badge: `${faNum(f.d)}/${faNum(f.n)}`,
    title: f.title,
    onSelect: () => goSection(f.d, f.n),
  })), [goSection])

  const searchItems = useCallback((query: string) => {
    const q = plainFa(query)
    const list = q.length < 1
      ? MASNAVI_INDEX.filter((x) => x.d === section.d).slice(0, 35)
      : MASNAVI_INDEX.filter((x) => plainFa(`${x.title} ${x.first} ${x.second}`).includes(q)).slice(0, 40)
    return list.map((x) => ({
      key: `${x.d}-${x.n}`,
      badge: `${faNum(x.d)}/${faNum(x.n)}`,
      title: x.title,
      onSelect: () => goSection(x.d, x.n),
    }))
  }, [section.d, goSection])

  const openRandom = () => {
    const pick = MASNAVI_INDEX[Math.floor(Math.random() * MASNAVI_INDEX.length)]
    if (!pick) return
    void router.navigate({
      to: '/library/masnavi/daftar/$d/section/$n',
      params: { d: String(pick.d), n: String(pick.n) },
    })
  }

  return (
    <div className="rm">
      <div className="rm-wrap">
        <nav className="rm-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <Link to={MASNAVI_PATH}>مثنوی معنوی</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">دفتر {faNum(section.d)} · بخش {faNum(section.n)}</span>
        </nav>

        <header className="rm-detail-head">
          <p className="rm-kicker">مثنوی معنوی مولانا · دفتر {faNum(section.d)} · بخش {faNum(section.n)}</p>
          <h1>{section.title}</h1>
          <div className="rm-detail-meta">
            <span className="rm-chip">{faNum(section.bayts.length)} بیت</span>
            {section.metre && <span className="rm-chip">وزن: {section.metre}</span>}
            <a className="rm-chip" href={section.url} target="_blank" rel="noopener noreferrer">منبع گنجور ↗</a>
          </div>

          {section.summary.text && (
            <div className="rm-summary">
              <span className="rm-summary-tag">
                {section.summary.ai ? 'خلاصهٔ بخش (گنجور · بازنویسی هوشمند)' : 'خلاصهٔ بخش (گنجور)'}
              </span>
              <div>{section.summary.text}</div>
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
          cite={`مولانا، مثنوی معنوی، دفتر ${faNum(section.d)}، بخش ${faNum(section.n)}`}
          path={masnaviSectionPath(section.d, section.n)}
          book="rumi-masnavi"
        >
          <ol className="vr-list">
            {section.bayts.map((b, i) => {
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

        <nav className="rm-pager" aria-label="جابه‌جایی میان بخش‌های مثنوی">
          <div>
            {prev ? (
              <Link className="rm-btn is-surface" to="/library/masnavi/daftar/$d/section/$n" params={{ d: String(prev.d), n: String(prev.n) }}>
                ← بخش پیشین (دفتر {faNum(prev.d)}، بخش {faNum(prev.n)})
              </Link>
            ) : <span />}
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="rm-btn is-surface" onClick={openRandom}>حکایت تصادفی</button>
            <Link className="rm-btn is-surface" to={MASNAVI_PATH}>فهرست ۶ دفتر</Link>
          </div>
          <div>
            {next ? (
              <Link className="rm-btn is-surface" to="/library/masnavi/daftar/$d/section/$n" params={{ d: String(next.d), n: String(next.n) }}>
                بخش بعدی (دفتر {faNum(next.d)}، بخش {faNum(next.n)}) →
              </Link>
            ) : <span />}
          </div>
        </nav>
      </div>

      {reading !== null && (
        <Suspense fallback={null}>
          <RumiBookReader
            bookKey="masnavi"
            bookLabel="مثنوی معنوی"
            headingA={`مثنوی معنوی · دفتر ${faNum(section.d)}، بخش ${faNum(section.n)}`}
            headingB={section.title}
            cite={`مولانا، مثنوی معنوی، دفتر ${faNum(section.d)}، بخش ${faNum(section.n)}`}
            pagePath={masnaviSectionPath(section.d, section.n)}
            fileSlug={`masnavi-d${section.d}-s${section.n}`}
            metre={section.metre}
            summary={section.summary}
            bayts={section.bayts}
            ganjoorUrl={section.url}
            startIndex={reading}
            prevLabel={prev ? `بخش پیشین (${faNum(prev.d)}/${faNum(prev.n)})` : undefined}
            nextLabel={next ? `بخش بعدی (${faNum(next.d)}/${faNum(next.n)})` : undefined}
            onPrev={prev ? () => goSection(prev.d, prev.n) : undefined}
            onNext={next ? () => goSection(next.d, next.n) : undefined}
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
