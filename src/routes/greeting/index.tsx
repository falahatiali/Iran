import { createFileRoute, Link } from '@tanstack/react-router'
import { seo } from '../../lib/seo'
import '../../components/greeting/greeting.css'

/** «کارت تبریک»: the two doors, Yalda and Nowruz. */
export const Route = createFileRoute('/greeting/')({
  head: () => seo({
    title: 'کارت تبریک یلدا و نوروز با شعر و نام خودت',
    description: 'کارت تبریک شب یلدا و نوروز بساز: بیتی از حافظ، فردوسی یا خیام، شش طرح ایرانی و نام خودت و عزیزت روی کارت. رایگان و آمادهٔ فرستادن و استوری.',
    path: '/greeting',
    image: '/card/greeting/yalda/hafez-166-4/anar/wide',
  }),
  component: function GreetingIndex() {
    return (
      <div className="gr-root">
        <header className="gr-hero">
          <p className="gr-kicker">کارت تبریک</p>
          <h1>کارت تبریک با شعر و نام خودت</h1>
          <p>بیتی از حافظ، فردوسی یا خیام، یک طرح ایرانی و نام خودت و کسی که دوستش داری. کارت را می‌سازی و همان‌جا می‌فرستی.</p>
        </header>
        <div className="gr-doors">
          <Link to="/greeting/$occasion" params={{ occasion: 'yalda' }} className="gr-door">
            <img src="/card/greeting/yalda/hafez-166-4/anar/post" alt="نمونهٔ کارت تبریک یلدا با طرح انار و بیتی از حافظ" width={1080} height={1350} loading="lazy" decoding="async" />
            <h2>کارت شب یلدا</h2>
            <p>انار، شب چله، کاشی و ترمه؛ با بیت‌هایی از حافظ و شاهنامه دربارهٔ شب و سپیده و دوستی.</p>
            <span className="gr-soon">شب ۳۰ آذر، بلندترین شب سال</span>
          </Link>
          <Link to="/greeting/$occasion" params={{ occasion: 'nowruz' }} className="gr-door">
            <img src="/card/greeting/nowruz/hafez-454-1/shokufeh/post" alt="نمونهٔ کارت تبریک نوروز با طرح شکوفه و بیتی از حافظ" width={1080} height={1350} loading="lazy" decoding="async" />
            <h2>کارت نوروز</h2>
            <p>شکوفه، سبزه و ترمه؛ با بیت‌هایی از حافظ، شاهنامه و رباعی خیام دربارهٔ بهار و روز نو.</p>
            <span className="gr-soon">۱ فروردین، آغاز بهار</span>
          </Link>
        </div>
      </div>
    )
  },
})
