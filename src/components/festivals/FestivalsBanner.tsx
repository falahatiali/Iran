import { Link } from '@tanstack/react-router'
import { CATALOG } from '../../data/festivals/catalog'
import { FestivalIcon } from './FestivalIcon'
import './festivals.css'

const FEATURED = ['nowruz', 'chaharshanbe-suri', 'sizdah-bedar', 'tirgan', 'mehregan', 'yalda', 'sadeh', 'abrizgan'] as const

/** Home-page box for the festivals section, beside the civilizations box. Uses the .fest-* styles. */
export function FestivalsBanner() {
  const items = FEATURED.flatMap((s) => CATALOG.find((f) => f.slug === s) ?? [])
  return (
    <section aria-labelledby="fest-banner-h" className="relative px-3 pt-10 sm:px-4">
      <div className="fest-banner relative mx-auto max-w-7xl overflow-hidden rounded-[2rem]">
        <div className="fest-banner-orbit pointer-events-none absolute -end-24 -top-24 size-[26rem] md:-end-10 md:-top-16" aria-hidden="true">
          {items.map((f, i) => (
            <span key={f.slug} className="fest-orbit-item" style={{ ['--k' as string]: i, ['--n' as string]: items.length, color: f.accent }}>
              <FestivalIcon name={f.icon} className="size-9 md:size-11" />
            </span>
          ))}
        </div>
        <div className="relative px-6 py-12 md:px-14 md:py-16">
          <p className="text-sm font-bold text-turquoise-soft md:text-base">بخش تازه · از نوروز تا سده</p>
          <h2 id="fest-banner-h" className="fest-title mt-3 text-4xl font-black leading-tight sm:text-5xl md:text-6xl lg:text-7xl">جشن‌های ایرانی</h2>
          <p className="mt-4 max-w-2xl text-base leading-8 text-ivory/75 md:text-lg">
            بیست جشن، از نوروز و مهرگان تا جشن‌های ماهانهٔ گاه‌شمار کهن: با گردونهٔ سال، شمارش معکوس تا جشن بعدی، تصویرهای آزاد و منبع برای هر بند.
          </p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {items.map((f) => (
              <li key={f.slug}>
                <Link to="/festivals/$slug" params={{ slug: f.slug }} className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gold/25 bg-night/40 px-3 py-1.5 text-sm text-ivory/90 backdrop-blur transition-colors hover:border-gold hover:bg-gold/10 hover:text-gold-bright">
                  <FestivalIcon name={f.icon} className="size-6 shrink-0" />
                  <span className="font-bold">{f.name}</span>
                </Link>
              </li>
            ))}
          </ul>
          <Link to="/festivals" className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-gradient-to-l from-[#ff8a4c] to-gold px-8 py-3 text-lg font-black text-night shadow-[0_0_40px_rgb(255_138_76_/_.35)] transition hover:gap-4 hover:shadow-[0_0_60px_rgb(255_138_76_/_.6)]">
            همهٔ جشن‌ها <span aria-hidden="true">←</span>
          </Link>
        </div>
      </div>
    </section>
  )
}
