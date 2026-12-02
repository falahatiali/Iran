import { Link } from '@tanstack/react-router'

/** Hand-picked entry points under the river. Each image is credited in public/media/ATTRIBUTION.txt. */
const PICKS = [
  { to: '/king/cyrus-ii', kicker: 'پروندهٔ پرچم', title: 'کوروش بزرگ', blurb: 'از انشان تا بابل: گاه‌شمار زندگی، نقشهٔ متحرک، آرامگاه پاسارگاد و روایت‌های ناسازگار مرگ.', img: '/media/cyrus/tomb.webp', alt: 'آرامگاه کوروش در پاسارگاد', credit: 'Diego Delso، CC BY-SA 4.0' },
  { to: '/cylinder', kicker: 'سند', title: 'استوانهٔ کوروش', blurb: 'متن ۴۵ سطری، سطر به سطر، با ترجمهٔ آزاد از حق نشر و سه لایهٔ جدا: سند، تفسیر و معنای امروز.', img: '/media/cyrus-cylinder-daderot-cc0.jpg', alt: 'استوانهٔ کوروش در موزهٔ بریتانیا', credit: 'Daderot، CC0' },
  { to: '/archives', kicker: 'باستان‌شناسی', title: 'تخت‌جمشید و بایگانی‌هایش', blurb: 'کاخ‌ها، لوح‌های مزد کارگران و آتش‌سوزی سال ۳۳۰ پ.م.، با نقشه و منبع.', img: '/media/persepolis/gate-640.webp', alt: 'دروازهٔ همهٔ ملت‌ها در تخت‌جمشید', credit: 'Skot، CC BY-SA 4.0' },
  { to: '/library', kicker: 'کتابخانه', title: 'شاهنامه، حافظ، خیام و سعدی', blurb: 'متن کامل کتاب‌ها با معنی واژه‌ها و شرح بیت‌ها.', img: '/media/library/cover-shahnameh.webp', alt: 'جلد شاهنامه در کتابخانهٔ سایت (طرح اختصاصی)', credit: 'طرح اختصاصی سایت' },
] as const

export function FeaturedPicks() {
  return (
    <section aria-labelledby="picks-h" className="mx-auto max-w-7xl px-4 pt-20">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold tracking-[0.2em] text-turquoise-soft">از کجا شروع کنیم؟</p>
          <h2 id="picks-h" className="mt-2 text-3xl md:text-4xl font-black">پرونده‌های برگزیده</h2>
        </div>
        <Link to="/kings" className="inline-flex min-h-11 items-center text-sm text-gold hover:text-gold-bright">همهٔ فرمانروایان ←</Link>
      </div>
      <ul className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PICKS.map((p) => (
          <li key={p.to}>
            <a href={p.to} className="pick group relative flex h-full flex-col overflow-hidden rounded-3xl border border-gold/20 bg-ivory/[.03] transition hover:-translate-y-1 hover:border-gold/60 hover:shadow-[0_20px_50px_-20px_rgba(217,180,90,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-gold">
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={p.img} alt={p.alt} loading="lazy" decoding="async" width={640} height={480} className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-night via-night/20 to-transparent" />
                <span className="absolute bottom-3 right-4 rounded-full bg-night/70 px-3 py-1 text-xs font-bold text-turquoise-soft backdrop-blur">{p.kicker}</span>
              </div>
              <div className="flex flex-1 flex-col p-5">
                <h3 className="text-xl font-black leading-[1.5] text-gold-bright">{p.title}</h3>
                <p className="mt-2 text-sm leading-7 text-ivory/75">{p.blurb}</p>
                <p className="mt-auto pt-3 text-[0.65rem] text-ivory/40">عکس: {p.credit}</p>
              </div>
            </a>
          </li>
        ))}
      </ul>
    </section>
  )
}
