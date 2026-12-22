import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  CUISINE_DISHES,
  CUISINE_ERA_LABELS,
  DISH_CATEGORY_LABELS,
  IRAN_INGREDIENTS,
  type CuisineDish,
  type CuisineEra,
  type DishCategory,
} from '../data/cuisine'
import { seo } from '../lib/seo'

export const Route = createFileRoute('/cuisine')({
  head: () =>
    seo({
      title: 'سفره و آشپزخانهٔ تاریخ ایران: از خسرو و ریدگ تا رساله‌های صفوی',
      description: 'سفره و آشپزخانهٔ تاریخ ایران: دوازده خوراک مستند از خسرو و ریدگ ساسانی تا رساله‌های صفوی و قاجار، نقشهٔ ادویه‌ها و دستور پخت بازسازی‌شده.',
      path: '/cuisine',
    }),
  component: CuisineHistoryPage,
})

function CuisineHistoryPage() {
  const [selectedEra, setSelectedEra] = useState<CuisineEra | 'all'>('all')
  const [selectedCategory, setSelectedCategory] = useState<DishCategory | 'all'>('all')
  const [activeIngredientId, setActiveIngredientId] = useState<string | null>(null)
  const [expandedRecipeId, setExpandedRecipeId] = useState<string | null>(CUISINE_DISHES[0].id)

  const activeIngredient = useMemo(
    () => IRAN_INGREDIENTS.find((i) => i.id === activeIngredientId) ?? null,
    [activeIngredientId],
  )

  const filteredDishes = useMemo(() => {
    return CUISINE_DISHES.filter((dish) => {
      if (selectedEra !== 'all' && dish.era !== selectedEra) return false
      if (selectedCategory !== 'all' && dish.category !== selectedCategory) return false
      if (activeIngredientId && !dish.ingredientIds.includes(activeIngredientId)) return false
      return true
    })
  }, [selectedEra, selectedCategory, activeIngredientId])

  const toggleRecipe = (id: string) => {
    setExpandedRecipeId((prev) => (prev === id ? null : id))
  }

  return (
    <div dir="rtl" className="min-h-screen pb-16">
      <section className="mx-auto max-w-6xl px-4 pt-8 pb-4 sm:px-6 lg:px-8">
        {/* Hero */}
        <header className="mb-8 rounded-3xl border border-gold/25 bg-gradient-to-b from-surface/90 to-surface/60 p-6 sm:p-8">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs text-gold">
            <span className="rounded-full border border-gold/30 bg-gold/10 px-3 py-1 font-medium">
              سفره و آشپزخانهٔ تاریخ ایران
            </span>
            <span className="rounded-full border border-turquoise/30 bg-turquoise/10 px-3 py-1 text-turquoise">
              ۱۲ خوراک مستند + نقشهٔ ۸ هدیهٔ گیاهی ایران به جهان
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-4xl">
            سفره و آشپزخانهٔ تاریخ ایران
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-7 text-ink-soft sm:text-base">
            از خورش‌های ترش‌شیرین دربار انوشیروان در متن پهلوی «خسرو و ریدگ» تا رساله‌های آشپزی صفوی
            («کارنامه» ۱۵۲۱ م. و «مادةالحیوة» ۱۵۹۷ م.) و سفرهٔ قاجاری؛ خوراک‌های ایرانی را با دستور پخت
            بازسازی‌شده و نقشهٔ خاستگاه ادویه‌ها و میوه‌های ایرانی کاوش کن.
          </p>
        </header>

        {/* Interactive Ingredient Origin SVG Map of Iran */}
        <section
          aria-label="نقشهٔ خاستگاه مواد غذایی ایران"
          className="mb-8 rounded-3xl border border-gold/20 bg-surface/80 p-5 sm:p-7"
        >
          <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-ink sm:text-xl">
                نقشهٔ خاستگاه ادویه‌ها و میوه‌های ایرانی
              </h2>
              <p className="mt-1 text-xs leading-6 text-ink-soft sm:text-sm">
                روی هر نشان کلیک کن تا خوراک‌های وابسته به آن در پایین برجسته شوند و مسیر ورود نام فارسی آن را به زبان‌های جهان ببینی.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {activeIngredientId && (
                <button
                  type="button"
                  onClick={() => setActiveIngredientId(null)}
                  className="rounded-xl border border-gold/40 bg-gold/15 px-3 py-1.5 text-xs font-medium text-gold transition hover:bg-gold/25"
                >
                  پاک‌کردن فیلتر مادهٔ غذایی
                </button>
              )}
              <Link
                to="/loanwords"
                className="rounded-xl border border-turquoise/35 bg-turquoise/10 px-3 py-1.5 text-xs font-medium text-turquoise transition hover:bg-turquoise/20"
              >
                واژه‌های فارسی در زبان‌های جهان ←
              </Link>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Stylized Iran SVG Map */}
            <div className="lg:col-span-7">
              <div className="overflow-hidden rounded-2xl border border-gold/15 bg-obsidian/55 p-3">
                <svg
                  viewBox="0 0 600 460"
                  role="img"
                  aria-label="نقشهٔ تعاملی خاستگاه خوراک‌ها و ادویه‌های ایران"
                  className="h-auto w-full"
                >
                  <defs>
                    <radialGradient id="cuisine-map-bg" cx="50%" cy="45%" r="60%">
                      <stop offset="0%" stopColor="rgba(212,175,55,0.14)" />
                      <stop offset="100%" stopColor="rgba(15,23,42,0.05)" />
                    </radialGradient>
                  </defs>
                  <rect x="0" y="0" width="600" height="460" rx="16" fill="url(#cuisine-map-bg)" />
                  {/* Stylized Iran Plateau Silhouette */}
                  <path
                    d="M 110 90 L 175 65 L 230 98 L 305 112 L 385 95 L 485 115 L 542 185 L 535 280 L 505 385 L 420 405 L 340 398 L 265 362 L 195 318 L 155 268 L 118 220 L 95 148 Z"
                    fill="rgba(45, 212, 191, 0.08)"
                    stroke="rgba(212, 175, 55, 0.48)"
                    strokeWidth="2.5"
                    strokeLinejoin="round"
                  />
                  {/* Caspian Sea & Persian Gulf labels */}
                  <text x="278" y="88" textAnchor="middle" fill="rgba(45,212,191,0.75)" fontSize="12">
                    دریای کاسپین
                  </text>
                  <text x="235" y="405" textAnchor="middle" fill="rgba(45,212,191,0.75)" fontSize="12">
                    خلیج فارس
                  </text>

                  {/* Ingredient Origin Pins */}
                  {IRAN_INGREDIENTS.map((ing) => {
                    const isSelected = activeIngredientId === ing.id
                    return (
                      <g
                        key={ing.id}
                        role="button"
                        tabIndex={0}
                        aria-label={`انتخاب ${ing.name}`}
                        aria-pressed={isSelected}
                        onClick={() => setActiveIngredientId((prev) => (prev === ing.id ? null : ing.id))}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault()
                            setActiveIngredientId((prev) => (prev === ing.id ? null : ing.id))
                          }
                        }}
                        className="cursor-pointer outline-none"
                      >
                        {isSelected && (
                          <circle
                            cx={ing.x}
                            cy={ing.y}
                            r="20"
                            fill="none"
                            stroke={ing.color}
                            strokeWidth="2"
                            strokeDasharray="4 3"
                          />
                        )}
                        <circle
                          cx={ing.x}
                          cy={ing.y}
                          r={isSelected ? 12 : 9}
                          fill={ing.color}
                          stroke="#0f172a"
                          strokeWidth="2"
                        />
                        <text
                          x={ing.x}
                          y={ing.y - 15}
                          textAnchor="middle"
                          fill="#f8fafc"
                          fontSize="11.5"
                          fontWeight={isSelected ? '700' : '500'}
                        >
                          {ing.name.split(' ')[0]}
                        </text>
                      </g>
                    )
                  })}
                </svg>
              </div>
            </div>

            {/* Ingredient Details / Picker */}
            <div className="flex flex-col justify-between gap-4 lg:col-span-5">
              <div className="flex flex-wrap gap-2">
                {IRAN_INGREDIENTS.map((ing) => {
                  const selected = activeIngredientId === ing.id
                  return (
                    <button
                      key={ing.id}
                      type="button"
                      onClick={() => setActiveIngredientId((prev) => (prev === ing.id ? null : ing.id))}
                      aria-pressed={selected}
                      className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? 'border-gold bg-gold/20 text-gold'
                          : 'border-ink/15 bg-surface/60 text-ink-soft hover:border-gold/40 hover:text-ink'
                      }`}
                    >
                      {ing.name}
                    </button>
                  )
                })}
              </div>

              {activeIngredient ? (
                <div className="rounded-2xl border border-gold/30 bg-obsidian/50 p-4 sm:p-5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-bold text-gold">{activeIngredient.name}</h3>
                    <span className="rounded-full bg-gold/15 px-2.5 py-0.5 text-[11px] text-gold">
                      {activeIngredient.dishIds.length} خوراک مرتبط
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-6 text-ink-soft">{activeIngredient.summary}</p>
                  <dl className="mt-3 space-y-1.5 border-t border-ink/10 pt-3 text-xs">
                    <div className="flex flex-wrap gap-1">
                      <dt className="font-semibold text-ink">خاستگاه:</dt>
                      <dd className="text-ink-soft">{activeIngredient.region}</dd>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <dt className="font-semibold text-ink">ریشهٔ فارسی:</dt>
                      <dd className="text-ink-soft">{activeIngredient.persianRoot}</dd>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      <dt className="font-semibold text-turquoise">وام‌واژه در جهان:</dt>
                      <dd className="text-ink-soft">{activeIngredient.worldLoanword}</dd>
                    </div>
                  </dl>
                </div>
              ) : (
                <div className="rounded-2xl border border-ink/10 bg-surface/50 p-4 text-xs leading-6 text-ink-soft">
                  یکی از ۸ هدیهٔ گیاهی و ادویه‌ای ایران (زعفران، پسته، انار، گلاب، زرشک، بادام و گردو،
                  اسفناج یا لیمو و هلو) را از نقشه یا دکمه‌های بالا انتخاب کن تا ریشهٔ واژگانی و خوراک‌های
                  تاریخی آن را ببینی.
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Filter Bar: Era + Dish Type */}
        <section aria-label="فیلتر خوراک‌ها" className="mb-6 space-y-3 rounded-2xl border border-ink/10 bg-surface/70 p-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-soft">دورهٔ تاریخی:</span>
            <button
              type="button"
              onClick={() => setSelectedEra('all')}
              aria-pressed={selectedEra === 'all'}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                selectedEra === 'all'
                  ? 'bg-gold text-obsidian font-bold'
                  : 'border border-ink/15 bg-surface/60 text-ink-soft hover:text-ink'
              }`}
            >
              همهٔ دوره‌ها ({CUISINE_DISHES.length})
            </button>
            {(Object.keys(CUISINE_ERA_LABELS) as CuisineEra[]).map((era) => (
              <button
                key={era}
                type="button"
                onClick={() => setSelectedEra(era)}
                aria-pressed={selectedEra === era}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  selectedEra === era
                    ? 'bg-gold text-obsidian font-bold'
                    : 'border border-ink/15 bg-surface/60 text-ink-soft hover:text-ink'
                }`}
              >
                {CUISINE_ERA_LABELS[era]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-ink-soft">نوع خوراک:</span>
            <button
              type="button"
              onClick={() => setSelectedCategory('all')}
              aria-pressed={selectedCategory === 'all'}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                selectedCategory === 'all'
                  ? 'bg-turquoise text-obsidian font-bold'
                  : 'border border-ink/15 bg-surface/60 text-ink-soft hover:text-ink'
              }`}
            >
              همهٔ دسته‌ها
            </button>
            {(Object.keys(DISH_CATEGORY_LABELS) as DishCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                aria-pressed={selectedCategory === cat}
                className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? 'bg-turquoise text-obsidian font-bold'
                    : 'border border-ink/15 bg-surface/60 text-ink-soft hover:text-ink'
                }`}
              >
                {DISH_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>
        </section>

        {/* Dish Cards Grid */}
        {filteredDishes.length === 0 ? (
          <div className="rounded-2xl border border-gold/25 bg-surface/60 p-8 text-center text-sm text-ink-soft">
            خوراکی با این ترکیب فیلتر پیدا نشد. فیلترها را ریست کن تا همهٔ ۱۲ خوراک تاریخی نمایش داده شوند.
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {filteredDishes.map((dish: CuisineDish) => {
              const isExpanded = expandedRecipeId === dish.id
              return (
                <article
                  key={dish.id}
                  className="flex flex-col justify-between rounded-3xl border border-gold/20 bg-surface/80 p-5 sm:p-6"
                >
                  <div>
                    <div className="mb-2 flex flex-wrap items-center gap-2 text-[11px]">
                      <span className="rounded-full border border-gold/30 bg-gold/10 px-2.5 py-0.5 text-gold">
                        {CUISINE_ERA_LABELS[dish.era]}
                      </span>
                      <span className="rounded-full border border-turquoise/30 bg-turquoise/10 px-2.5 py-0.5 text-turquoise">
                        {DISH_CATEGORY_LABELS[dish.category]}
                      </span>
                      <span className="text-ink-soft">{dish.region}</span>
                    </div>

                    <h3 className="text-lg font-bold text-ink sm:text-xl">{dish.name}</h3>
                    <p className="mt-1 text-xs font-medium text-gold/90">{dish.subtitle}</p>
                    <p className="mt-3 text-sm leading-7 text-ink-soft">{dish.summary}</p>
                    <p className="mt-2 text-xs text-ink-soft">
                      <span className="font-semibold text-ink">منبع رساله‌ای: </span>
                      {dish.cookbookSource}
                    </p>
                  </div>

                  <div className="mt-4 border-t border-ink/10 pt-4">
                    <button
                      type="button"
                      onClick={() => toggleRecipe(dish.id)}
                      aria-expanded={isExpanded}
                      className="flex w-full items-center justify-between rounded-xl border border-gold/30 bg-gold/10 px-4 py-2.5 text-xs font-bold text-gold transition hover:bg-gold/20"
                    >
                      <span>{isExpanded ? 'بستن دستور پخت و تحلیل سه‌لایه' : 'مشاهدهٔ دستور پخت بازسازی‌شده و تحلیل تاریخی'}</span>
                      <span aria-hidden="true">{isExpanded ? '▲' : '▼'}</span>
                    </button>

                    {isExpanded && (
                      <div className="mt-4 space-y-4 rounded-2xl border border-ink/10 bg-obsidian/45 p-4 text-xs leading-6">
                        <div>
                          <h4 className="font-bold text-gold">مواد اولیهٔ تاریخی</h4>
                          <ul className="mt-1.5 list-disc space-y-1 pr-4 text-ink-soft">
                            {dish.recipe.historicIngredients.map((item) => (
                              <li key={item}>{item}</li>
                            ))}
                          </ul>
                        </div>

                        <div>
                          <h4 className="font-bold text-turquoise">روش پخت امروزی‌شده</h4>
                          <ol className="mt-1.5 list-decimal space-y-1 pr-4 text-ink-soft">
                            {dish.recipe.modernSteps.map((step) => (
                              <li key={step}>{step}</li>
                            ))}
                          </ol>
                        </div>

                        <p className="rounded-xl border border-gold/20 bg-gold/5 p-3 text-ink-soft">
                          <span className="font-semibold text-gold">نکتهٔ تاریخی: </span>
                          {dish.recipe.historicalNote}
                        </p>

                        {/* Three-layer separation */}
                        <div className="grid gap-2 border-t border-ink/10 pt-3">
                          <p className="text-ink-soft">
                            <span className="font-bold text-emerald-300">شواهد تاریخی: </span>
                            {dish.threeLayers.evidence}
                          </p>
                          <p className="text-ink-soft">
                            <span className="font-bold text-gold">خوانش فکری: </span>
                            {dish.threeLayers.philosophy}
                          </p>
                          <p className="text-ink-soft">
                            <span className="font-bold text-turquoise">معنای امروز: </span>
                            {dish.threeLayers.today}
                          </p>
                        </div>

                        <div className="border-t border-ink/10 pt-2 text-[11px] text-ink-soft">
                          <span className="font-semibold text-ink">منابع: </span>
                          {dish.sources.join(' — ')}
                        </div>
                      </div>
                    )}
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
