/* A card on the Sasanian dynasty page: nard's story belongs to Khosrow Anushirvan's court, so the page leads to the game. */
import './gamesTeaser.css'

export function NardDoor() {
  return (
    <section className="gmt gmt-slim" aria-labelledby="nard-door-title" data-testid="nard-door">
      <a className="gmt-main" href="/games/nard">
        <span className="gmt-art" aria-hidden="true"><i className="gmt-d" /><i className="gmt-d" /></span>
        <div className="gmt-body">
          <p className="gmt-kicker">بازیِ دربارِ ساسانیان</p>
          <h2 className="gmt-title" id="nard-door-title">تخته‌نرد، بازیِ بزرگمهر</h2>
          <p className="gmt-text">می‌گویند بزرگمهر، وزیرِ خسرو انوشیروان، نرد را در پاسخ به شطرنجِ هندی ساخت. این داستان افسانه است، نه گزارشی تاریخی؛ ولی نردْ بازی‌ای بسیار کهن است. داستانش را بخوان و بعد آنلاین بازی کن.</p>
          <span className="gmt-btn">داستان و بازی</span>
        </div>
      </a>
    </section>
  )
}
