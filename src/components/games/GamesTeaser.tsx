/* The home page's door to the games: «بازی‌های باستان». One wide banner (the whole top part is a link to تخته‌نرد) and a
 * row of the other games below it. A few hundred bytes of SVG and words go into the page's HTML; the motion is CSS
 * (gamesTeaser.css), so the home page stays light. */
import './gamesTeaser.css'

const OTHERS = [
  { to: '/games', label: 'همهٔ بازی‌ها' },
  { to: '/ganjnameh', label: 'گنج‌نامه' },
  { to: '/chistan', label: 'چیستان تاریخ' },
  { to: '/quiz', label: 'آزمونک روز' },
  { to: '/order', label: 'ردیف‌کن' },
  { to: '/mapgame', label: 'نقشه‌بازی' },
] as const

export function GamesTeaser() {
  return (
    <section className="gmt" aria-labelledby="gmt-title" data-testid="games-teaser">
      <a className="gmt-main" href="/games/nard">
        <span className="gmt-art" aria-hidden="true"><i className="gmt-d" /><i className="gmt-d" /></span>
        <div className="gmt-body">
          <p className="gmt-kicker"><span className="gmt-new">تازه</span> بازی‌های باستان · هر جای دنیا</p>
          <h2 className="gmt-title" id="gmt-title">تخته‌نرد</h2>
          <p className="gmt-text">بازیِ بزرگمهر، آنلاین: با دوستت از راه لینک، با یک ناشناس یا با رایانه.</p>
          <span className="gmt-btn">بنشین و تاس بینداز</span>
        </div>
      </a>
      <p className="gmt-more"><b>بازی‌های دیگر:</b> {OTHERS.map((o) => <a key={o.to} href={o.to}>{o.label}</a>)}</p>
    </section>
  )
}
