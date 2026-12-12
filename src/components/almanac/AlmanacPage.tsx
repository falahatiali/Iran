/* /calendar: the almanac on a page of its own, with the text that tells readers and search engines what it is, and the
 * year's fixed occasions as a plain list. */
import { fa } from '../../lib/format'
import { JALALI_MONTHS } from '../../lib/daily/calendar'
import { fixedOccasions, OCCASION_SOURCES } from '../../lib/almanac/occasions'
import { AlmanacSection } from './AlmanacSection'
import './almanac.css'

/** a year whose Esfand is long, so the guide shows every day a month can have; the list itself is the same every year */
const GUIDE_YEAR = 1403
const GUIDE = fixedOccasions(GUIDE_YEAR)

export function AlmanacPage() {
  return (
    <div className="hm al-wrap">
      <header className="al-page-head">
        <p className="al-kicker-page">هر روز، به وقت تهران</p>
        <h1>تقویم و ساعت ایران</h1>
        <p>تاریخ امروز به سه گاه‌شماری، خورشیدی، میلادی و قمری، با مناسبت‌های رسمی و جشن‌های ایرانی، ماشین‌حساب تبدیل تاریخ و ساعت زندهٔ شهرهای جهان.</p>
      </header>
      <AlmanacSection page />
      <section className="al-guide" aria-labelledby="al-how">
        <h2 id="al-how">این تقویم از کجا می‌آید؟</h2>
        <p>گاه‌شماری خورشیدی ایران را با قاعدهٔ ۳۳ ساله و جدول سال‌های جهش می‌شماریم که با تقویم رسمی کشور یکی است، و سال کبیسه از همین راه پیدا می‌شود. تاریخ قمری را از طول ماه‌هایی می‌خوانیم که تقویم‌های ایران ثبت کرده‌اند، چون در ایران ماه قمری با دیدن هلال آغاز می‌شود و فرمولی برایش نیست؛ برای روزهای پس از آخرین تقویم منتشرشده، تاریخ قمری تخمینی است و با ستاره نشان داده می‌شود. ساعت هر شهر را مرورگر از پایگاه منطقه‌های زمانی خودش می‌خواند، پس ساعت تابستانی و زمستانی همیشه درست است.</p>
        <p>مناسبت‌های رسمی از تقویم رسمی کشور و روزهای جهانی از فهرست سازمان ملل و یونسکو آمده‌اند؛ جشن‌های ایرانی همان‌هایی‌اند که در <a href="/festivals">صفحهٔ جشن‌ها</a> با منبع آمده است. هر مناسبت در همان جا که نشان داده می‌شود، منبعش را هم دارد.</p>
        <h2 id="al-year">مناسبت‌های ثابت سال</h2>
        <p>این‌ها هر سال در همین روز خورشیدی‌اند. مناسبت‌های مذهبی به تاریخ قمری‌اند و هر سال حدود ده روز زودتر می‌آیند؛ آن‌ها را در تقویم بالا، روی خود روز می‌بینی. روزهای قرمز تعطیل رسمی‌اند.</p>
        <div className="al-year">
          {GUIDE.map(({ m, items }) => (
            <section key={m} aria-labelledby={`al-m${m}`}>
              <h3 id={`al-m${m}`}>{JALALI_MONTHS[m - 1]}</h3>
              {items.length ? (
                <ul>{items.map((it, i) => (
                  <li key={i} className={it.holiday ? 'is-off' : undefined}><b>{fa(it.d)}</b> {it.href ? <a href={it.href}>{it.title}</a> : it.title}{it.holiday ? ' (تعطیل)' : ''}</li>
                ))}</ul>
              ) : <p>مناسبت ثابتی ثبت نشده است.</p>}
            </section>
          ))}
        </div>
        <p className="al-fine-page">منبع‌ها: <a href={OCCASION_SOURCES.ut.url} rel="noopener">{OCCASION_SOURCES.ut.label}</a>؛ <a href={OCCASION_SOURCES.un.url} rel="noopener">{OCCASION_SOURCES.un.label}</a>؛ <a href={OCCASION_SOURCES.unesco.url} rel="noopener">{OCCASION_SOURCES.unesco.label}</a>.</p>
      </section>
    </div>
  )
}
