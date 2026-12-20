import { Link, createFileRoute } from '@tanstack/react-router'
import { useMemo, useState } from 'react'
import {
  WHATS_NEW_CATEGORIES,
  WHATS_NEW_ENTRIES,
  groupWhatsNewByDate,
  type WhatsNewCategory,
} from '../data/whatsNew'
import { seo } from '../lib/seo'

const faNum = (n: number) => n.toLocaleString('fa-IR')

export const Route = createFileRoute('/whats-new')({
  head: () =>
    seo({
      title: 'تازه‌های تاریخ ایران — تایملاین بخش‌های تازهٔ سایت',
      description: 'تایملاین زمانی تازه‌های سایت تاریخ ایران: فهرست بخش‌ها و امکانات تازه‌افزوده‌شده به ترتیب تاریخ شمسی، همراه با دسته‌بندی و پیوند مستقیم.',
      path: '/whats-new',
    }),
  component: WhatsNewPage,
})

function WhatsNewPage() {
  const [category, setCategory] = useState<WhatsNewCategory | 'همه'>('همه')
  const [query, setQuery] = useState('')

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    return WHATS_NEW_ENTRIES.filter((entry) => {
      if (category !== 'همه' && entry.category !== category) return false
      if (!q) return true
      const hay = `${entry.title} ${entry.subtitle} ${entry.summary} ${entry.jalaliDate} ${entry.highlights.join(' ')}`.toLowerCase()
      return hay.includes(q)
    })
  }, [category, query])

  const groups = useMemo(() => groupWhatsNewByDate(filtered), [filtered])

  return (
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-8 sm:px-6 lg:px-8" dir="rtl">
      <header className="glass relative overflow-hidden rounded-3xl p-6 sm:p-10">
        <div className="pointer-events-none absolute -left-16 -top-16 h-48 w-48 rounded-full bg-gold/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 -right-16 h-48 w-48 rounded-full bg-turquoise/10 blur-3xl" />
        <p className="text-xs font-bold tracking-wide text-turquoise-soft">تایملاین گسترش سایت</p>
        <h1 className="mt-2 text-3xl font-black text-gold-bright sm:text-4xl">تازه‌های تاریخ ایران</h1>
        <p className="mt-3 max-w-3xl text-sm leading-8 text-ivory/85 sm:text-base">
          فهرست زمانی بخش‌ها و تجربه‌های تازه‌ای که به سایت اضافه شده‌اند تا هیچ ویژگی مهمی در لابه‌لای مطالب فراوان سایت از چشم خواننده پنهان نماند.
        </p>
        <div className="mt-5 flex flex-wrap items-center gap-3 text-xs text-ivory/75">
          <span className="rounded-full border border-gold/25 bg-night/40 px-3 py-1.5">
            مجموع بخش‌های ثبت‌شده: <strong className="text-gold-bright">{faNum(WHATS_NEW_ENTRIES.length)}</strong>
          </span>
          <span className="rounded-full border border-turquoise/25 bg-night/40 px-3 py-1.5">
            تازه‌ترین به‌روزرسانی: <strong className="text-turquoise-soft">{WHATS_NEW_ENTRIES[0]?.jalaliDate}</strong>
          </span>
        </div>
      </header>

      <section aria-label="فیلتر و جست‌وجو در تازه‌ها" className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative block flex-1">
            <span className="sr-only">جست‌وجو در تازه‌های سایت</span>
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="جست‌وجو در عنوان یا ویژگی بخش‌ها (مثلاً واژه‌ها، قدرت خرید، ابریشم)..."
              className="min-h-11 w-full rounded-2xl border border-gold/25 bg-night/60 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/45 focus:border-gold focus:outline-none"
            />
          </label>
          <span className="text-xs text-ivory/65">
            نمایش <strong className="text-gold-bright">{faNum(filtered.length)}</strong> مورد در{' '}
            <strong className="text-gold-bright">{faNum(groups.length)}</strong> تاریخ
          </span>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="دسته‌بندی تازه‌ها">
          {(['همه', ...WHATS_NEW_CATEGORIES] as const).map((cat) => {
            const active = category === cat
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                className={`min-h-10 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-colors ${
                  active
                    ? 'border-gold bg-gold text-night'
                    : 'border-gold/20 bg-night/40 text-ivory/80 hover:border-gold/50 hover:text-gold-bright'
                }`}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </section>

      {groups.length === 0 ? (
        <div className="glass mt-8 rounded-3xl p-8 text-center">
          <p className="text-base font-bold text-gold-bright">موردی با این فیلتر پیدا نشد.</p>
          <button
            type="button"
            onClick={() => {
              setCategory('همه')
              setQuery('')
            }}
            className="mt-4 inline-flex min-h-11 items-center rounded-xl border border-gold/40 px-4 py-2 text-sm font-bold text-gold-bright hover:bg-gold/10"
          >
            نمایش همهٔ تازه‌ها
          </button>
        </div>
      ) : (
        <ol className="relative mt-10 space-y-10 border-r-2 border-gold/25 pr-5 sm:pr-8">
          {groups.map((group) => (
            <li key={group.isoDate} className="relative">
              <span
                aria-hidden="true"
                className="absolute -right-[29px] top-1.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-gold bg-night sm:-right-[41px]"
              >
                <span className="h-1.5 w-1.5 rounded-full bg-gold-bright" />
              </span>

              <div className="mb-4 flex flex-wrap items-center gap-2.5">
                <h2 className="text-lg font-black text-gold-bright sm:text-xl">{group.jalaliDate}</h2>
                <span className="rounded-full border border-turquoise/30 bg-turquoise/10 px-3 py-0.5 text-xs font-bold text-turquoise-soft">
                  {faNum(group.entries.length)} بخش اضافه شد
                </span>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                {group.entries.map((entry) => (
                  <article
                    key={entry.slug}
                    className="glass flex flex-col justify-between rounded-2xl p-5 transition-colors hover:border-gold/45"
                  >
                    <div>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="rounded-full border border-gold/25 bg-gold/10 px-2.5 py-0.5 text-[0.72rem] font-bold text-gold-bright">
                          {entry.category}
                        </span>
                        <span className="text-[0.72rem] text-ivory/55" dir="ltr">
                          {entry.path}
                        </span>
                      </div>

                      <h3 className="mt-3 text-lg font-black text-ivory">{entry.title}</h3>
                      <p className="mt-1 text-xs font-bold text-turquoise-soft">{entry.subtitle}</p>
                      <p className="mt-2.5 text-sm leading-7 text-ivory/80">{entry.summary}</p>

                      <ul className="mt-3 space-y-1.5 border-t border-gold/15 pt-3 text-xs leading-6 text-ivory/75">
                        {entry.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                            <span>{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-5 pt-2">
                      <Link
                        to={entry.path as '/whats-new'}
                        className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-bold text-gold-bright transition-colors hover:bg-gold hover:text-night"
                      >
                        مشاهدهٔ بخش
                        <span aria-hidden="true">←</span>
                      </Link>
                    </div>
                  </article>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}
    </main>
  )
}
