/* Homepage poster/banner for the Interactive 3D Iranian Monuments feature (/monuments).
 * Zero three.js on /; pure semantic HTML + CSS + vector architectural skyline in CSS so / HTML stays light. */
import './monumentsPoster.css'

const FEATURED = [
  { href: '/monuments/taq-kasra', label: 'طاق کسری' },
  { href: '/monuments/persepolis', label: 'تخت‌جمشید' },
  { href: '/monuments/chogha-zanbil', label: 'چغازنبیل' },
  { href: '/monuments/naqsh-e-jahan', label: 'میدان نقش جهان' },
] as const

export function MonumentsPoster() {
  return (
    <section className="mpo" aria-labelledby="mpo-title" data-testid="home-monuments-poster">
      <div className="mpo-card">
        <div className="mpo-main">
          <div className="mpo-copy">
            <div className="mpo-top">
              <span className="mpo-badge">تازه · تجربهٔ سه‌بعدی تعاملی</span>
              <span className="mpo-meta">۸ بنا · امروز و بازسازی‌شده</span>
            </div>
            <h2 className="mpo-title" id="mpo-title">بناهای ماندگار تاریخ ایران در سه‌بعدی</h2>
            <p className="mpo-desc">
              از ایوان طاق کسری تا تخت‌جمشید، چغازنبیل و نقش جهان؛ ۸ بنای شاخص ایران را در حالتِ امروز و بازسازی‌شده با چرخش ۳۶۰ درجه و قدم‌زدن اول‌شخص ببین.
            </p>
            <div className="mpo-actions">
              <a className="mpo-cta" href="/monuments" data-testid="monuments-poster-cta">
                ورود به تالار سه‌بعدی بناها
                <span className="mpo-arrow" aria-hidden="true">←</span>
              </a>
              <span className="mpo-pills" aria-hidden="true">
                <span>چرخش ۳۶۰°</span>
                <span>قدم‌زدن اول‌شخص</span>
              </span>
            </div>
          </div>

          <a className="mpo-stage" href="/monuments" aria-label="ورود به تالار سه‌بعدی بناهای ماندگار تاریخ ایران">
            <span className="mpo-stage-art" aria-hidden="true" />
            <span className="mpo-chip mpo-chip-top" aria-hidden="true">۳۶۰° تعاملی</span>
            <span className="mpo-chip mpo-chip-bot" aria-hidden="true">امروز ⇄ بازسازی‌شده</span>
          </a>
        </div>

        <nav className="mpo-jumps" aria-label="بناهای شاخص سه‌بعدی">
          <span className="mpo-jumps-label">ورود مستقیم:</span>
          {FEATURED.map((item) => (
            <a key={item.href} className="mpo-jump" href={item.href}>{item.label}</a>
          ))}
        </nav>
      </div>
    </section>
  )
}
