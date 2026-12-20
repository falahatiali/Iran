import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  BIRUNI_IBN_SINA_DEBATE,
  DYNASTY_TREES,
  THINKER_EDGES,
  THINKER_NODES,
  type DynastyTreeId,
  type ThinkerTrack,
} from '../data/lineage'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/lineage')({
  head: () =>
    seo({
      title: 'شجره‌نامهٔ دودمان‌ها و شبکهٔ استاد و شاگرد — تاریخ ایران',
      description: 'شجره‌نامهٔ تعاملی دودمان‌های هخامنشی، ساسانی، صفوی و قاجار در کنار شبکهٔ استاد و شاگرد دانشمندان و شاعران ایران و ۱۸ پرسش و پاسخ بیرونی و ابن‌سینا.',
      path: '/lineage',
    }),
  component: LineagePage,
})

type ExplorerMode = 'dynasties' | 'scholars'

function LineagePage() {
  const [mode, setMode] = useState<ExplorerMode>('dynasties')

  // Mode A: Dynasty Tree
  const [dynastyId, setDynastyId] = useState<DynastyTreeId>('achaemenids')
  const activeTree = useMemo(
    () => DYNASTY_TREES.find((t) => t.id === dynastyId) ?? DYNASTY_TREES[0],
    [dynastyId],
  )
  const [selectedRulerNodeId, setSelectedRulerNodeId] = useState<string>(DYNASTY_TREES[0].nodes[3].id)

  const activeRulerNode = useMemo(
    () =>
      activeTree.nodes.find((n) => n.id === selectedRulerNodeId) ??
      activeTree.nodes[0],
    [activeTree, selectedRulerNodeId],
  )

  // Mode B: Thinkers Network
  const [trackFilter, setTrackFilter] = useState<'همه' | ThinkerTrack>('همه')
  const [selectedThinkerId, setSelectedThinkerId] = useState<string>('ibn-sina')

  const visibleThinkers = useMemo(
    () =>
      trackFilter === 'همه'
        ? THINKER_NODES
        : THINKER_NODES.filter((t) => t.track === trackFilter),
    [trackFilter],
  )

  const activeThinker = useMemo(
    () =>
      visibleThinkers.find((t) => t.id === selectedThinkerId) ??
      visibleThinkers[0] ??
      THINKER_NODES[0],
    [visibleThinkers, selectedThinkerId],
  )

  const relatedEdges = useMemo(
    () =>
      THINKER_EDGES.filter(
        (e) => e.from === activeThinker.id || e.to === activeThinker.id,
      ),
    [activeThinker],
  )

  const connectedThinkerIds = useMemo(() => {
    const ids = new Set<string>([activeThinker.id])
    for (const e of relatedEdges) {
      ids.add(e.from)
      ids.add(e.to)
    }
    return ids
  }, [activeThinker, relatedEdges])

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
        <p className="mb-2 text-xs font-semibold tracking-wide text-gold">
          نقشهٔ پیوندهای خویشاوندی و اندیشه در تاریخ ایران
        </p>
        <h1 className="text-2xl font-extrabold text-ink sm:text-4xl">
          شجره‌نامهٔ دودمان‌ها و شبکهٔ استاد و شاگرد
        </h1>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
          پیوند نسلی چهار دودمان بزرگ ایران را با لینک مستقیم به صفحهٔ هر فرمانروا ببینید و سپس به شبکهٔ علمی و ادبی
          دانشمندان و شاعران — از فارابی، ابن‌سینا و بیرونی تا خیام، طوسی، عطار، مولانا، سعدی و حافظ — سفر کنید.
        </p>

        {/* Mode Switcher */}
        <div className="mt-6 flex flex-wrap gap-2.5" role="tablist" aria-label="حالت نمایش شجره‌نامه">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'dynasties'}
            onClick={() => setMode('dynasties')}
            className={`rounded-2xl border px-5 py-2.5 text-sm font-bold transition ${
              mode === 'dynasties'
                ? 'border-gold bg-gold/20 text-gold shadow-sm'
                : 'border-ink/15 bg-canvas/55 text-ink-soft hover:border-gold/40 hover:text-ink'
            }`}
          >
            شجره‌نامهٔ تعاملی دودمان‌ها
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'scholars'}
            onClick={() => setMode('scholars')}
            className={`rounded-2xl border px-5 py-2.5 text-sm font-bold transition ${
              mode === 'scholars'
                ? 'border-gold bg-gold/20 text-gold shadow-sm'
                : 'border-ink/15 bg-canvas/55 text-ink-soft hover:border-gold/40 hover:text-ink'
            }`}
          >
            شبکهٔ استاد و شاگرد دانشمندان و شاعران
          </button>
        </div>
      </header>

      {/* ==================== MODE A: DYNASTIC TREES ==================== */}
      {mode === 'dynasties' && (
        <section className="space-y-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="انتخاب دودمان">
            {DYNASTY_TREES.map((tree) => {
              const active = tree.id === activeTree.id
              return (
                <button
                  key={tree.id}
                  type="button"
                  onClick={() => {
                    setDynastyId(tree.id)
                    setSelectedRulerNodeId(tree.nodes[0].id)
                  }}
                  className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-ink/15 bg-surface/65 text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {tree.name} ({tree.spanLabel})
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Generational SVG Tree */}
            <div className="rounded-3xl border border-gold/25 bg-surface/75 p-4 sm:p-5 lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-ink">{activeTree.name}</h2>
                <span className="text-xs text-ink-soft">روی هر فرمانروا کلیک کنید</span>
              </div>
              <p className="mb-4 text-xs leading-6 text-ink-soft">{activeTree.summary}</p>

              <svg
                viewBox="0 0 720 420"
                role="img"
                aria-label={`شجره‌نامهٔ تعاملی ${activeTree.name}`}
                className="h-auto w-full rounded-2xl border border-gold/20 bg-[#0D131F]"
              >
                {/* Parent-Child Connectors */}
                {activeTree.nodes.map((node) =>
                  node.parentIds.map((pid) => {
                    const parent = activeTree.nodes.find((p) => p.id === pid)
                    if (!parent) return null
                    const isHighlighted =
                      node.id === activeRulerNode.id || parent.id === activeRulerNode.id
                    return (
                      <line
                        key={`${pid}-${node.id}`}
                        x1={parent.x}
                        y1={parent.y + 18}
                        x2={node.x}
                        y2={node.y - 18}
                        stroke={isHighlighted ? activeTree.accentColor : '#64748B'}
                        strokeWidth={isHighlighted ? '2.6' : '1.4'}
                        strokeOpacity={isHighlighted ? '0.95' : '0.45'}
                      />
                    )
                  }),
                )}

                {/* Ruler Nodes */}
                {activeTree.nodes.map((node) => {
                  const selected = node.id === activeRulerNode.id
                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={node.name}
                      onClick={() => setSelectedRulerNodeId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedRulerNodeId(node.id)
                        }
                      }}
                      className="cursor-pointer"
                    >
                      <rect
                        x={node.x - 56}
                        y={node.y - 20}
                        width="112"
                        height="40"
                        rx="10"
                        fill={selected ? '#231D11' : '#161E2E'}
                        stroke={selected ? activeTree.accentColor : '#475569'}
                        strokeWidth={selected ? '2.5' : '1.3'}
                      />
                      <text
                        x={node.x}
                        y={node.y - 2}
                        textAnchor="middle"
                        fill={selected ? '#FEF3C7' : '#E2E8F0'}
                        fontSize="11.5"
                        fontWeight="700"
                      >
                        {node.name}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 13}
                        textAnchor="middle"
                        fill={selected ? activeTree.accentColor : '#94A3B8'}
                        fontSize="9.5"
                      >
                        {node.reignLabel}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            {/* Selected Ruler Detail Card */}
            <aside className="flex flex-col justify-between rounded-3xl border border-gold/30 bg-surface/80 p-5 lg:col-span-4">
              <div>
                <span className="rounded-full border border-gold/35 bg-gold/15 px-3 py-0.5 text-xs font-bold text-gold">
                  نسل {activeRulerNode.generation.toLocaleString('fa-IR')} · {activeTree.name}
                </span>
                <h3 className="mt-3 text-xl font-extrabold text-ink">{activeRulerNode.name}</h3>
                <p className="mt-1 text-xs font-semibold text-gold">{activeRulerNode.reignLabel}</p>

                <div className="mt-4 space-y-3">
                  <div className="rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
                    <div className="text-[11px] font-semibold text-gold">پیوند خویشاوندی</div>
                    <p className="mt-1 text-xs leading-6 text-ink">{activeRulerNode.relationNote}</p>
                  </div>

                  <div className="rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
                    <div className="text-[11px] font-semibold text-gold">دستاورد و نقش تاریخی</div>
                    <p className="mt-1 text-xs leading-6 text-ink-soft">{activeRulerNode.keyAchievement}</p>
                  </div>

                  <div className="rounded-2xl border border-ink/10 bg-canvas/50 p-3">
                    <div className="text-[11px] font-semibold text-emerald-300">منبع</div>
                    <p className="mt-0.5 text-xs text-ink-soft">{activeRulerNode.source}</p>
                  </div>
                </div>
              </div>

              <div className="mt-5">
                <Link
                  to="/king/$slug"
                  params={{ slug: activeRulerNode.rulerSlug }}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-gold/50 bg-gold/20 px-4 py-2.5 text-sm font-bold text-gold transition hover:bg-gold/30"
                >
                  <span>مشاهدهٔ صفحهٔ کامل {activeRulerNode.name}</span>
                  <span aria-hidden="true">←</span>
                </Link>
              </div>
            </aside>
          </div>
        </section>
      )}

      {/* ==================== MODE B: THINKERS & POETS NETWORK ==================== */}
      {mode === 'scholars' && (
        <section className="space-y-6">
          <div className="flex flex-wrap gap-2" role="group" aria-label="فیلتر شاخهٔ علمی و ادبی">
            {(['همه', 'فلسفه و علم', 'شعر و ادب'] as const).map((track) => {
              const active = track === trackFilter
              return (
                <button
                  key={track}
                  type="button"
                  onClick={() => setTrackFilter(track)}
                  className={`rounded-full border px-4 py-1.5 text-xs font-bold transition ${
                    active
                      ? 'border-gold bg-gold/20 text-gold'
                      : 'border-ink/15 bg-surface/65 text-ink-soft hover:border-gold/40 hover:text-ink'
                  }`}
                >
                  {track}
                </button>
              )
            })}
          </div>

          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Interactive Knowledge Graph SVG */}
            <div className="rounded-3xl border border-gold/25 bg-surface/75 p-4 sm:p-5 lg:col-span-8">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-extrabold text-ink">
                  شبکهٔ اندیشه: از فارابی و ابن‌سینا تا طوسی، مولانا و حافظ
                </h2>
                <span className="text-xs text-ink-soft">روی هر چهره کلیک کنید</span>
              </div>

              <svg
                viewBox="0 0 760 440"
                role="img"
                aria-label="گراف تعاملی استاد و شاگرد دانشمندان و شاعران ایران"
                className="h-auto w-full rounded-2xl border border-gold/20 bg-[#0D131F]"
              >
                {/* Track labels */}
                <text x="738" y="34" textAnchor="end" fill="#38BDF8" fontSize="12" fontWeight="700">
                  زنجیرهٔ فلسفه، ریاضیات و نجوم
                </text>
                <text x="738" y="268" textAnchor="end" fill="#E9C46A" fontSize="12" fontWeight="700">
                  زنجیرهٔ شعر و ادب پارسی
                </text>
                <line x1="20" y1="246" x2="740" y2="246" stroke="#334155" strokeDasharray="5 5" strokeWidth="1" />

                {/* Edges */}
                {THINKER_EDGES.map((edge, idx) => {
                  const from = visibleThinkers.find((n) => n.id === edge.from)
                  const to = visibleThinkers.find((n) => n.id === edge.to)
                  if (!from || !to) return null
                  const active =
                    edge.from === activeThinker.id || edge.to === activeThinker.id
                  const color =
                    edge.kind === 'مناظره و هم‌نشینی'
                      ? '#F472B6'
                      : edge.kind === 'استاد و شاگرد'
                        ? '#34D399'
                        : '#94A3B8'
                  return (
                    <line
                      key={`edge-${idx}`}
                      x1={from.x}
                      y1={from.y}
                      x2={to.x}
                      y2={to.y}
                      stroke={active ? color : '#475569'}
                      strokeWidth={active ? '2.8' : '1.4'}
                      strokeDasharray={edge.kind === 'مناظره و هم‌نشینی' ? '5 4' : undefined}
                      strokeOpacity={active ? '0.95' : '0.45'}
                    />
                  )
                })}

                {/* Nodes */}
                {visibleThinkers.map((node) => {
                  const selected = node.id === activeThinker.id
                  const related = connectedThinkerIds.has(node.id)
                  const accent = node.track === 'فلسفه و علم' ? '#38BDF8' : '#E9C46A'
                  return (
                    <g
                      key={node.id}
                      role="button"
                      tabIndex={0}
                      aria-label={node.name}
                      onClick={() => setSelectedThinkerId(node.id)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedThinkerId(node.id)
                        }
                      }}
                      className="cursor-pointer"
                      opacity={related ? 1 : 0.55}
                    >
                      <rect
                        x={node.x - 54}
                        y={node.y - 22}
                        width="108"
                        height="44"
                        rx="11"
                        fill={selected ? '#1E293B' : '#131B2B'}
                        stroke={selected ? '#F472B6' : accent}
                        strokeWidth={selected ? '2.6' : '1.4'}
                      />
                      <text
                        x={node.x}
                        y={node.y - 2}
                        textAnchor="middle"
                        fill="#F8FAFC"
                        fontSize="11"
                        fontWeight="700"
                      >
                        {node.name}
                      </text>
                      <text
                        x={node.x}
                        y={node.y + 13}
                        textAnchor="middle"
                        fill={accent}
                        fontSize="9.5"
                      >
                        {node.lifespan}
                      </text>
                    </g>
                  )
                })}
              </svg>
            </div>

            {/* Selected Thinker Detail Card */}
            <aside className="flex flex-col justify-between rounded-3xl border border-gold/30 bg-surface/80 p-5 lg:col-span-4">
              <div>
                <span className="rounded-full border border-gold/35 bg-gold/15 px-3 py-0.5 text-xs font-bold text-gold">
                  {activeThinker.track} · {activeThinker.city}
                </span>
                <h3 className="mt-3 text-xl font-extrabold text-ink">{activeThinker.name}</h3>
                <p className="mt-1 text-xs font-semibold text-gold">{activeThinker.lifespan}</p>
                <p className="mt-2 text-xs font-bold text-ink">{activeThinker.role}</p>
                <p className="mt-2 text-xs leading-6 text-ink-soft">{activeThinker.summary}</p>

                <div className="mt-4 rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
                  <div className="text-[11px] font-semibold text-gold">آثار شاخص</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {activeThinker.keyWorks.map((w) => (
                      <span
                        key={w}
                        className="rounded-lg border border-ink/12 bg-surface/75 px-2.5 py-0.5 text-[11px] text-ink"
                      >
                        {w}
                      </span>
                    ))}
                  </div>
                </div>

                {relatedEdges.length > 0 && (
                  <div className="mt-3 rounded-2xl border border-ink/10 bg-canvas/55 p-3.5">
                    <div className="text-[11px] font-semibold text-emerald-300">پیوندها و مناظره‌ها</div>
                    <ul className="mt-1.5 space-y-1.5 text-xs leading-5 text-ink-soft">
                      {relatedEdges.map((edge, idx) => (
                        <li key={idx}>
                          <strong className="text-ink">{edge.kind}:</strong> {edge.note}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <p className="mt-3 text-[11px] text-ink-soft">
                  <strong className="text-gold">منبع:</strong> {activeThinker.source}
                </p>
              </div>

              {activeThinker.libraryPath && (
                <div className="mt-4">
                  <Link
                    to={activeThinker.libraryPath as '/library'}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-gold/50 bg-gold/20 px-4 py-2.5 text-xs font-bold text-gold transition hover:bg-gold/30"
                  >
                    <span>{activeThinker.libraryLabel ?? 'مطالعه در کتابخانه'}</span>
                    <span aria-hidden="true">←</span>
                  </Link>
                </div>
              )}
            </aside>
          </div>

          {/* Special Featured Card: 18 Questions & Answers of Biruni and Ibn Sina */}
          <section className="rounded-3xl border border-pink-400/30 bg-gradient-to-br from-surface/90 to-surface/65 p-5 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="text-xs font-bold text-pink-300">
                  مناظرهٔ مستند علمی · حدود سال ۱۰۰۰ میلادی (الاسئلة والاجوبة)
                </span>
                <h2 className="mt-1 text-lg font-extrabold text-ink sm:text-2xl">
                  ۱۸ پرسش و پاسخ مشهور ابوریحان بیرونی و ابوعلی سینا
                </h2>
              </div>
              <span className="rounded-full border border-pink-400/35 bg-pink-500/10 px-3 py-1 text-xs font-semibold text-pink-200">
                نقد تجربی در برابر فلسفهٔ مشایی
              </span>
            </div>
            <p className="mt-2 max-w-3xl text-sm leading-7 text-ink-soft">
              هزار سال پیش، بیرونی جوان ۱۸ پرسش تند و دقیق دربارهٔ فیزیک، نور، گرما، خلأ و امکان وجود جهان‌های دیگر برای
              ابن‌سینا فرستاد و ابن‌سینا به تک‌تک آن‌ها پاسخ داد. گزیدهٔ چهار پرسش شاخص این مناظرهٔ واقعی:
            </p>

            <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
              {BIRUNI_IBN_SINA_DEBATE.map((item) => (
                <div
                  key={item.number}
                  className="rounded-2xl border border-ink/12 bg-canvas/60 p-4"
                >
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-pink-500/15 px-2.5 py-0.5 text-[11px] font-bold text-pink-300">
                      {item.number}
                    </span>
                    <h3 className="text-sm font-extrabold text-ink">{item.topic}</h3>
                  </div>
                  <p className="mt-2.5 text-xs leading-6 text-ink-soft">
                    <strong className="text-sky-300">پرسش بیرونی:</strong> {item.biruniQuestion}
                  </p>
                  <p className="mt-2 text-xs leading-6 text-ink-soft">
                    <strong className="text-amber-300">پاسخ ابن‌سینا:</strong> {item.ibnSinaReply}
                  </p>
                  <p className="mt-2.5 border-t border-ink/10 pt-2 text-[11px] leading-5 text-emerald-300/90">
                    <strong>نگاه امروزی:</strong> {item.modernNote}
                  </p>
                </div>
              ))}
            </div>
          </section>
        </section>
      )}
    </main>
  )
}
