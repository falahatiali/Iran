import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  HISTORICAL_DILEMMAS,
  INITIAL_METERS,
  applyDecisionDeltas,
  evaluateGovernanceProfile,
  type GovernanceMeters,
} from '../data/decisions'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/decisions')({
  head: () =>
    seo({
      title: 'جای شاه و وزیر: شبیه‌ساز تصمیم‌گیری در شش دوراهی تاریخ ایران',
      description: 'در شش دوراهی سرنوشت‌ساز تاریخ ایران از داریوش و انوشیروان تا نظام‌الملک، شاه عباس، امیرکبیر و مشروطه تصمیم بگیرید و با تاریخ واقعی بسنجید.',
      path: '/decisions',
    }),
  component: DecisionsSimulatorPage,
})

const METER_META: readonly {
  key: keyof GovernanceMeters
  label: string
  barClass: string
}[] = [
  { key: 'treasury', label: 'خزانه و اقتصاد', barClass: 'bg-gold' },
  { key: 'stability', label: 'امنیت و پایداری', barClass: 'bg-turquoise' },
  { key: 'freedom', label: 'آزادی و حقوق مالکیت', barClass: 'bg-emerald-400' },
  { key: 'knowledge', label: 'علم و فرهنگ', barClass: 'bg-sky-400' },
]

function formatDelta(n: number): string {
  if (n > 0) return `+${n}`
  return `${n}`
}

function DecisionsSimulatorPage() {
  const [stepIndex, setStepIndex] = useState(0)
  const [selectedByDilemma, setSelectedByDilemma] = useState<Record<string, string>>({})

  const currentDilemma = HISTORICAL_DILEMMAS[stepIndex]
  const currentChoiceId = selectedByDilemma[currentDilemma.id]
  const currentChoice = currentDilemma.choices.find((c) => c.id === currentChoiceId)

  const meters = useMemo(() => {
    let state = { ...INITIAL_METERS }
    for (const d of HISTORICAL_DILEMMAS) {
      const pickedId = selectedByDilemma[d.id]
      if (!pickedId) continue
      const found = d.choices.find((c) => c.id === pickedId)
      if (found) state = applyDecisionDeltas(state, found.deltas)
    }
    return state
  }, [selectedByDilemma])

  const answeredCount = Object.keys(selectedByDilemma).length
  const allCompleted = answeredCount === HISTORICAL_DILEMMAS.length
  const profile = useMemo(() => evaluateGovernanceProfile(meters), [meters])

  const handleChoose = (choiceId: string) => {
    setSelectedByDilemma((prev) => ({ ...prev, [currentDilemma.id]: choiceId }))
  }

  const handleReset = () => {
    setSelectedByDilemma({})
    setStepIndex(0)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
          شبیه‌ساز تعاملی کشورداری · ۶ دوراهی واقعی تاریخ ایران
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
          جای شاه و وزیر: تو در تاریخ چه تصمیمی می‌گرفتی؟
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
          در شش نقطهٔ عطف تاریخ ایران تصمیم بگیر، اثر زندهٔ انتخابت را بر خزانه، امنیت، حقوق مالکیت و دانش ببین و سپس
          آن را با آنچه واقعاً در تاریخ رخ داد مقایسه کن.
        </p>

        {/* Live 4 Governance Meters */}
        <div
          data-testid="governance-meters"
          className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4"
        >
          {METER_META.map((m) => {
            const val = meters[m.key]
            return (
              <div
                key={m.key}
                className="rounded-2xl border border-ink/15 bg-canvas/70 p-3.5"
              >
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-ink">{m.label}</span>
                  <span className="text-gold" data-testid={`meter-${m.key}`}>{val} از ۱۰۰</span>
                </div>
                <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-ink/15">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${m.barClass}`}
                    style={{ width: `${val}%` }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </header>

      {/* Scenario Stepper */}
      <nav aria-label="دوراهی‌های تاریخی" className="mb-6 flex flex-wrap gap-2">
        {HISTORICAL_DILEMMAS.map((d, idx) => {
          const active = idx === stepIndex
          const done = Boolean(selectedByDilemma[d.id])
          return (
            <button
              key={d.id}
              type="button"
              onClick={() => setStepIndex(idx)}
              className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                active
                  ? 'border-gold bg-gold/20 text-gold'
                  : done
                    ? 'border-turquoise/45 bg-turquoise/10 text-turquoise'
                    : 'border-ink/15 bg-surface/60 text-ink-soft hover:border-gold/40 hover:text-ink'
              }`}
            >
              <span>{d.order}.</span>
              <span>{d.leader}</span>
              {done && <span aria-label="تکمیل‌شده">✓</span>}
            </button>
          )
        })}
      </nav>

      {/* Active Dilemma Card */}
      <section
        data-testid="active-dilemma"
        className="mb-8 rounded-3xl border border-gold/25 bg-surface/85 p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-gold/15 px-3 py-1 text-xs font-bold text-gold">
            دوراهی {currentDilemma.order} از {HISTORICAL_DILEMMAS.length} · {currentDilemma.eraLabel}
          </span>
          <span className="text-xs font-semibold text-ink-soft">
            {currentDilemma.year} · {currentDilemma.location}
          </span>
        </div>

        <h2 className="mt-3 text-xl font-extrabold text-ink sm:text-2xl">
          {currentDilemma.leader}: {currentDilemma.title}
        </h2>
        <p className="mt-3 text-sm leading-8 text-ink-soft sm:text-base">
          {currentDilemma.scene}
        </p>
        <p className="mt-4 text-sm font-extrabold text-gold sm:text-base">
          {currentDilemma.dilemmaQuestion}
        </p>

        {/* 3 Policy Choices */}
        <div className="mt-5 grid grid-cols-1 gap-3.5 lg:grid-cols-3">
          {currentDilemma.choices.map((choice, idx) => {
            const picked = currentChoiceId === choice.id
            return (
              <button
                key={choice.id}
                type="button"
                data-testid={`decision-choice-${idx}`}
                onClick={() => handleChoose(choice.id)}
                className={`flex flex-col justify-between rounded-2xl border p-4 text-right transition ${
                  picked
                    ? 'border-gold bg-gold/15 shadow-md'
                    : 'border-ink/15 bg-canvas/65 hover:border-gold/50 hover:bg-canvas/90'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-gold">گزینهٔ {idx + 1}</span>
                    {picked && (
                      <span className="rounded-full bg-gold px-2.5 py-0.5 text-[11px] font-bold text-night">
                        انتخاب تو
                      </span>
                    )}
                  </div>
                  <h3 className="mt-2 text-sm font-extrabold leading-6 text-ink">
                    {choice.label}
                  </h3>
                  <p className="mt-2 text-xs leading-6 text-ink-soft">
                    {choice.summary}
                  </p>
                </div>
                {currentChoice && (
                  <div className="mt-4 flex flex-wrap gap-1.5 border-t border-ink/10 pt-3 text-[11px]">
                    <span className="rounded bg-surface px-2 py-0.5 text-gold">خزانه: {formatDelta(choice.deltas.treasury)}</span>
                    <span className="rounded bg-surface px-2 py-0.5 text-turquoise">امنیت: {formatDelta(choice.deltas.stability)}</span>
                    <span className="rounded bg-surface px-2 py-0.5 text-emerald-400">مالکیت: {formatDelta(choice.deltas.freedom)}</span>
                    <span className="rounded bg-surface px-2 py-0.5 text-sky-400">دانش: {formatDelta(choice.deltas.knowledge)}</span>
                  </div>
                )}
              </button>
            )
          })}
        </div>

        {/* Reveal Consequences & Real History after choice */}
        {currentChoice && (
          <div data-testid="decision-outcome" className="mt-6 space-y-4">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-gold/30 bg-canvas/75 p-4">
                <p className="text-xs font-extrabold text-gold">پیامد فوری انتخاب تو</p>
                <p className="mt-1.5 text-sm leading-7 text-ink">{currentChoice.immediateOutcome}</p>
                <p className="mt-3 text-xs font-extrabold text-turquoise">پیامد بلندمدت</p>
                <p className="mt-1 text-xs leading-6 text-ink-soft">{currentChoice.longTermOutcome}</p>
              </div>
              <div className="rounded-2xl border border-turquoise/35 bg-turquoise/5 p-4">
                <p className="text-xs font-extrabold text-turquoise">در تاریخ واقعی چه شد؟</p>
                <p className="mt-1.5 text-sm leading-7 text-ink">{currentDilemma.realHistory}</p>
                <p className="mt-2 text-[11px] text-ink-soft">منبع: {currentDilemma.source}</p>
              </div>
            </div>

            {/* Three-layer separation */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div className="rounded-2xl border border-ink/12 bg-canvas/60 p-4">
                <p className="text-xs font-extrabold text-gold">شواهد تاریخی</p>
                <p className="mt-1.5 text-xs leading-6 text-ink-soft">{currentDilemma.historicalEvidence}</p>
              </div>
              <div className="rounded-2xl border border-ink/12 bg-canvas/60 p-4">
                <p className="text-xs font-extrabold text-turquoise">خوانش فکری</p>
                <p className="mt-1.5 text-xs leading-6 text-ink-soft">{currentDilemma.philosophicalReading}</p>
              </div>
              <div className="rounded-2xl border border-ink/12 bg-canvas/60 p-4">
                <p className="text-xs font-extrabold text-emerald-400">معنای امروز</p>
                <p className="mt-1.5 text-xs leading-6 text-ink-soft">{currentDilemma.modernMeaning}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <button
                type="button"
                disabled={stepIndex === 0}
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-ink/20 px-4 py-2 text-xs font-bold text-ink disabled:opacity-40"
              >
                دوراهی قبلی
              </button>
              {stepIndex < HISTORICAL_DILEMMAS.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setStepIndex((i) => Math.min(HISTORICAL_DILEMMAS.length - 1, i + 1))}
                  className="rounded-xl bg-gold px-5 py-2 text-xs font-extrabold text-night transition hover:bg-gold-bright"
                >
                  رفتن به دوراهی بعدی ←
                </button>
              ) : (
                <span className="text-xs font-bold text-turquoise">
                  به آخرین دوراهی رسیدی؛ کارنامهٔ کشورداری پایین آماده است!
                </span>
              )}
            </div>
          </div>
        )}
      </section>

      {/* Final Governance Profile Card */}
      <section
        data-testid="governance-report"
        className="rounded-3xl border border-gold/30 bg-gradient-to-br from-surface/95 to-surface/65 p-6 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-gold">
              کارنامهٔ کشورداری تو ({answeredCount} از {HISTORICAL_DILEMMAS.length} تصمیم ثبت‌شده)
            </p>
            <h2 className="mt-1 text-xl font-extrabold text-ink sm:text-2xl">
              {allCompleted ? profile.title : 'همهٔ شش دوراهی را پاسخ بده تا کارنامه کامل شود'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-xs font-bold text-gold transition hover:bg-gold/20"
          >
            آغاز دوبارهٔ شبیه‌ساز
          </button>
        </div>

        {allCompleted ? (
          <div className="mt-4">
            <span className="inline-block rounded-full bg-turquoise/15 px-3 py-1 text-xs font-bold text-turquoise">
              {profile.badge}
            </span>
            <p className="mt-3 text-sm leading-7 text-ink-soft">{profile.description}</p>
          </div>
        ) : (
          <p className="mt-2 text-xs leading-6 text-ink-soft">
            تا این لحظه به {answeredCount} دوراهی پاسخ داده‌ای. با کامل کردن هر شش مرحله، الگوی کشورداری تو بر پایهٔ
            خزانه، امنیت، حقوق مالکیت و علم ارزیابی می‌شود.
          </p>
        )}

        <div className="mt-5 flex flex-wrap gap-3 text-xs">
          <Link to="/property" className="text-turquoise underline underline-offset-4 hover:text-gold">
            تاریخ حقوق مالکیت در ایران
          </Link>
          <span className="text-ink-soft">·</span>
          <Link to="/letters" className="text-turquoise underline underline-offset-4 hover:text-gold">
            نامه‌ها و فرمان‌های تاریخ‌ساز
          </Link>
        </div>
      </section>
    </main>
  )
}
