import { Link, useRouter } from '@tanstack/react-router'
import { lazy, Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import {
  FAMOUS_KHAMSEH, KHAMSEH_INDEX, KHAMSEH_PATH, analyzeKhamsehBaytArtistry, extractKhamsehBaytGlossary, khamsehBookMeta, khamsehNextRef, khamsehPrevRef, khamsehSectionPath, type KhamsehSection,
} from '../../../data/library/khamseh'
import { LIBRARY_PATH } from '../../../data/library'
import { plainFa } from '../../../lib/shahnamehReader'
import { faNum } from '../../../lib/verseReader'
import { VerseReader } from '../../verse/VerseReader'
import { Bayt } from '../../verse/Bayt'
import { VerseExplanation } from '../../verse/VerseExplanation'
import { saveKhamsehPosition } from './KhamsehLandingPage'
import '../naskh.css'
import '../rumi/rumi.css'

const RumiBookReader = lazy(() => import('../rumi/RumiBookReader').then((m) => ({ default: m.RumiBookReader })))

export function KhamsehSectionPage({
  section,
  initialFocus = false,
  initialBayt = 0,
}: {
  section: KhamsehSection
  initialFocus?: boolean
  initialBayt?: number
}) {
  const router = useRouter()
  const [showAll, setShowAll] = useState(false)
  const [reading, setReading] = useState<number | null>(null)
  const book = khamsehBookMeta(section.g)
  const bookTitle = book?.title ?? `گنج ${faNum(section.g)}`

  useEffect(() => {
    setReading(initialFocus ? initialBayt : null)
  }, [section.g, section.n, initialFocus, initialBayt])

  const prev = useMemo(() => khamsehPrevRef(section.g, section.n), [section.g, section.n])
  const next = useMemo(() => khamsehNextRef(section.g, section.n), [section.g, section.n])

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

  const goSection = useCallback((g: number, n: number) => {
    void router.navigate({
      to: '/library/khamseh/ganj/$g/section/$n',
      params: { g: String(g), n: String(n) },
      search: { focus: '1' },
    })
  }, [router])

  const handleSave = useCallback((baytIndex: number) => {
    saveKhamsehPosition(section.g, section.n, baytIndex)
  }, [section.g, section.n])

  const famousItems = useMemo(() => FAMOUS_KHAMSEH.map((f) => ({
    key: `${f.g}-${f.n}`,
    badge: `${faNum(f.g)}/${faNum(f.n)}`,
    title: f.title,
    onSelect: () => goSection(f.g, f.n),
  })), [goSection])

  const searchItems = useCallback((query: string) => {
    const q = plainFa(query)
    const list = q.length < 1
      ? KHAMSEH_INDEX.filter((x) => x.g === section.g).slice(0, 35)
      : KHAMSEH_INDEX.filter((x) => plainFa(`${x.title} ${x.first} ${x.second}`).includes(q)).slice(0, 40)
    return list.map((x) => ({
      key: `${x.g}-${x.n}`,
      badge: `${faNum(x.g)}/${faNum(x.n)}`,
      title: x.title,
      onSelect: () => goSection(x.g, x.n),
    }))
  }, [section.g, goSection])

  const openRandom = () => {
    const pick = KHAMSEH_INDEX[Math.floor(Math.random() * KHAMSEH_INDEX.length)]
    if (!pick) return
    void router.navigate({
      to: '/library/khamseh/ganj/$g/section/$n',
      params: { g: String(pick.g), n: String(pick.n) },
    })
  }

  return (
    <div className="rm">
      <div className="rm-wrap">
        <nav className="rm-crumb" aria-label="مسیر صفحه">
          <Link to={LIBRARY_PATH}>کتابخانه</Link>
          <span aria-hidden="true">›</span>
          <Link to={KHAMSEH_PATH}>خمسهٔ نظامی</Link>
          <span aria-hidden="true">›</span>
          <span aria-current="page">{bookTitle} · بخش {faNum(section.n)}</span>
        </nav>

        <header className="rm-detail-head">
          <p className="rm-kicker">خمسهٔ نظامی گنجوی · {bookTitle} · بخش {faNum(section.n)}</p>
          <h1>{section.title}</h1>
          <div className="rm-detail-meta">
            <span className="rm-chip">{faNum(section.bayts.filter((b) => b.l[1]).length)} بیت</span>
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
          cite={`نظامی گنجوی، خمسه (${bookTitle})، بخش ${faNum(section.n)}`}
          path={khamsehSectionPath(section.g, section.n)}
          book="nezami-khamseh"
        >
          <ol className="vr-list">
            {section.bayts.map((b, i) => {
              const glossary = extractKhamsehBaytGlossary(b.l[0], b.l[1])
              return (
                <Bayt
                  key={i}
                  id={`b-${i + 1}`}
                  n={i + 1}
                  {...(b.l[1] ? { lines: [b.l[0], b.l[1]] as [string, string] } : { prose: b.l[0] })}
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

        <nav className="rm-pager" aria-label="جابه‌جایی میان بخش‌های خمسهٔ نظامی">
          <div>
            {prev ? (
              <Link className="rm-btn is-surface" to="/library/khamseh/ganj/$g/section/$n" params={{ g: String(prev.g), n: String(prev.n) }}>
                ← بخش پیشین ({khamsehBookMeta(prev.g)?.title}، بخش {faNum(prev.n)})
              </Link>
            ) : <span />}
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="rm-btn is-surface" onClick={openRandom}>داستان تصادفی</button>
            <Link className="rm-btn is-surface" to={KHAMSEH_PATH}>فهرست ۵ گنج</Link>
          </div>
          <div>
            {next ? (
              <Link className="rm-btn is-surface" to="/library/khamseh/ganj/$g/section/$n" params={{ g: String(next.g), n: String(next.n) }}>
                بخش بعدی ({khamsehBookMeta(next.g)?.title}، بخش {faNum(next.n)}) →
              </Link>
            ) : <span />}
          </div>
        </nav>
      </div>

      {reading !== null && (
        <Suspense fallback={null}>
          <RumiBookReader
            bookKey="khamseh"
            bookLabel="خمسهٔ نظامی"
            headingA={`${bookTitle} · بخش ${faNum(section.n)}`}
            headingB={section.title}
            cite={`نظامی گنجوی، خمسه (${bookTitle})، بخش ${faNum(section.n)}`}
            pagePath={khamsehSectionPath(section.g, section.n)}
            fileSlug={`khamseh-g${section.g}-s${section.n}`}
            metre={section.metre}
            summary={section.summary}
            bayts={section.bayts}
            ganjoorUrl={section.url}
            startIndex={reading}
            prevLabel={prev ? `بخش پیشین (${faNum(prev.g)}/${faNum(prev.n)})` : undefined}
            nextLabel={next ? `بخش بعدی (${faNum(next.g)}/${faNum(next.n)})` : undefined}
            onPrev={prev ? () => goSection(prev.g, prev.n) : undefined}
            onNext={next ? () => goSection(next.g, next.n) : undefined}
            onSaveBayt={handleSave}
            searchItems={searchItems}
            famousItems={famousItems}
            extractGlossary={extractKhamsehBaytGlossary}
            analyzeArtistry={analyzeKhamsehBaytArtistry}
            onClose={closeFocus}
          />
        </Suspense>
      )}
    </div>
  )
}
