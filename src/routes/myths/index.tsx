import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import { loadDoor } from '../../data/doors/load'
import {
  MYTH_RADAR_ITEMS,
  MYTH_TOPIC_LABELS,
  MYTH_VERDICT_META,
  type MythRadarItem,
  type MythTopic,
  type MythVerdict,
} from '../../data/myths'
import { seo } from '../../lib/seo'

export const Route = createFileRoute('/myths/')({
  loader: async () => ({ door: await loadDoor('myths') }),
  head: ({ loaderData: d }) =>
    d
      ? seo({
          title: 'رادار «راست یا افسانه؟» در تاریخ ایران — ۱۵ باور مشهور با شواهد مستند',
          description: 'رادار راست یا افسانه در تاریخ ایران: پانزده باور مشهور از نام ایران و استوانهٔ کوروش تا قنات و تخت‌جمشید با آزمون ورق‌زدنی و شواهد معتبر.',
          path: d.door.path,
        })
      : {},
  component: MythRadarPage,
})

function MythRadarPage() {
  const [selectedTopic, setSelectedTopic] = useState<MythTopic | 'all'>('all')
  const [query, setQuery] = useState('')
  const [guesses, setGuesses] = useState<Record<string, MythVerdict>>({})
  const [archiveRevealAll, setArchiveRevealAll] = useState(false)
  const { door } = Route.useLoaderData()

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase()
    return MYTH_RADAR_ITEMS.filter((item) => {
      if (selectedTopic !== 'all' && item.topic !== selectedTopic) return false
      if (!q) return true
      return (
        item.shortTitle.toLowerCase().includes(q) ||
        item.claim.toLowerCase().includes(q) ||
        item.evidence.toLowerCase().includes(q)
      )
    })
  }, [selectedTopic, query])

  const answeredCount = Object.keys(guesses).length
  const correctCount = useMemo(
    () =>
      MYTH_RADAR_ITEMS.filter((item) => guesses[item.id] !== undefined && guesses[item.id] === item.verdict).length,
    [guesses],
  )

  const handleGuess = (id: string, guess: MythVerdict) => {
    setGuesses((prev) => ({ ...prev, [id]: guess }))
  }

  const resetQuiz = () => {
    setGuesses({})
    setArchiveRevealAll(false)
  }

  return (
    <div dir="rtl" className="min-h-screen pb-16">
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-medium text-gold">
              رادار راست یا افسانه؟
            </span>
            <span className="rounded-full border border-turquoise/30 bg-turquoise/10 px-3 py-1 text-turquoise">
              ۱۵ باور مشهور تاریخ ایران با منبع معتبر
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-4xl">
            رادار «راست یا افسانه؟» در تاریخ ایران
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
            پانزده باور پرگفت‌وگو دربارهٔ تاریخ ایران؛ پیش از دیدن پاسخ، حدس بزن هر ادعا «مستند»،
            «نیمه‌واقعی» یا «افسانه» است تا کارت برگردد و شواهد دقیق، ریشهٔ سوءبرداشت و منابع پژوهشی را ببینی.
          </p>

          {/* Live Score Tracker */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold/25 bg-obsidian/55 p-4">
            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
              <span className="font-bold text-gold">
                تست رادار تاریخ: {correctCount} درست از {answeredCount} پاسخ (کل: {MYTH_RADAR_ITEMS.length})
              </span>
              <div className="h-2 w-32 overflow-hidden rounded-full bg-ink/15">
                <div
                  className="h-full bg-gold transition-all"
                  style={{ width: `${Math.round((answeredCount / MYTH_RADAR_ITEMS.length) * 100)}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setArchiveRevealAll((v) => !v)}
                aria-pressed={archiveRevealAll}
                className="rounded-xl border border-turquoise/40 bg-turquoise/10 px-3.5 py-1.5 text-xs font-semibold text-turquoise transition hover:bg-turquoise/20"
              >
                {archiveRevealAll ? 'بازگشت به حالت آزمون' : 'نمایش همهٔ پاسخ‌ها'}
              </button>
              {answeredCount > 0 && (
                <button
                  type="button"
                  onClick={resetQuiz}
                  className="rounded-xl border border-ink/20 bg-surface/70 px-3 py-1.5 text-xs font-medium text-ink-soft hover:text-ink"
                >
                  پاک‌کردن امتیاز
                </button>
              )}
            </div>
          </div>
        </header>

        {/* Topic Filters & Search */}
        <section aria-label="فیلتر و جست‌وجوی باورها" className="mb-6 flex flex-col gap-3 rounded-2xl border border-ink/10 bg-surface/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setSelectedTopic('all')}
              aria-pressed={selectedTopic === 'all'}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                selectedTopic === 'all'
                  ? 'bg-gold text-obsidian font-bold'
                  : 'border border-ink/15 bg-surface/60 text-ink-soft hover:text-ink'
              }`}
            >
              همهٔ موضوعات ({MYTH_RADAR_ITEMS.length})
            </button>
            {(Object.keys(MYTH_TOPIC_LABELS) as MythTopic[]).map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                aria-pressed={selectedTopic === topic}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  selectedTopic === topic
                    ? 'bg-gold text-obsidian font-bold'
                    : 'border border-ink/15 bg-surface/60 text-ink-soft hover:text-ink'
                }`}
              >
                {MYTH_TOPIC_LABELS[topic]}
              </button>
            ))}
          </div>

          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="جست‌وجو (مثلاً کوروش، قنات، شطرنج...)"
            aria-label="جست‌وجو در باورهای تاریخ ایران"
            className="w-full rounded-xl border border-ink/20 bg-obsidian/50 px-3.5 py-2 text-xs text-ink placeholder:text-ink-soft focus:border-gold focus:outline-none sm:w-64"
          />
        </section>

        {/* Flip Cards Grid */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-gold/25 bg-surface/60 p-8 text-center text-sm text-ink-soft">
            موردی با این جست‌وجو پیدا نشد.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredItems.map((item: MythRadarItem) => {
              const userGuess = guesses[item.id]
              const isRevealed = archiveRevealAll || userGuess !== undefined
              const isCorrect = userGuess === item.verdict
              const verdictMeta = MYTH_VERDICT_META[item.verdict]

              return (
                <article
                  key={item.id}
                  className={`flex flex-col justify-between rounded-3xl border bg-surface/80 p-5 transition sm:p-6 ${
                    isRevealed ? verdictMeta.ringCls : 'border-gold/20'
                  }`}
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-gold">
                        {MYTH_TOPIC_LABELS[item.topic]}
                      </span>
                      {isRevealed && (
                        <span className={`rounded-full border px-2.5 py-0.5 font-bold ${verdictMeta.badgeCls}`}>
                          {verdictMeta.label}
                        </span>
                      )}
                    </div>

                    <h2 className="text-base font-bold text-ink sm:text-lg">{item.shortTitle}</h2>
                    <p className="mt-2 rounded-2xl border border-ink/10 bg-obsidian/40 p-3.5 text-sm leading-7 text-ink">
                      «{item.claim}»
                    </p>
                  </div>

                  {!isRevealed ? (
                    <div className="mt-4 space-y-2 border-t border-ink/10 pt-4">
                      <div className="text-xs font-semibold text-ink-soft">حدس تو چیست؟</div>
                      <div className="grid grid-cols-3 gap-2">
                        {(
                          [
                            ['verified', 'مستند'],
                            ['nuanced', 'نیمه‌واقعی'],
                            ['myth', 'افسانه'],
                          ] as const
                        ).map(([v, label]) => (
                          <button
                            key={v}
                            type="button"
                            onClick={() => handleGuess(item.id, v)}
                            className="rounded-xl border border-gold/30 bg-gold/10 px-2 py-2 text-xs font-bold text-gold transition hover:bg-gold hover:text-obsidian"
                          >
                            {label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4 space-y-3 border-t border-ink/10 pt-4 text-xs leading-6">
                      {userGuess && (
                        <div
                          className={`rounded-xl px-3 py-2 font-bold ${
                            isCorrect
                              ? 'bg-emerald-500/15 text-emerald-300'
                              : 'bg-rose-500/15 text-rose-200'
                          }`}
                        >
                          {isCorrect
                            ? `آفرین! حدس تو («${MYTH_VERDICT_META[userGuess].shortLabel}») دقیقاً درست بود.`
                            : `حدس تو «${MYTH_VERDICT_META[userGuess].shortLabel}» بود؛ نتیجهٔ مستند: «${verdictMeta.shortLabel}».`}
                        </div>
                      )}

                      <p className="font-medium text-ink">{item.verdictSummary}</p>

                      <div className="space-y-2 rounded-2xl border border-ink/10 bg-obsidian/45 p-3.5 text-ink-soft">
                        <p>
                          <span className="font-bold text-emerald-300">شواهد تاریخی: </span>
                          {item.evidence}
                        </p>
                        <p>
                          <span className="font-bold text-amber-200">ریشهٔ سوءبرداشت: </span>
                          {item.misconceptionOrigin}
                        </p>
                        <p>
                          <span className="font-bold text-turquoise">نکتهٔ تحلیلی: </span>
                          {item.threeLayerNote}
                        </p>
                      </div>

                      <div className="text-[11px] text-ink-soft">
                        <span className="font-semibold text-ink">منابع: </span>
                        {item.sources.join(' — ')}
                      </div>

                      <div className="flex flex-wrap gap-3 pt-1">
                        {item.doorSlug && (
                          <Link
                            to="/myths/$slug"
                            params={{ slug: item.doorSlug }}
                            className="font-semibold text-gold hover:underline"
                          >
                            پروندهٔ تفصیلی این باور ←
                          </Link>
                        )}
                        {item.relatedLink && (
                          <Link
                            to={item.relatedLink.href}
                            className="font-semibold text-turquoise hover:underline"
                          >
                            {item.relatedLink.label} ←
                          </Link>
                        )}
                      </div>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </section>

      <section aria-label="پرونده‌های تفصیلی باورها" className="mx-auto max-w-6xl px-4 pt-2 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border border-ink/15 bg-surface/75 p-6">
          <h2 className="text-xl font-extrabold text-ink">پرونده‌های تفصیلی باورها</h2>
          <div className="dr-list mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {door.entries.map((entry) => (
              <Link
                key={entry.slug}
                to="/myths/$slug"
                params={{ slug: entry.slug }}
                className="rounded-2xl border border-ink/12 bg-canvas/65 p-4 transition hover:border-gold/50"
              >
                <p className="text-sm font-extrabold text-ink">{entry.name}</p>
                <p className="mt-1 text-xs text-ink-soft">{entry.line}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}
