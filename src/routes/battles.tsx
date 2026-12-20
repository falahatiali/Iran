import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  BATTLES,
  BATTLE_ERAS,
  type BattleEntry,
  type BattleEra,
  type BattlePhase,
  type TerrainKind,
} from '../data/battles'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/battles')({
  head: () =>
    seo({
      title: 'اطلس تاکتیکی نبردهای بزرگ ایران — از حران و ادسا تا چالدران و کرنال',
      description: 'اطلس تاکتیکی ۹ نبرد بزرگ تاریخ ایران از حران، ماراتن، گوگمل و ادسا تا قادسیه، چالدران، دامغان، کرنال و محاصرهٔ تبریز با نقشهٔ مرحله‌به‌مرحله.',
      path: '/battles',
    }),
  component: BattlesPage,
})

function terrainColors(kind: TerrainKind): { bg: string; accent: string; label: string } {
  switch (kind) {
    case 'desert':
      return { bg: '#1F1A14', accent: '#D4A359', label: 'دشت خشک و باز' }
    case 'coastal':
      return { bg: '#10202C', accent: '#38BDF8', label: 'دشت ساحلی و خلیج' }
    case 'river':
      return { bg: '#112224', accent: '#2DD4BF', label: 'حاشیهٔ رود و کانال' }
    case 'mountain':
      return { bg: '#1C1B24', accent: '#A78BFA', label: 'دشت کوهستانی مرتفع' }
    case 'city':
      return { bg: '#1F1A22', accent: '#F472B6', label: 'بافت شهری و سنگر محله‌ای' }
    default:
      return { bg: '#161F1B', accent: '#86EFAC', label: 'دشت هموار' }
  }
}

function TacticalMap({
  battle,
  phase,
}: {
  battle: BattleEntry
  phase: BattlePhase
}) {
  const terrain = terrainColors(battle.terrainKind)

  return (
    <svg
      viewBox="0 0 640 360"
      role="img"
      aria-label={`نقشهٔ تاکتیکی ${battle.title} — ${phase.stepLabel}`}
      className="h-auto w-full rounded-2xl border border-gold/25"
      style={{ backgroundColor: terrain.bg }}
    >
      <defs>
        <pattern id="battle-grid" width="32" height="32" patternUnits="userSpaceOnUse">
          <path d="M 32 0 L 0 0 0 32" fill="none" stroke={terrain.accent} strokeOpacity="0.1" strokeWidth="1" />
        </pattern>
        <marker id="arrow-iran" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#E9C46A" />
        </marker>
        <marker id="arrow-opp" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
          <path d="M0,0 L8,4 L0,8 Z" fill="#F87171" />
        </marker>
      </defs>

      <rect width="640" height="360" fill="url(#battle-grid)" />

      {/* Stylized terrain features */}
      {battle.terrainKind === 'coastal' && (
        <path d="M515,0 Q495,180 530,360 L640,360 L640,0 Z" fill="#0EA5E9" fillOpacity="0.22" />
      )}
      {battle.terrainKind === 'river' && (
        <path d="M500,0 Q482,180 512,360" fill="none" stroke="#38BDF8" strokeOpacity="0.45" strokeWidth="14" />
      )}
      {battle.terrainKind === 'mountain' && (
        <g opacity="0.2">
          <polygon points="40,55 85,15 130,55" fill="#A78BFA" />
          <polygon points="510,55 560,12 610,55" fill="#A78BFA" />
        </g>
      )}
      {battle.terrainKind === 'city' && (
        <rect
          x="195"
          y="90"
          width="240"
          height="185"
          rx="20"
          fill="none"
          stroke="#F472B6"
          strokeOpacity="0.35"
          strokeDasharray="6 5"
          strokeWidth="2"
        />
      )}

      {/* Tactical movement arrows */}
      {phase.arrows.map((arrow, idx) => {
        const stroke = arrow.side === 'iran' ? '#E9C46A' : '#F87171'
        const midX = (arrow.fromX + arrow.toX) / 2
        const midY = (arrow.fromY + arrow.toY) / 2 - 10
        return (
          <g key={`arrow-${idx}`}>
            <line
              x1={arrow.fromX}
              y1={arrow.fromY}
              x2={arrow.toX}
              y2={arrow.toY}
              stroke={stroke}
              strokeWidth="2.8"
              strokeDasharray={arrow.dashed ? '6 5' : undefined}
              markerEnd={arrow.side === 'iran' ? 'url(#arrow-iran)' : 'url(#arrow-opp)'}
            />
            {arrow.label && (
              <text
                x={midX}
                y={midY}
                textAnchor="middle"
                fill={stroke}
                fontSize="11"
                fontWeight="700"
              >
                {arrow.label}
              </text>
            )}
          </g>
        )
      })}

      {/* Tactical unit blocks */}
      {phase.units.map((u) => {
        const isIran = u.side === 'iran'
        const fill = isIran ? '#1F2A1F' : '#2C181C'
        const stroke = isIran ? '#E9C46A' : '#F87171'
        const textFill = isIran ? '#FEF3C7' : '#FEE2E2'
        return (
          <g key={u.id}>
            {u.kind === 'camp' ? (
              <circle cx={u.x} cy={u.y} r="15" fill={fill} stroke={stroke} strokeWidth="2.2" />
            ) : u.kind === 'artillery' ? (
              <polygon
                points={`${u.x},${u.y - 16} ${u.x + 17},${u.y + 12} ${u.x - 17},${u.y + 12}`}
                fill={fill}
                stroke={stroke}
                strokeWidth="2.2"
              />
            ) : (
              <rect
                x={u.x - 20}
                y={u.y - 13}
                width="40"
                height="26"
                rx="6"
                fill={fill}
                stroke={stroke}
                strokeWidth="2.2"
              />
            )}
            {u.kind === 'cavalry' && (
              <line x1={u.x - 18} y1={u.y + 11} x2={u.x + 18} y2={u.y - 11} stroke={stroke} strokeWidth="1.5" strokeOpacity="0.8" />
            )}
            {u.kind === 'infantry' && (
              <>
                <line x1={u.x - 18} y1={u.y - 11} x2={u.x + 18} y2={u.y + 11} stroke={stroke} strokeWidth="1.2" strokeOpacity="0.65" />
                <line x1={u.x - 18} y1={u.y + 11} x2={u.x + 18} y2={u.y - 11} stroke={stroke} strokeWidth="1.2" strokeOpacity="0.65" />
              </>
            )}
            <text
              x={u.x}
              y={u.y + 28}
              textAnchor="middle"
              fill={textFill}
              fontSize="11.5"
              fontWeight="700"
            >
              {u.label}
            </text>
          </g>
        )
      })}

      {/* Legend bar */}
      <g transform="translate(16, 330)">
        <rect x="0" y="-12" width="12" height="12" rx="3" fill="#1F2A1F" stroke="#E9C46A" strokeWidth="1.8" />
        <text x="18" y="-2" fill="#FEF3C7" fontSize="11">نیروی ایران</text>
        <rect x="92" y="-12" width="12" height="12" rx="3" fill="#2C181C" stroke="#F87171" strokeWidth="1.8" />
        <text x="110" y="-2" fill="#FEE2E2" fontSize="11">سپاه مقابل</text>
        <text x="608" y="-2" textAnchor="end" fill={terrain.accent} fontSize="11">
          اقلیم میدان: {terrain.label}
        </text>
      </g>
    </svg>
  )
}

function BattlesPage() {
  const [selectedEra, setSelectedEra] = useState<'همه' | BattleEra>('همه')
  const [selectedBattleId, setSelectedBattleId] = useState<string>(BATTLES[0].id)
  const [phaseIdx, setPhaseIdx] = useState<number>(0)

  const filteredBattles = useMemo(() => {
    if (selectedEra === 'همه') return BATTLES
    return BATTLES.filter((b) => b.era === selectedEra)
  }, [selectedEra])

  const activeBattle = useMemo(
    () =>
      filteredBattles.find((b) => b.id === selectedBattleId) ??
      filteredBattles[0] ??
      BATTLES[0],
    [filteredBattles, selectedBattleId],
  )

  const activePhase = activeBattle.phases[Math.min(phaseIdx, activeBattle.phases.length - 1)]

  const selectBattle = (id: string) => {
    setSelectedBattleId(id)
    setPhaseIdx(0)
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
          اطلس تاکتیکی و تاریخ نظامی ایران · ۹ نبرد سرنوشت‌ساز
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
          اطلس تاکتیکی نبردهای بزرگ ایران
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
          از تیر پارتی سورنا در حران و اسارت امپراتور روم در ادسا تا آتشبار نادرشاه در مهماندوست و کرنال و سنگرهای
          مشروطه‌خواهان تبریز؛ حرکت سپاهیان را مرحله‌به‌مرحله ببینید و شواهد مستند را جدا از تحلیل تاکتیکی بخوانید.
        </p>

        {/* Era filter chips */}
        <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="فیلتر دورهٔ تاریخی نبردها">
          {BATTLE_ERAS.map((era) => {
            const active = era === selectedEra
            return (
              <button
                key={era}
                type="button"
                onClick={() => {
                  setSelectedEra(era)
                  const next = era === 'همه' ? BATTLES[0] : BATTLES.find((b) => b.era === era)
                  if (next) selectBattle(next.id)
                }}
                className={`rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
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
      </header>

      {/* Battle selector grid */}
      <section aria-label="انتخاب نبرد" className="mb-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {filteredBattles.map((battle) => {
          const isSelected = battle.id === activeBattle.id
          return (
            <button
              key={battle.id}
              type="button"
              onClick={() => selectBattle(battle.id)}
              className={`flex flex-col rounded-2xl border p-4 text-right transition ${
                isSelected
                  ? 'border-gold bg-gold/12 shadow-sm'
                  : 'border-ink/12 bg-surface/65 hover:border-gold/40'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-base font-bold text-ink">{battle.title}</span>
                <span className="rounded-full bg-canvas/80 px-2.5 py-0.5 text-[11px] text-gold">
                  {battle.era}
                </span>
              </div>
              <p className="mt-1 text-xs text-ink-soft">{battle.dateLabel}</p>
              <p className="mt-2 line-clamp-2 text-xs leading-6 text-ink-soft">{battle.subtitle}</p>
            </button>
          )
        })}
      </section>

      {/* Active Battle Interactive Stage */}
      <section className="rounded-3xl border border-gold/25 bg-surface/75 p-5 sm:p-7">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-ink/10 pb-5">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-extrabold text-ink sm:text-2xl">{activeBattle.title}</h2>
              <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                {activeBattle.dateCertainty}
              </span>
              <span className="rounded-full border border-amber-400/35 bg-amber-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-amber-300">
                آمار سپاه: {activeBattle.forceCertainty}
              </span>
            </div>
            <p className="mt-1.5 text-sm text-ink-soft">
              {activeBattle.dateLabel} · {activeBattle.location}
            </p>
          </div>

          {activeBattle.deepDivePath && (
            <Link
              to={activeBattle.deepDivePath as '/battle/carrhae'}
              className="inline-flex items-center gap-2 rounded-xl border border-gold/45 bg-gold/15 px-4 py-2 text-xs font-bold text-gold transition hover:bg-gold/25"
            >
              <span>{activeBattle.deepDiveLabel ?? 'گزارش تفصیلی'}</span>
              <span aria-hidden="true">←</span>
            </Link>
          )}
        </div>

        <p className="mt-4 text-sm leading-7 text-ink">{activeBattle.summary}</p>

        {/* Key Facts Grid */}
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
            <div className="text-[11px] font-semibold text-gold">فرماندهٔ ایران</div>
            <div className="mt-1 text-sm font-bold text-ink">{activeBattle.iranianCommander}</div>
            <div className="mt-1 text-xs text-ink-soft">{activeBattle.iranianSide}</div>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
            <div className="text-[11px] font-semibold text-rose-300">فرماندهٔ مقابل</div>
            <div className="mt-1 text-sm font-bold text-ink">{activeBattle.opposingCommander}</div>
            <div className="mt-1 text-xs text-ink-soft">{activeBattle.opposingSide}</div>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
            <div className="text-[11px] font-semibold text-gold">برآورد نیروی ایران</div>
            <div className="mt-1 text-xs leading-6 text-ink">{activeBattle.iranianForce}</div>
          </div>
          <div className="rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
            <div className="text-[11px] font-semibold text-rose-300">برآورد سپاه مقابل</div>
            <div className="mt-1 text-xs leading-6 text-ink">{activeBattle.opposingForce}</div>
          </div>
        </div>

        {/* Interactive Phase Stepper + SVG Map */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <TacticalMap battle={activeBattle} phase={activePhase} />
            <p className="mt-2.5 text-xs leading-6 text-ink-soft">
              <strong className="text-ink">جغرافیای میدان:</strong> {activeBattle.terrainNote}
            </p>
          </div>

          <div className="flex flex-col justify-between gap-4 lg:col-span-5">
            <div>
              <div className="mb-3 flex flex-wrap gap-2" role="tablist" aria-label="مراحل تاکتیکی نبرد">
                {activeBattle.phases.map((p, idx) => {
                  const isCurrent = idx === phaseIdx
                  return (
                    <button
                      key={p.id}
                      type="button"
                      role="tab"
                      aria-selected={isCurrent}
                      onClick={() => setPhaseIdx(idx)}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                        isCurrent
                          ? 'border-gold bg-gold/20 text-gold'
                          : 'border-ink/15 bg-canvas/50 text-ink-soft hover:border-gold/40 hover:text-ink'
                      }`}
                    >
                      {p.stepLabel}
                    </button>
                  )
                })}
              </div>

              <div className="rounded-2xl border border-gold/25 bg-canvas/60 p-4">
                <span className="text-xs font-semibold text-gold">{activePhase.stepLabel}</span>
                <h3 className="mt-1 text-base font-extrabold text-ink">{activePhase.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ink-soft">{activePhase.commentary}</p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={phaseIdx === 0}
                onClick={() => setPhaseIdx((i) => Math.max(0, i - 1))}
                className="rounded-xl border border-ink/15 bg-canvas/60 px-4 py-2 text-xs font-semibold text-ink transition hover:border-gold/40 disabled:opacity-40"
              >
                → مرحلهٔ پیشین
              </button>
              <button
                type="button"
                disabled={phaseIdx >= activeBattle.phases.length - 1}
                onClick={() => setPhaseIdx((i) => Math.min(activeBattle.phases.length - 1, i + 1))}
                className="rounded-xl border border-gold/45 bg-gold/15 px-4 py-2 text-xs font-bold text-gold transition hover:bg-gold/25 disabled:opacity-40"
              >
                مرحلهٔ بعدی ←
              </button>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-canvas/50 p-3.5 text-xs leading-6 text-ink">
              <strong className="text-gold">فرجام نبرد:</strong> {activeBattle.outcome}
            </div>
          </div>
        </div>

        {/* Strict Separation: Historical Evidence vs Tactical Analysis */}
        <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
          <div className="rounded-2xl border border-emerald-400/25 bg-emerald-950/15 p-5">
            <h3 className="text-base font-extrabold text-emerald-300">شواهد تاریخی و منابع</h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-7 text-ink-soft">
              {activeBattle.historicalEvidence.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="mt-1 text-emerald-400">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-gold/25 bg-gold/5 p-5">
            <h3 className="text-base font-extrabold text-gold">تحلیل تاکتیکی و پیامدها</h3>
            <ul className="mt-3 space-y-2.5 text-sm leading-7 text-ink-soft">
              {activeBattle.tacticalAnalysis.map((item, idx) => (
                <li key={idx} className="flex gap-2">
                  <span className="mt-1 text-gold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Sources */}
        <div className="mt-5 rounded-2xl border border-ink/10 bg-canvas/50 p-4">
          <h3 className="text-xs font-bold text-gold">منابع و مآخذ</h3>
          <ul className="mt-2 flex flex-wrap gap-2">
            {activeBattle.sources.map((src, idx) => (
              <li
                key={idx}
                className="rounded-lg border border-ink/12 bg-surface/70 px-3 py-1 text-xs text-ink-soft"
              >
                {src}
              </li>
            ))}
          </ul>
        </div>
      </section>
    </main>
  )
}
