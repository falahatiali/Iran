import { Link } from '@tanstack/react-router'
import { SEASON_LABEL } from '../../data/festivals/catalog'
import type { Season } from '../../data/festivals/types'
import { fa } from '../../lib/format'
import { Breadcrumbs } from '../Breadcrumbs'
import { PageTransition, Reveal } from '../Reveal'
import { CalendarWheel, SEASON_COLOR } from './CalendarWheel'
import { FestivalCard, type CardItem } from './FestivalCard'
import { FestivalIcon } from './FestivalIcon'
import { NextFestival } from './NextFestival'
import './festivals.css'

export interface LandingData {
  items: readonly CardItem[]
  stats: { festivals: number; photos: number; sources: number; unesco: number }
}

const SEASONS: { id: Season; line: string }[] = [
  { id: 'spring', line: 'سال با نوروز آغاز می‌شود و با سیزده‌به‌در به دشت می‌رود.' },
  { id: 'summer', line: 'جشن‌های آب و گیاه، در گرمای تابستان.' },
  { id: 'autumn', line: 'مهرگان و جشن‌های برداشت و آب و آتش.' },
  { id: 'winter', line: 'آتش در دل سرما: یلدا، سده و چهارشنبه‌سوری.' },
]

/** The twelve feasts where a day's name meets its month's (Biruni, tr. Sachau pp. 199–217). */
const NAME_DAYS = [
  ['فروردین', '۱۹', 'فروهرها', 'farvardgan'], ['اردیبهشت', '۳', 'اشه، بهترین راستی', 'ordibeheshtgan'], ['خرداد', '۶', 'رسایی و تندرستی', 'khordadgan'],
  ['تیر', '۱۳', 'تیشتر', 'tirgan'], ['امرداد', '۷', 'بی‌مرگی', 'amordadgan'], ['شهریور', '۴', 'شهریاری آرمانی', 'shahrivargan'],
  ['مهر', '۱۶', 'مهر، پیمان', 'mehregan'], ['آبان', '۱۰', 'آب‌ها', 'abangan'], ['آذر', '۹', 'آتش', 'azargan'],
  ['دی', '۱، ۸، ۱۵، ۲۳', 'آفریدگار، هرمزد', 'deygan'], ['بهمن', '۲', 'اندیشهٔ نیک', 'bahmangan'], ['اسفند', '۵', 'سپندارمذ، زمین', 'sepandarmazgan'],
] as const

export function FestivalsLanding({ data }: { data: LandingData }) {
  const { items, stats } = data
  const dated = items.filter((f) => f.date.kind !== 'many')
  const yearRound = items.filter((f) => f.date.kind === 'many')
  const bySlug = new Map(items.map((f) => [f.slug, f]))
  const embers = Array.from({ length: 22 }, (_, i) => ({ left: (i * 41) % 100, delay: (i * 1.3) % 9, dur: 7 + ((i * 5) % 7), size: 2 + (i % 3), drift: ((i % 7) - 3) * 14 }))

  return (
    <PageTransition>
      <article data-book="festivals" data-section="landing" className="fest">
        <header className="fest-hero relative overflow-hidden border-b border-gold/15">
          <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
            {embers.map((d, i) => <span key={i} className="fest-ember" style={{ left: `${d.left}%`, width: d.size, height: d.size, animationDelay: `${d.delay}s`, animationDuration: `${d.dur}s`, ['--drift' as string]: `${d.drift}px` }} />)}
          </div>
          <div className="relative mx-auto grid max-w-7xl gap-10 px-4 py-12 md:py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center">
            <div>
              <Breadcrumbs items={[{ label: 'جشن‌های ایرانی' }]} />
              <p className="hero-kicker font-bold text-turquoise-soft">از گاه‌شمار کهن تا جشن‌های امروز</p>
              <h1 className="fest-title mt-3 text-6xl font-black leading-[1.1] md:text-8xl">جشن‌های ایرانی</h1>
              <p className="read read-lede mt-6 text-ivory/90">
                ایرانیان سال را با جشن می‌شمردند: نوروز در آغاز بهار، تیرگان در گرمای تابستان، مهرگان در فصل برداشت، یلدا در درازترین شب و سده در دل زمستان. در گاه‌شمار کهن، هر روزی که نامش با نام ماه یکی می‌شد نیز جشن بود. این بخش هر جشن را در صفحه‌ای جدا روایت می‌کند، با منبع برای هر بند.
              </p>
              <dl className="mt-8 grid max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                {([['جشن', stats.festivals], ['منبع', stats.sources], ['تصویر آزاد', stats.photos], ['ثبت یونسکو', stats.unesco]] as const).map(([l, n]) => (
                  <div key={l} className="glass flex flex-col-reverse rounded-2xl p-4 text-center"><dt className="text-xs text-ivory/55">{l}</dt><dd className="text-3xl font-black text-gold-bright">{fa(n)}</dd></div>
                ))}
              </dl>
            </div>
            <div className="mx-auto w-full max-w-[34rem]">
              <CalendarWheel items={items} />
            </div>
          </div>
        </header>

        <div className="mx-auto grid max-w-7xl gap-20 px-4 py-14">
          <NextFestival items={dated} />

          <Reveal>
            <figure className="fest-epigraph mx-auto max-w-3xl text-center">
              <blockquote className="fest-nastaliq text-2xl leading-[2.4] text-gold-bright md:text-3xl">
                در روزهای این ماه‌ها بازارها دارند، اما چون از جایی به جای دیگر دیگرگون است، نمی‌توانیم آن‌ها را برشماریم؛ همچنان که آبراهه‌های سیلاب را نمی‌توان شمرد.
              </blockquote>
              <figcaption className="mt-4 text-sm text-ivory/55">ابوریحان بیرونی، «آثار الباقیه»، حدود ۳۹۰ ه.ق.؛ برگردان از ترجمهٔ انگلیسی زاخائو، ص ۲۱۷</figcaption>
            </figure>
          </Reveal>

          {SEASONS.map(({ id, line }) => {
            const group = dated.filter((f) => f.season === id)
            if (group.length === 0) return null
            return (
              <section key={id} aria-labelledby={`season-${id}`}>
                <Reveal>
                  <header className="flex flex-wrap items-end justify-between gap-3 border-b border-gold/15 pb-3">
                    <h2 id={`season-${id}`} className="text-4xl font-black md:text-5xl" style={{ color: SEASON_COLOR[id] }}>{SEASON_LABEL[id]}</h2>
                    <p className="text-sm text-ivory/60">{line}</p>
                  </header>
                </Reveal>
                <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {group.map((f, i) => (
                    <li key={f.slug} className={f.kind === 'great' ? 'sm:col-span-2 lg:col-span-1' : undefined}>
                      <Reveal delay={i * 0.05} className="h-full"><FestivalCard f={f} size={f.kind === 'great' ? 'lg' : 'md'} /></Reveal>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}

          {yearRound.length > 0 && (
            <section aria-labelledby="year-round-h">
              <header className="border-b border-gold/15 pb-3">
                <h2 id="year-round-h" className="text-4xl font-black text-turquoise-soft md:text-5xl">در سراسر سال</h2>
              </header>
              <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {yearRound.map((f) => <li key={f.slug}><FestivalCard f={f} /></li>)}
              </ul>
            </section>
          )}

          <section aria-labelledby="name-days-h" className="glass rounded-[2rem] p-6 md:p-10">
            <p className="text-sm font-bold text-turquoise-soft">گاه‌شمار زرتشتی</p>
            <h2 id="name-days-h" className="mt-1 text-3xl font-black text-gilded md:text-4xl">دوازده جشن ماهانه</h2>
            <p className="read mt-4 max-w-4xl text-ivory/80">
              در گاه‌شمار کهن ایرانی هر یک از سی روز ماه نام ایزدی را داشت و دوازده ماه نیز به نام دوازده تا از همان ایزدان بود. هر جا نام روز با نام ماه یکی می‌شد، آن روز جشن آن ایزد بود. ابوریحان بیرونی همهٔ این جشن‌ها را در «آثار الباقیه» برشمرده است؛ ماه دی چهار روز هم‌نام دارد.
            </p>
            <ol className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
              {NAME_DAYS.map(([month, day, meaning, slug]) => {
                const f = bySlug.get(slug)
                return (
                  <li key={month}>
                    <Link to="/festivals/$slug" params={{ slug }} className="fest-month flex h-full flex-col items-center rounded-2xl border border-gold/15 bg-night/40 p-4 text-center hover:border-gold/60" style={{ ['--c' as string]: f?.accent }}>
                      {f && <FestivalIcon name={f.icon} className="size-10" />}
                      <span className="mt-2 font-black text-ivory">{month}</span>
                      <span className="text-sm font-bold text-gold">روز {day}</span>
                      <span className="mt-1 text-xs leading-5 text-ivory/55">{meaning}</span>
                    </Link>
                  </li>
                )
              })}
            </ol>
            <p className="mt-6 text-xs leading-6 text-ivory/50">
              گاه‌شمار کهن ماه‌های سی‌روزه داشت و جای جشن‌ها در طول تاریخ بارها با اصلاح گاه‌شماری جابه‌جا شده است. در این بخش روز هر جشن با همان شمارهٔ روز در ماه خورشیدی امروز آمده و تاریخ میلادی، تاریخ تقریبی سال ۱۴۰۵ است.
            </p>
          </section>

          <section aria-labelledby="method-h" className="grid gap-6 md:grid-cols-[auto_minmax(0,1fr)] md:items-start">
            <FestivalIcon name="seasons" className="mx-auto size-20 text-gold md:mx-0" />
            <div>
              <h2 id="method-h" className="text-2xl font-black text-gilded">روش این بخش</h2>
              <p className="read mt-3 text-ivory/80">
                پایهٔ کار «آثار الباقیه»ی ابوریحان بیرونی (ترجمهٔ انگلیسی زاخائو، با شمارهٔ صفحه)، دانشنامهٔ ایرانیکا (با شمارهٔ بند)، برگه‌های ثبت جهانی یونسکو و دانشنامهٔ فرهنگ مردم ایران است. هر جا منبع‌ها با هم ناسازگارند یا سخن فرضیهٔ پژوهشگری است، بند با برچسب «محل اختلاف» آمده است. عکس‌ها همه آزادند (مالکیت عمومی یا کریتیو کامنز) و پدیدآورنده و پروانهٔ هر یک زیر آن آمده است. برداشت خودمان جدا و با برچسب «نگاه ما» است.
              </p>
            </div>
          </section>
        </div>
        <div data-track-view="story_complete" data-section="landing" aria-hidden="true" className="h-px" />
      </article>
    </PageTransition>
  )
}
