/* The hero, the same for every reader: the gift-bearers of the Apadana stairs behind the words, the Old Persian line
 * of CMa, and the site's live counts. Server-rendered once; only the first button changes for a returning traveller
 * (it leads to «امروز در کاروان» instead of the three ways in). */
import { count, type GatewayCounts } from '../../lib/home/gateway'
import { trackEvent } from '../../lib/metrics'

/** the hero's live counts: each a door into its part of the site */
const STATS: readonly [keyof GatewayCounts, string, string][] = [
  ['dynasties', 'دودمان', '/explore'], ['rulers', 'فرمانروا', '/kings'], ['events', 'رویداد', '/timeline'],
  ['dossiers', 'پرونده', '/kings'], ['cities', 'شهر', '/city'], ['names', 'نام', '/name'],
]

export function Hero({ counts, returning }: { counts: GatewayCounts; returning: boolean }) {
  const go = returning ? '#hm-today' : '#hm-choose'
  return (
    <section className="hm-hero" aria-labelledby="hm-title">
      <picture className="hm-hero-photo">
        <source type="image/avif" srcSet="/media/home/apadana-720.avif 720w, /media/home/apadana-1200.avif 1200w" sizes="100vw" />
        <img src="/media/home/apadana-1200.webp" srcSet="/media/home/apadana-720.webp 720w, /media/home/apadana-1200.webp 1200w" sizes="100vw" alt="" fetchPriority="high" decoding="async" width={1200} height={640} />
      </picture>
      <div className="hm-hero-in">
        <p className="hm-hero-kicker">دانشنامهٔ منبع‌دار تاریخ ایران</p>
        <h1 id="hm-title" className="hm-title">پنج هزار سال تاریخ ایران، روزی پنج دقیقه</h1>
        <p className="hm-sub">مسافر کاروانی شو که از شوش راه افتاده است. هر روز یک منزل، یک داستان، یک مُهر.</p>
        <div className="hm-hero-cta">
          <a className="hm-btn" href={go} onClick={() => trackEvent('home_section_click', { section: 'hero', to: go })}>{returning ? 'سفرت را ادامه بده' : 'سفرت را آغاز کن'}</a>
          <a className="hm-btn hm-btn-ghost" href="#road" onClick={() => trackEvent('home_section_click', { section: 'hero', to: '#road' })}>راه شاهی را ببین</a>
        </div>
        <p className="hm-cuneiform" lang="peo" dir="ltr" aria-hidden="true">𐎠𐎭𐎶 𐏐 𐎤𐎢𐎽𐎢𐏁 𐏐 𐎧𐏁𐎠𐎹𐎰𐎡𐎹 𐏐 𐏃𐎧𐎠𐎶𐎴𐎡𐏁𐎡𐎹</p>
        <p className="hm-cuneiform-fa">«من کوروش شاه، هخامنشی» · کتیبهٔ CMa، پاسارگاد</p>
      </div>
      <ul className="hm-stats" aria-label="آنچه در این سایت هست">
        {STATS.map(([key, label, href]) => (
          <li key={key}><a href={href} onClick={() => trackEvent('home_section_click', { section: 'hero', to: href })}><b>{count(counts[key])}</b><span>{label}</span></a></li>
        ))}
      </ul>
      <p className="hm-hero-credit">هدیه‌آوران بر پلکان آپادانا، تخت‌جمشید · عکس: Phillip Maiwald، CC BY-SA 3.0</p>
    </section>
  )
}
