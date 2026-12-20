import { Link } from '@tanstack/react-router'
import { WHATS_NEW_ENTRIES } from '../../data/whatsNew'

/** Compact homepage strip highlighting the 3 latest additions and linking to /whats-new. */
export function WhatsNewTeaser() {
  const latest = WHATS_NEW_ENTRIES.slice(0, 3)
  return (
    <section
      aria-labelledby="hm-whats-new-h"
      className="mx-auto my-8 max-w-5xl px-4 sm:px-6"
      dir="rtl"
    >
      <div className="glass rounded-3xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-bold text-turquoise-soft">
              تازه‌های سایت · {latest[0]?.jalaliDate}
            </p>
            <h2 id="hm-whats-new-h" className="mt-1 text-xl font-black text-gold-bright sm:text-2xl">
              تازه‌های تاریخ ایران
            </h2>
          </div>
          <Link
            to="/whats-new"
            className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-gold/40 bg-gold/10 px-4 py-2 text-sm font-bold text-gold-bright transition-colors hover:bg-gold hover:text-night"
          >
            همهٔ تازه‌ها در تایملاین
            <span aria-hidden="true">←</span>
          </Link>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {latest.map((entry) => (
            <Link
              key={entry.slug}
              to={entry.path as '/whats-new'}
              className="group flex flex-col justify-between rounded-2xl border border-gold/20 bg-night/45 p-4 transition-colors hover:border-gold/55 hover:bg-gold/5"
            >
              <div>
                <span className="inline-block rounded-full border border-gold/25 bg-gold/10 px-2.5 py-0.5 text-[0.7rem] font-bold text-gold-bright">
                  {entry.category}
                </span>
                <h3 className="mt-2.5 text-base font-black text-ivory group-hover:text-gold-bright">
                  {entry.title}
                </h3>
                <p className="mt-1.5 text-xs leading-6 text-ivory/75">{entry.subtitle}</p>
              </div>
              <span className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-turquoise-soft group-hover:text-gold-bright">
                باز کردن بخش <span aria-hidden="true">←</span>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
