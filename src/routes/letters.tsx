import { createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  HISTORICAL_LETTERS,
  LETTER_ERAS,
  LETTER_THEMES,
  type LetterEra,
  type LetterTheme,
} from '../data/letters'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/letters')({
  head: () =>
    seo({
      title: 'نامه‌ها و فرمان‌هایی که ایران را عوض کردند — آرشیو مستند اسناد تاریخی',
      description: 'گزیدهٔ مستند ۸ نامه، فرمان و تلگراف تاریخ‌ساز ایران از فرمان داریوش به گاداتاس و سیاست‌نامه تا نامه‌های شاه عباس، عباس‌میرزا، امیرکبیر و ستارخان.',
      path: '/letters',
    }),
  component: LettersPage,
})

function LettersPage() {
  const [selectedEra, setSelectedEra] = useState<'همه' | LetterEra>('همه')
  const [selectedTheme, setSelectedTheme] = useState<'همه' | LetterTheme>('همه')
  const [query, setQuery] = useState<string>('')
  const [selectedId, setSelectedId] = useState<string>(HISTORICAL_LETTERS[0].id)

  const filteredLetters = useMemo(() => {
    const q = query.trim().toLowerCase()
    return HISTORICAL_LETTERS.filter((doc) => {
      if (selectedEra !== 'همه' && doc.era !== selectedEra) return false
      if (selectedTheme !== 'همه' && doc.theme !== selectedTheme) return false
      if (!q) return true
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.subtitle.toLowerCase().includes(q) ||
        doc.sender.toLowerCase().includes(q) ||
        doc.excerptText.toLowerCase().includes(q)
      )
    })
  }, [selectedEra, selectedTheme, query])

  const activeLetter = useMemo(
    () =>
      filteredLetters.find((l) => l.id === selectedId) ??
      filteredLetters[0] ??
      HISTORICAL_LETTERS[0],
    [filteredLetters, selectedId],
  )

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
          آرشیو مستند تاریخ ایران · ۸ سند، فرمان، نامه و تلگراف اثرگذار
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
          نامه‌ها و فرمان‌هایی که ایران را عوض کردند
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
          متن برگزیدهٔ اسناد واقعی، زبان اصلی و شیوهٔ بقای سند (از سنگ‌نبشته و بایگانی‌های ونیز تا تلگراف‌خانهٔ تبریز و
          دیوان لاهه) همراه با خلاصهٔ فارسی روان و تفکیک روشن شواهد تاریخی از معنای امروزی.
        </p>

        {/* Search + filters */}
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="md:col-span-5">
            <label htmlFor="letter-search" className="sr-only">
              جست‌وجو در نامه‌ها و فرمان‌ها
            </label>
            <input
              id="letter-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو (مثلاً داریوش، امیرکبیر، ستارخان، دارالفنون...)"
              className="w-full rounded-xl border border-ink/15 bg-canvas/75 px-4 py-2 text-sm text-ink placeholder:text-ink-soft/70 focus:border-gold focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1.5 md:col-span-7">
            {LETTER_ERAS.map((era) => {
              const active = era === selectedEra
              return (
                <button
                  key={era}
                  type="button"
                  onClick={() => setSelectedEra(era)}
                  className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                    active
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-ink/15 bg-canvas/50 text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {era}
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center gap-1.5">
          <span className="ml-1 text-xs text-ink-soft">موضوع:</span>
          {LETTER_THEMES.map((theme) => {
            const active = theme === selectedTheme
            return (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
                  active
                    ? 'border-emerald-400/60 bg-emerald-500/15 text-emerald-300'
                    : 'border-ink/15 bg-canvas/50 text-ink-soft hover:border-gold/40 hover:text-ink'
                }`}
              >
                {theme}
              </button>
            )
          })}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Document List */}
        <aside className="space-y-2.5 lg:col-span-4" aria-label="فهرست نامه‌ها و فرمان‌ها">
          {filteredLetters.length === 0 ? (
            <div className="rounded-2xl border border-ink/15 bg-surface/60 p-5 text-sm text-ink-soft">
              سندی با این فیلتر یافت نشد. فیلترها یا واژهٔ جست‌وجو را تغییر دهید.
            </div>
          ) : (
            filteredLetters.map((doc) => {
              const selected = doc.id === activeLetter.id
              return (
                <button
                  key={doc.id}
                  type="button"
                  onClick={() => setSelectedId(doc.id)}
                  className={`w-full rounded-2xl border p-4 text-right transition ${
                    selected
                      ? 'border-gold bg-gold/12 shadow-sm'
                      : 'border-ink/12 bg-surface/65 hover:border-gold/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-gold">{doc.era}</span>
                    <span className="text-[11px] text-ink-soft">{doc.theme}</span>
                  </div>
                  <h2 className="mt-1 text-sm font-extrabold text-ink">{doc.title}</h2>
                  <p className="mt-1 text-xs text-ink-soft">{doc.dateLabel}</p>
                </button>
              )
            })
          )}
        </aside>

        {/* Archival Folio Viewer */}
        <article className="rounded-3xl border border-gold/30 bg-surface/80 p-5 sm:p-8 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-gold/35 bg-gold/15 px-3 py-0.5 text-xs font-bold text-gold">
              {activeLetter.era}
            </span>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/10 px-3 py-0.5 text-xs font-semibold text-emerald-300">
              {activeLetter.theme}
            </span>
            <span className="rounded-full border border-ink/15 bg-canvas/60 px-3 py-0.5 text-xs text-ink-soft">
              {activeLetter.dateCertainty}
            </span>
          </div>

          <h2 className="mt-3 text-xl font-extrabold text-ink sm:text-2xl">{activeLetter.title}</h2>
          <p className="mt-1.5 text-sm text-ink-soft">{activeLetter.subtitle}</p>

          {/* Metadata Box */}
          <div className="mt-5 grid grid-cols-1 gap-3 rounded-2xl border border-ink/10 bg-canvas/55 p-4 sm:grid-cols-2">
            <div>
              <span className="text-[11px] font-semibold text-gold">فرستنده / صادرکننده:</span>
              <p className="mt-0.5 text-xs font-bold text-ink">{activeLetter.sender}</p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gold">گیرنده / مخاطب:</span>
              <p className="mt-0.5 text-xs font-bold text-ink">{activeLetter.recipient}</p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gold">تاریخ سند:</span>
              <p className="mt-0.5 text-xs text-ink">{activeLetter.dateLabel}</p>
            </div>
            <div>
              <span className="text-[11px] font-semibold text-gold">زبان اصل سند:</span>
              <p className="mt-0.5 text-xs text-ink">{activeLetter.originalLanguage}</p>
            </div>
          </div>

          {/* Archival Folio Excerpt */}
          <section className="mt-6 rounded-2xl border-2 border-gold/30 bg-[#1B1711]/90 p-5 sm:p-6">
            <div className="mb-2 flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold tracking-wide text-gold">
                متن برگزیده / ترجمهٔ مستند
              </h3>
              <span className="text-[11px] text-amber-200/80">برگ آرشیوی</span>
            </div>
            <blockquote className="text-sm leading-8 text-amber-50 sm:text-base sm:leading-9">
              {activeLetter.excerptText}
            </blockquote>
            <p className="mt-4 border-t border-gold/20 pt-3 text-xs leading-6 text-amber-200/85">
              <strong>چگونگی بقای سند:</strong> {activeLetter.preservationNote}
            </p>
          </section>

          {/* Plain Modern Persian Summary */}
          <section className="mt-5 rounded-2xl border border-ink/10 bg-canvas/55 p-4 sm:p-5">
            <h3 className="text-sm font-extrabold text-ink">خلاصه به فارسی امروزی</h3>
            <p className="mt-2 text-sm leading-7 text-ink-soft">{activeLetter.plainSummary}</p>
          </section>

          {/* Strict Separation: Historical Significance vs Modern Reading */}
          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <section className="rounded-2xl border border-emerald-400/25 bg-emerald-950/15 p-4">
              <h3 className="text-sm font-extrabold text-emerald-300">
                زمینه و اهمیت تاریخی (چرا ایران را عوض کرد؟)
              </h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-6 text-ink-soft sm:text-sm sm:leading-7">
                {activeLetter.historicalSignificance.map((item, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-emerald-400">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>

            <section className="rounded-2xl border border-gold/25 bg-gold/5 p-4">
              <h3 className="text-sm font-extrabold text-gold">تحلیل و معنای امروزی</h3>
              <ul className="mt-2.5 space-y-2 text-xs leading-6 text-ink-soft sm:text-sm sm:leading-7">
                {activeLetter.modernReading.map((item, idx) => (
                  <li key={idx} className="flex gap-2">
                    <span className="text-gold">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </section>
          </div>

          {/* Sources */}
          <section className="mt-5 rounded-2xl border border-ink/10 bg-canvas/50 p-4">
            <h3 className="text-xs font-bold text-gold">منابع و مآخذ</h3>
            <ul className="mt-2 flex flex-wrap gap-2">
              {activeLetter.sources.map((src, idx) => (
                <li
                  key={idx}
                  className="rounded-lg border border-ink/12 bg-surface/70 px-3 py-1 text-xs text-ink-soft"
                >
                  {src}
                </li>
              ))}
            </ul>
          </section>
        </article>
      </div>
    </main>
  )
}
