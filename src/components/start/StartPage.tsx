import { track } from '../../lib/engagement'
import type { Journey } from '../../server/engageApi'
import { JourneyCards } from '../progress/JourneyCards'
import { FollowCta } from '../follow/FollowCta'
import '../progress/progress.css'
import './start.css'

/* Images are the homepage's picks, each credited in public/media/ATTRIBUTION.txt. */
const STOPS = [
  { href: '/king/cyrus-ii', n: '۱', title: 'کوروش بزرگ', text: 'پروندهٔ پرچم سایت: گاه‌شمار زندگی، نقشهٔ متحرک و روایت‌های ناسازگار، هر کدام با منبع.', img: '/media/cyrus/tomb.webp', alt: 'آرامگاه کوروش در پاسارگاد', credit: 'Diego Delso، CC BY-SA 4.0' },
  { href: '/cylinder', n: '۲', title: 'استوانهٔ کوروش', text: 'متن سند سطر به سطر، و جدا از آن تفسیر و معنای امروز؛ تا ببینید سایت چطور سند را از برداشت جدا می‌کند.', img: '/media/cyrus-cylinder-daderot-cc0.jpg', alt: 'استوانهٔ کوروش در موزهٔ بریتانیا', credit: 'Daderot، CC0' },
  { href: '/kings', n: '۳', title: 'فرمانروایان در یک نگاه', text: 'همهٔ دودمان‌ها و فرمانروایان روی یک نوار زمان؛ از هر نام به پرونده‌اش بروید.', img: '/media/persepolis/gate-640.webp', alt: 'دروازهٔ همهٔ ملت‌ها در تخت‌جمشید', credit: 'Skot، CC BY-SA 4.0' },
  { href: '/library', n: '۴', title: 'کتابخانهٔ ادبیات', text: 'شاهنامه، حافظ، سعدی، خیام و عطار با متن کامل، بیت به بیت و با معنی.', img: '/media/library/cover-shahnameh.webp', alt: 'جلد شاهنامه در کتابخانهٔ سایت (طرح اختصاصی)', credit: 'طرح اختصاصی سایت' },
] as const

const LAYERS = [
  { t: 'شواهد تاریخی', d: 'آنچه سند، کتیبه، کاوش یا پژوهش معتبر نشان می‌دهد؛ هر جمله با منبعش.' },
  { t: 'نگاه ما', d: 'برداشت سایت با عینک آزادی فردی و حقوق مالکیت؛ همیشه جدا و با برچسب.' },
  { t: 'معنای امروز', d: 'آنچه این رویداد یا شخصیت امروز برای ایرانیان و جهان معنا می‌دهد.' },
]

/** /start: a five-minute welcome for first-time visitors. */
export function StartPage({ journeys }: { journeys: Journey[] }) {
  const go = (to: string) => () => track('daily_click', { feature: 'start', to })
  return (
    <div className="start">
      <header className="start-hero">
        <p className="start-kicker">خوش آمدید</p>
        <h1 className="start-title">از اینجا شروع کنید</h1>
        <p className="start-lede">«تاریخ ایران» مرجعی آزاد و منبع‌دار برای تاریخ ایران است، از ایلام تا امروز: پرونده‌ها، نقشه‌ها، گاه‌شمار، کتابخانهٔ ادبیات و یادنامه‌ها. این راهنما در پنج دقیقه نشانتان می‌دهد از کجا آغاز کنید.</p>
      </header>

      <section className="start-sec" aria-labelledby="layers-h">
        <h2 id="layers-h" className="start-h">سایت چطور نوشته می‌شود؟</h2>
        <p className="start-p">هیچ ادعایی بی‌منبع نمی‌آید. هر پرونده سه لایهٔ جدا دارد و هر لایه برچسب خودش را:</p>
        <ol className="start-layers">{LAYERS.map((l, i) => <li key={l.t}><b>{['۱', '۲', '۳'][i]}</b><span><strong>{l.t}</strong>{l.d}</span></li>)}</ol>
      </section>

      <section className="start-sec" aria-labelledby="stops-h">
        <h2 id="stops-h" className="start-h">چهار ایستگاه نخست</h2>
        <ul className="start-stops">
          {STOPS.map((s) => (
            <li key={s.href}>
              <a href={s.href} onClick={go(s.href)}>
                <span className="start-img"><img src={s.img} alt={s.alt} loading="lazy" decoding="async" width={640} height={480} /><i>{s.n}</i></span>
                <b>{s.title}</b>
                <span>{s.text}</span>
                <small>عکس: {s.credit}</small>
              </a>
            </li>
          ))}
        </ul>
      </section>

      <section className="start-sec" aria-labelledby="daily-h2">
        <h2 id="daily-h2" className="start-h">هر روز چیزی تازه</h2>
        <div className="start-daily">
          <a href="/explore#daily" onClick={go('/explore#daily')}><b>امروز در تاریخ ایران</b><span>آنچه پرونده‌های سایت دربارهٔ همین روز ثبت کرده‌اند، با بیت روز و فال حافظ.</span></a>
          <a href="/chistan" onClick={go('/chistan')}><b>چیستان تاریخ</b><span>«من کیستم؟» فرمانروایی پنهان با زبان خودش چیستان می‌گوید؛ شش شمع، شش سرنخ مستند، و نتیجه‌ای برای هم‌رسانی.</span></a>
          <a href="/event/dey-1404" onClick={go('/event/dey-1404')}><b>جاویدنامان دی ۱۴۰۴</b><span>یادنامهٔ جان‌باختگان ۱۸ و ۱۹ دی، با نام‌ها و منابع.</span></a>
        </div>
      </section>

      <section className="start-sec" aria-labelledby="jr-h">
        <h2 id="jr-h" className="start-h">یا یک سفر را آغاز کنید</h2>
        <div className="mt-5"><JourneyCards journeys={journeys} /></div>
      </section>

      <section className="start-sec" aria-labelledby="gh-h">
        <h2 id="gh-h" className="start-h">این سایت متن‌باز است</h2>
        <p className="start-p">کد و محتوا روی گیت‌هاب است. اگر خطایی دیدید، منبعی سراغ دارید یا ایده‌ای برای بهتر شدن سایت دارید، آنجا مطرح کنید.</p>
        <a className="start-gh" href="https://github.com/falahatiali/Iran" target="_blank" rel="noopener noreferrer">github.com/falahatiali/Iran</a>
      </section>

      <div className="start-sec"><FollowCta where="start" /></div>
    </div>
  )
}
